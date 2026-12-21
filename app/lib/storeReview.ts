// Store rating prompt, the way most apps do it: the native in-app review sheet, asked at a happy moment
// (a strong quiz result), only for engaged players, rarely. No reward: Apple 5.6.1 and Google Play both
// forbid incentivised ratings, and the native sheet never tells the app whether the player rated.
// Apple / Google also throttle the sheet on their side (iOS: max 3 a year), so a call may show nothing.
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Linking } from 'react-native';
import * as StoreReview from 'expo-store-review';
import { STORE_URL } from './storeLinks';

const KEY = '@store_review';
const MIN_DAYS_INSTALLED = 3;
const MIN_GOOD_QUIZZES = 5;
const DAYS_BETWEEN_ASKS = 90;
const DAY = 86_400_000;

type State = { firstSeen: number; goodQuizzes: number; lastAsk: number; lastAskVersion: string };

/** Call after a strong quiz result. Counts it and, when the player qualifies, opens the native review sheet. */
export async function maybeAskForReview(now = Date.now()) {
  try {
    const st: State = { firstSeen: now, goodQuizzes: 0, lastAsk: 0, lastAskVersion: '', ...JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}') };
    st.goodQuizzes += 1;
    const version = Constants.expoConfig?.version ?? '';
    const ask = shouldAsk(st, version, now) && (await StoreReview.hasAction());
    if (ask) { st.lastAsk = now; st.lastAskVersion = version; }
    await AsyncStorage.setItem(KEY, JSON.stringify(st));
    if (ask) await StoreReview.requestReview();
  } catch {} // never let the rating prompt break the results screen
}

export function shouldAsk(st: State, version: string, now: number) {
  return now - st.firstSeen >= MIN_DAYS_INSTALLED * DAY
    && st.goodQuizzes >= MIN_GOOD_QUIZZES
    && now - st.lastAsk >= DAYS_BETWEEN_ASKS * DAY
    && st.lastAskVersion !== version;
}

/** Settings "Rate Geo Conquest": always opens the store listing (the native sheet may be throttled). */
export function openStoreListing() {
  void Linking.openURL(STORE_URL.includes('apps.apple.com') ? `${STORE_URL}?action=write-review` : STORE_URL).catch(() => {});
}
