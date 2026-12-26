import { Platform } from 'react-native';
import { supabase } from './supabase';

export type AdPlacement =
  | 'ticket_menu' | 'ticket_shop' | 'map_menu' | 'map_start' | 'map_results' | 'double_results'
  | 'gauntlet_continue' | 'gauntlet_shield';
type AdEvent = 'offered' | 'started' | 'rewarded' | 'closed_early' | 'failed' | 'paid';

/** Fire-and-forget funnel row in public.ad_events (20261222 migration); errors are ignored, e.g. before it is run. */
export function logAdEvent(placement: AdPlacement, event: AdEvent, reason?: string, paid?: { value: number; currency: string }): void {
  if (__DEV__ || !adUserId) return; // dev test ads would skew the numbers
  void Promise.resolve(
    supabase.from('ad_events').insert({ placement, event, reason: reason?.slice(0, 120) ?? null, revenue: paid?.value ?? null, currency: paid?.currency?.slice(0, 3) ?? null, platform: Platform.OS === 'ios' || Platform.OS === 'android' ? Platform.OS : 'web' }),
  ).catch(() => {});
}

let Ads: any = null;
let sdkInitialized = false;
let sdkInitializationPromise: Promise<boolean> | null = null;
export type RewardedAdResult = {
  rewarded: boolean;
  reason?: string;
  errorCode?: string;
  errorMessage?: string;
};

/** User-facing failure text; raw SDK details only in dev builds. */
export function adFailureMessage(result: RewardedAdResult, body: string): string {
  if (!__DEV__) return body;
  return `${body}\n\n[${result.reason ?? 'unknown'}${result.errorCode ? ` · ${result.errorCode}` : ''}${result.errorMessage ? `\n${result.errorMessage}` : ''}]`;
}

/**
 * Runs an ad-reward RPC. While server-side verification is on, AdMob's callback can land a few seconds after the ad
 * closes, so the server answers AD_NOT_VERIFIED until it does: retry for ~15 s before giving up.
 */
export async function claimAdReward<T>(claim: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await claim();
    } catch (err: any) {
      if (!String(err?.message ?? '').includes('AD_NOT_VERIFIED') || attempt >= 9) {
        if (String(err?.message ?? '').includes('AD_NOT_VERIFIED')) throw new Error('Your ad is still being verified. Please try again in a minute.');
        throw err;
      }
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
}

function getAdsModule(): any | null {
  if (Ads) return Ads;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    Ads = require('react-native-google-mobile-ads');
    return Ads;
  } catch {
    return null;
  }
}

function getMobileAdsInstance(mod: any): any | null {
  const mobileAdsExport = mod?.default ?? mod?.mobileAds ?? mod?.MobileAds;
  if (!mobileAdsExport) return null;
  try {
    return typeof mobileAdsExport === 'function' ? mobileAdsExport() : mobileAdsExport;
  } catch {
    return null;
  }
}

// Google's UMP consent form (EEA/UK/Swiss players; on iOS it can also show the ATT prompt). Shown once, then only
// again from Settings -> Privacy options. The SDK reads the stored consent itself, so ads are personalized only
// where the player allowed it.
async function gatherConsent(mod: any): Promise<void> {
  try {
    await mod.AdsConsent?.gatherConsent?.();
  } catch (e: any) {
    console.warn(`[Ads] Consent form failed: ${String(e?.message ?? e)}`); // still init: Google then serves limited ads
  }
}

/** True when the player is in a region where Google requires a "Privacy options" entry point (Settings). */
export async function adsPrivacyOptionsRequired(): Promise<boolean> {
  try {
    const info = await getAdsModule()?.AdsConsent?.getConsentInfo?.();
    return info?.privacyOptionsRequirementStatus === 'REQUIRED';
  } catch {
    return false;
  }
}

export async function showAdsPrivacyOptions(): Promise<void> {
  await getAdsModule()?.AdsConsent?.showPrivacyOptionsForm?.();
}

async function ensureInitialized(): Promise<boolean> {
  if (sdkInitialized) return true;
  if (sdkInitializationPromise) return sdkInitializationPromise;

  sdkInitializationPromise = (async () => {
    try {
      const mod = getAdsModule();
      if (!mod) return false;
      await gatherConsent(mod);
      const mobileAds = getMobileAdsInstance(mod);
      if (!mobileAds || typeof mobileAds.initialize !== 'function') return false;
      await mobileAds.initialize();
      sdkInitialized = true;
      return true;
    } catch {
      return false;
    }
  })();

  try {
    const ok = await sdkInitializationPromise;
    if (!ok) {
      sdkInitializationPromise = null;
    }
    return ok;
  } catch {
    sdkInitializationPromise = null;
    return false;
  }
}

function getUnitId(mod: any): string | undefined {
  const forceTestIds = process.env.EXPO_PUBLIC_ADMOB_FORCE_TEST_IDS === '1';
  if (__DEV__ || forceTestIds) return mod.TestIds?.REWARDED;
  return Platform.select({
    android: process.env.EXPO_PUBLIC_ADMOB_REWARDED_AD_UNIT_ID_ANDROID,
    ios: process.env.EXPO_PUBLIC_ADMOB_REWARDED_AD_UNIT_ID_IOS,
    default: undefined,
  });
}

// ── Preloading: one ad is kept loaded so "Watch ad" plays at once instead of after a 5-30 s load. ──
type LoadedSlot = { ad: any; uid: string | null; loadedAt: number; ready: Promise<RewardedAdResult> };
let slot: LoadedSlot | null = null;
let adUserId: string | null = null;
const AD_MAX_AGE_MS = 55 * 60_000; // Google expires loaded rewarded ads after one hour

function loadAd(mod: any, unitId: string, uid: string | null): LoadedSlot | RewardedAdResult {
  const { AdEventType, RewardedAdEventType, RewardedAd } = mod;
  if (!AdEventType || !RewardedAdEventType || !RewardedAd) return { rewarded: false, reason: 'ads_exports_missing' };
  let ad: any;
  try {
    // The SSV user id lets the admob-ssv edge function credit the right player.
    ad = RewardedAd.createForAdRequest(unitId, uid ? { serverSideVerificationOptions: { userId: uid } } : {});
  } catch (err: any) {
    return { rewarded: false, reason: 'create_failed', errorMessage: String(err?.message ?? err) };
  }
  const s: LoadedSlot = { ad, uid, loadedAt: 0, ready: Promise.resolve({ rewarded: false }) };
  s.ready = new Promise((resolve) => {
    const subs: Array<() => void> = [];
    const done = (r: RewardedAdResult) => {
      clearTimeout(timer);
      subs.forEach((fn) => { try { fn(); } catch {} });
      resolve(r);
    };
    const timer = setTimeout(() => done({ rewarded: false, reason: 'timeout' }), 30000);
    subs.push(ad.addAdEventListener(RewardedAdEventType.LOADED, () => { s.loadedAt = Date.now(); done({ rewarded: true }); }));
    subs.push(ad.addAdEventListener(AdEventType.ERROR, (err: any) => done({
      rewarded: false,
      reason: 'load_error',
      errorCode: err?.code ? String(err.code) : undefined,
      errorMessage: err?.message ? String(err.message) : undefined,
    })));
    try { ad.load(); } catch (err: any) { done({ rewarded: false, reason: 'load_call_failed', errorMessage: String(err?.message ?? err) }); }
  });
  return s;
}

function showLoaded(mod: any, ad: any, placement: AdPlacement): Promise<RewardedAdResult> {
  const { AdEventType, RewardedAdEventType } = mod;
  return new Promise((resolve) => {
    let earned = false;
    const subs: Array<() => void> = [];
    const done = (r: RewardedAdResult) => {
      subs.forEach((fn) => { try { fn(); } catch {} });
      resolve(r);
    };
    subs.push(ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => { earned = true; }));
    // Impression-level revenue (needs the AdMob console switch). Can arrive after CLOSED, so it is never unsubscribed early.
    ad.addAdEventListener(AdEventType.PAID, (e: any) => { if (Number.isFinite(e?.value) && e.value > 0) logAdEvent(placement, 'paid', e.precision ? String(e.precision) : undefined, { value: e.value, currency: String(e.currency ?? 'USD') }); });
    subs.push(ad.addAdEventListener(AdEventType.CLOSED, () => done(earned ? { rewarded: true } : { rewarded: false, reason: 'closed_without_reward' })));
    subs.push(ad.addAdEventListener(AdEventType.ERROR, (err: any) => done({ rewarded: false, reason: 'show_error', errorMessage: String(err?.message ?? err) })));
    ad.show().catch((err: any) => done({ rewarded: false, reason: 'show_error', errorMessage: String(err?.message ?? 'failed_to_show') }));
  });
}

/** Starts loading the next ad in the background (no-op if one is already loading or loaded for this player). */
export async function preloadRewardedAd(): Promise<void> {
  if (slot && slot.uid === adUserId && (!slot.loadedAt || Date.now() - slot.loadedAt < AD_MAX_AGE_MS)) return;
  if (!(await ensureInitialized())) return;
  const mod = getAdsModule()!;
  const unitId = getUnitId(mod);
  if (!unitId) return;
  const s = loadAd(mod, unitId, adUserId);
  if (!('ad' in s)) return;
  slot = s;
  void s.ready.then((r) => { if (!r.rewarded && slot === s) slot = null; }); // failed loads are retried on the next tap
}

/** Called by AuthContext with the signed-in player's id (or null): sets the SSV user id and warms an ad up. */
export function setAdUserId(uid: string | null): void {
  if (uid === adUserId) return;
  adUserId = uid;
  slot = null; // an ad loaded for another player would credit them on the server
  if (uid) void preloadRewardedAd();
}

async function takeLoadedAd(mod: any, unitId: string): Promise<{ ad?: any; fail?: RewardedAdResult }> {
  const s = slot && slot.uid === adUserId ? slot : null;
  slot = null; // an ad can only be shown once
  if (s) {
    const r = await s.ready; // still loading? waiting here is still faster than starting over
    if (r.rewarded && Date.now() - s.loadedAt < AD_MAX_AGE_MS) return { ad: s.ad };
  }
  let fail: RewardedAdResult = { rewarded: false, reason: 'unknown' };
  for (let attempt = 0; attempt < 2; attempt++) { // one retry absorbs transient no-fill / network errors
    if (attempt) await new Promise((res) => setTimeout(res, 1200));
    const fresh = loadAd(mod, unitId, adUserId);
    if (!('ad' in fresh)) return { fail: fresh };
    const r = await fresh.ready;
    if (r.rewarded) return { ad: fresh.ad };
    fail = r;
  }
  return { fail };
}

export async function showRewardedAd(placement: AdPlacement): Promise<RewardedAdResult> {
  logAdEvent(placement, 'started');
  const result = await showRewardedAdInner(placement);
  if (result.rewarded) logAdEvent(placement, 'rewarded');
  else if (result.reason === 'closed_without_reward') logAdEvent(placement, 'closed_early');
  else logAdEvent(placement, 'failed', [result.reason, result.errorCode].filter(Boolean).join(':'));
  return result;
}

async function showRewardedAdInner(placement: AdPlacement): Promise<RewardedAdResult> {
  try {
    if (!(await ensureInitialized())) {
      console.warn('[Ads] Mobile Ads SDK failed to initialize.');
      return { rewarded: false, reason: 'sdk_init_failed' };
    }
    const mod = getAdsModule()!;
    const unitId = getUnitId(mod);
    if (!unitId) {
      console.warn('[Ads] Missing rewarded ad unit id for this platform.');
      return { rewarded: false, reason: 'missing_ad_unit_id' };
    }

    const { ad, fail } = await takeLoadedAd(mod, unitId);
    if (!ad) {
      console.warn(`[Ads] Rewarded unavailable. reason=${fail?.reason ?? 'unknown'} code=${fail?.errorCode ?? 'n/a'} message=${fail?.errorMessage ?? 'n/a'}`);
      return fail ?? { rewarded: false, reason: 'unknown' };
    }
    // Never retry once an ad was shown (closed early / show error): that would play a second ad.
    const result = await showLoaded(mod, ad, placement);
    void preloadRewardedAd(); // get the next one ready while the player collects this reward
    return result;
  } catch (err: any) {
    const msg = String(err?.message ?? err);
    console.warn(`[Ads] Unexpected rewarded ad error: ${msg}`);
    return { rewarded: false, reason: 'unexpected_error', errorMessage: msg };
  }
}
