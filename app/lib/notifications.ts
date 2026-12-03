/**
 * Push notifications (Feature 11, stage 1): permission flow, token registration, tap routing.
 * Server sends (stage 3) carry data = { type, screen, params?, logId? }.
 */
import { Linking, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type * as NotificationsT from 'expo-notifications';
import type * as DeviceT from 'expo-device';
import Constants from 'expo-constants';
import { supabase } from './supabase';
import { i18n, getLocale } from './i18n';
import { mascotFor } from './mascots';

// ponytail: required lazily so a dev client built BEFORE these native modules existed still runs (pushes just stay off).
let Notifications: typeof NotificationsT = null as any;
let Device: typeof DeviceT = null as any;
try {
  Notifications = require('expo-notifications');
  Device = require('expo-device');
} catch (e) {
  console.warn('[notifications] native module missing - rebuild the dev client to enable push', e);
}
const available = () => !!Notifications && !!Device;

const ASKED_KEY = '@notif_asked_v1';

if (available()) Notifications.setNotificationHandler({
  handleNotification: async (n) => ({
    shouldShowBanner: !mascotFor((n.request.content.data as any)?.type), shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false,
  }),
});

/** Registers this device's push token for the signed-in user. Returns 'ok' or a short reason (shown in the Settings dev section). */
export async function registerPushTokenDetailed(): Promise<string> {
  try {
    if (!available()) return 'native module missing: rebuild the dev client';
    if (!Device.isDevice) return 'not a physical device (simulators have no push token)';
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') return 'notification permission not granted';
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Geo Conquest', importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    const projectId = (Constants.expoConfig?.extra as any)?.eas?.projectId;
    const { data: token } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    const { error } = await supabase.rpc('register_push_token', { p_token: token, p_platform: Platform.OS, p_tz: tz, p_locale: getLocale() });
    return error ? 'saving the token failed: ' + error.message : 'ok';
  } catch (e: any) {
    return 'getting the token failed: ' + (e?.message ?? String(e));
  }
}

/** Silent version for normal use (missing migration / offline just means no pushes until next launch). */
export async function registerPushToken(): Promise<void> {
  const r = await registerPushTokenDetailed();
  if (r !== 'ok') console.warn('[notifications] token not registered:', r);
}

/** The "allow notifications?" explainer, spoken by Pip. Tapping the primary button triggers the real OS dialog. */
function permissionCard(): MascotCardData {
  return {
    type: 'permission', title: i18n.t('notifications.promptTitle'), body: i18n.t('notifications.promptBody'),
    goLabel: i18n.t('notifications.enable'), laterLabel: i18n.t('notifications.notNow'),
    onGo: async () => {
      const r = await Notifications.requestPermissionsAsync();
      if (r.status === 'granted') await registerPushToken();
    },
  };
}

/**
 * Call after a good moment (first finished quiz, first claimed quest). Shows our own explainer once,
 * then the OS dialog. If the player says "Not now" we ask again only from Settings (stage 2).
 */
export async function maybePromptForNotifications(): Promise<void> {
  try {
    if (Platform.OS === 'web' || (await AsyncStorage.getItem(ASKED_KEY))) { console.log('[notifications] prompt skipped (web or already asked)'); return; }
    const { status, canAskAgain } = await Notifications.getPermissionsAsync();
    if (status === 'granted') { await AsyncStorage.setItem(ASKED_KEY, '1'); return registerPushToken(); }
    if (!canAskAgain) { console.log('[notifications] OS will not ask again; use Settings'); return; }
    await AsyncStorage.setItem(ASKED_KEY, '1');
    showMascotCard(permissionCard());
  } catch (e) { console.warn('[notifications] prompt failed', e); }
}

type Nav = { isReady(): boolean; navigate: (...a: any[]) => void };
let navRef: Nav | null = null;

export interface MascotCardData {
  type: string; title: string; body: string; screen?: string; params?: any; logId?: string;
  onGo?: () => void; goLabel?: string; laterLabel?: string; // custom primary action (used by the permission prompt)
}
const cardSubs = new Set<(d: MascotCardData | null) => void>();
export function subscribeMascotCard(fn: (d: MascotCardData | null) => void): () => void {
  cardSubs.add(fn);
  return () => { cardSubs.delete(fn); };
}

export function showMascotCard(d: MascotCardData) { cardSubs.forEach((f) => f(d)); }

function markOpened(logId?: string) {
  if (logId) supabase.rpc('mark_notification_opened', { p_id: logId }).then(() => {}, () => {});
}

const TABS = ['Passport', 'Quizzes', 'Shop', 'Leaderboard']; // bottom tabs live under the root 'Main' screen

/** Goes to the screen a notification points at. Tabs are addressed through Main (this also closes screens above it, e.g. Settings). */
export function openNotificationTarget(d: { screen?: string; params?: any; logId?: string }) {
  markOpened(d.logId);
  if (!d.screen) return;
  if (!navRef?.isReady()) { console.warn('[notifications] navigation not ready, cannot open', d.screen); return; }
  if (TABS.includes(d.screen)) navRef.navigate('Main', { screen: d.screen, params: d.params ?? undefined });
  else navRef.navigate(d.screen, d.params ?? undefined);
}

/** Notification -> in-app speech-bubble card when a mascot speaks this type, otherwise straight to the screen. */
function present(n: NotificationsT.Notification, tapped: boolean) {
  const c = n.request.content;
  const data: any = c.data ?? {};
  const card: MascotCardData = { type: data.type, title: c.title ?? '', body: c.body ?? '', screen: data.screen, params: data.params, logId: data.logId };
  if (mascotFor(card.type)) {
    if (tapped) markOpened(card.logId); // they opened the app from it; the foreground card counts on "Let's go"
    cardSubs.forEach((f) => f(card));
  } else if (tapped) {
    openNotificationTarget(card);
  }
}

/** Subscribes to notifications arriving in the foreground and to taps (incl. the one that cold-started the app). */
export function listenForNotificationTaps(nav: Nav): () => void {
  if (Platform.OS === 'web' || !available()) return () => {};
  navRef = nav;
  const last = Notifications.getLastNotificationResponse();
  if (last) setTimeout(() => present(last.notification, true), 600);
  const tap = Notifications.addNotificationResponseReceivedListener((r) => present(r.notification, true));
  const fg = Notifications.addNotificationReceivedListener((n) => present(n, false));
  return () => { tap.remove(); fg.remove(); };
}

// ── Settings screen helpers ─────────────────────────────────────────────────
export type PushCategory = 'weekly' | 'events' | 'daily' | 'announcements';
export const PUSH_CATEGORIES: PushCategory[] = ['weekly', 'events', 'daily', 'announcements'];

/** 'granted' | 'denied' (OS blocked, must open system settings) | 'undetermined' */
export async function getPushPermission(): Promise<'granted' | 'denied' | 'undetermined'> {
  if (Platform.OS === 'web' || !available()) return 'denied';
  const p = await Notifications.getPermissionsAsync();
  if (p.status === 'granted') return 'granted';
  return p.canAskAgain ? 'undetermined' : 'denied';
}

/** Asks the OS (or opens system settings if it was blocked). Returns the permission afterwards. */
export async function enablePushFromSettings(): Promise<'granted' | 'denied' | 'undetermined'> {
  const cur = await getPushPermission();
  if (cur === 'denied') { await Linking.openSettings(); return cur; }
  const r = await Notifications.requestPermissionsAsync();
  if (r.status === 'granted') await registerPushToken();
  return getPushPermission();
}

/** This player's switches (all on when no token row / migration yet). */
export async function getPushPrefs(): Promise<Record<PushCategory, boolean>> {
  const all = { weekly: true, events: true, daily: true, announcements: true };
  try {
    const { data } = await supabase.from('push_tokens').select('prefs').order('updated_at', { ascending: false }).limit(1);
    return { ...all, ...(data?.[0]?.prefs ?? {}) };
  } catch { return all; }
}

export async function setPushPrefs(prefs: Record<PushCategory, boolean>): Promise<void> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return;
  await supabase.from('push_tokens').update({ prefs }).eq('user_id', u.user.id);
}

// ── Dev test tools (Settings, __DEV__ only) ─────────────────────────────────
// One sample of every notification type, English, in each mascot's voice (the real texts live in notification_copy).
export const TEST_SAMPLES: { type: string; title: string; body: string; screen?: string; params?: any }[] = [
  { type: 'weekly_start', title: 'All hands on deck!', body: 'A new Weekly Challenge has set sail. Hoist your score and climb the board!', screen: 'Leaderboard' },
  { type: 'weekly_last_day', title: 'Last day at sea!', body: 'You are #3, matey. One more voyage before the tide turns!', screen: 'Leaderboard' },
  { type: 'weekly_results', title: 'Land ho! Results are in', body: 'You docked at #47 this week. Come see the final standings!', screen: 'Leaderboard' },
  { type: 'weekly_win', title: 'Victory, Captain!', body: 'You sailed home at #1 and a prize chest awaits on deck!', screen: 'Leaderboard' },
  { type: 'daily_challenge', title: 'Pip is checking his watch...', body: "Today's three questions are still unanswered. Don't let your streak go cold!", screen: 'DailyChallenge' },
  { type: 'daily_streak', title: 'Pip is proud!', body: 'A 12-day streak! Keep the flame alive today.', screen: 'DailyChallenge' },
  { type: 'daily_quests', title: 'Fresh quests, fresh start', body: '3 new Daily Quests are waiting for you.', screen: 'Passport', params: { tab: 'quests' } },
  { type: 'event_double', title: 'Double the gold, darling!', body: 'Today one quiz pays x2. Find it before I raise my prices.', screen: 'Quizzes' },
  { type: 'event_sale', title: 'Psst, darling... a sale!', body: 'Up to 30% off in my shop today. So cheap I almost feel guilty.', screen: 'Shop' },
  { type: 'announcement', title: 'Atlas has awakened', body: 'Something new has arrived in Geo Conquest. Come and see!', screen: 'Passport' },
  { type: 'wonder', title: 'Atlas stirs in his sleep', body: 'A Wonder is close to being yours. Come take a look.', screen: 'Passport' },
  { type: 'winback_3', title: 'Lost Pigeon here...', body: "It's been 3 days. Did you find a better map?", screen: 'Quizzes' },
  { type: 'winback_7', title: 'Still at the airport', body: 'Day 7. I brought snacks. Where are you?', screen: 'Quizzes' },
  { type: 'winback_14', title: 'Last message, promise', body: "Two weeks! I'll stop pestering you. The door is always open.", screen: 'Quizzes' },
  { type: 'welcome_back', title: 'You came back!', body: 'I knew it! Your daily quests are waiting.', screen: 'Passport' },
];

/** Schedules every sample as a LOCAL notification, one per second starting in 10s (background the app to see the real banners). */
export async function sendTestNotifications(): Promise<number> {
  if (!available()) return 0;
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync('default', { name: 'Geo Conquest', importance: Notifications.AndroidImportance.DEFAULT });
  let i = 0;
  for (const x of TEST_SAMPLES) {
    await Notifications.scheduleNotificationAsync({
      content: { title: x.title, body: x.body, data: { type: x.type, screen: x.screen, params: x.params } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 10 + i++ },
    });
  }
  return TEST_SAMPLES.length;
}

/** Opens a mascot card right now (no notification involved). 'permission' previews the allow-notifications explainer. */
export function previewMascotCard(type: string) {
  if (type === 'permission') return showMascotCard({ ...permissionCard(), onGo: () => {} });
  const x = TEST_SAMPLES.find((t) => t.type === type);
  if (x) showMascotCard({ type: x.type, title: x.title, body: x.body, screen: x.screen, params: x.params });
}
