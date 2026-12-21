import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { randomUUID } from 'expo-crypto';
import { Platform } from 'react-native';
import { supabase } from './supabase';

const INSTALL = '@geo/installation';
export const INTRO = '@geo/intro';
export const REGISTERED = '@geo/registered';
export const starterKey = (uid: string) => '@geo/starter/' + uid;
export const tourKey = (uid: string) => '@geo/tour/' + uid;
let installation: string | null = null;
let queue = Promise.resolve();
let session = '';
type EventName =
  | 'app_open'
  | 'first_open'
  | 'quiz_start'
  | 'quiz_finish'
  | 'first_answer'
  | 'auth_prompt'
  | 'auth_completed'
  | 'country_conquered'
  | 'onboarding_step'
  | 'walkthrough_step'
  | 'maps_empty_shown'
  | 'welcome_chest'
  | 'notif_permission'
  | 'notif_open'
  | 'scroll_assembled';

// Keep a bounded outbox so offline guest play survives sign-up and restarts.
// Events are written in order and retried by UUID. Never block the game on telemetry.
const OUTBOX = '@geo/analytics-pending';
type Row = { id: string; install_id: string; event: EventName; props: object };
let sending = false;
let rows: Row[] = [];
let loaded = false;
function serialize(work: () => Promise<void>) {
  queue = queue.then(work).catch(() => {});
  return queue;
}
export const replayEvents: string[] = [];
export function track(event: EventName, props: Record<string, string | number | boolean> = {}) {
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    replayEvents.unshift(event + ' ' + JSON.stringify(props));
    replayEvents.length = Math.min(60, replayEvents.length);
    return;
  }
  void serialize(async () => {
    if (!loaded) {
      installation = await AsyncStorage.getItem(INSTALL);
      const saved = await AsyncStorage.getItem(OUTBOX);
      if (saved) {
        try {
          rows = JSON.parse(saved);
        } catch {
          rows = [];
        }
      }
      loaded = true;
    }
    if (!session || event === 'app_open') session = randomUUID();
    const first = !installation;
    if (!installation) installation = randomUUID();
    if (first && event === 'app_open' && !props.signed_in && !(await AsyncStorage.getItem(REGISTERED))) {
      append('first_open', {});
    }
    append(event, props);
    await AsyncStorage.multiSet([
      [INSTALL, installation],
      [OUTBOX, JSON.stringify(rows)],
    ]);
  }).then(flush);
}
function append(event: EventName, props: object) {
  rows.push({
    id: randomUUID(),
    install_id: installation!,
    event,
    props: { platform: Platform.OS, version: Constants.expoConfig?.version, session, ...props },
  });
  if (rows.length > 64) rows.splice(1, 1);
}
async function flush() {
  if (sending) return;
  sending = true;
  try {
    while (rows.length) {
      const row = rows[0];
      const { error } = await supabase.from('app_events').insert(row);
      if (error && error.code !== '23505') break;
      await serialize(async () => {
        rows.shift();
        await AsyncStorage.setItem(OUTBOX, JSON.stringify(rows));
      });
    }
  } catch {
    /* Retry on the next event */
  } finally {
    sending = false;
  }
}

export const starterCountries = ['PL', 'JP', 'ES', 'TR', 'EG'];
export const starterCountry = (score: number) => starterCountries[Math.max(1, score) - 1];
export function freeMaps(profile?: { created_at: string } | null) {
  return !!profile && Date.parse(profile.created_at) + 86400000 > Date.now();
}

// Bind the pending reward to the account that actually creates a profile. Never merge into an existing empire.
export async function bindStarter(uid: string) {
  const raw = await AsyncStorage.getItem(INTRO);
  if (!raw) return;
  let saved;
  try {
    saved = JSON.parse(raw);
  } catch {
    return;
  }
  const { score, second, index, claimed } = saved ?? {};
  if (!claimed || (index !== 5 && index !== 10)) return;
  if (Number.isInteger(score) && score >= 0 && score <= 5) {
    await AsyncStorage.setItem(starterKey(uid), JSON.stringify({ score, second: Number.isInteger(second) ? second : 0 }));
  }
}
