/**
 * Audio helpers — game sounds played via expo-av.
 */

import * as Speech from 'expo-speech';
import { Audio, InterruptionModeAndroid, InterruptionModeIOS } from 'expo-av';
import { getLocale } from './i18n';
import { isStreakMilestone, streakBadge } from './streak';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Player sound settings (Settings screen) ─────────────────────────────────
const SOUND_KEY = '@sound_settings_v1';
let soundEnabled = true;
let soundVolume = 1;
AsyncStorage.getItem(SOUND_KEY).then((raw) => {
  if (!raw) return;
  try { const s = JSON.parse(raw); soundEnabled = s.enabled !== false; soundVolume = typeof s.volume === 'number' ? s.volume : 1; } catch {}
}).catch(() => {});
export function getSoundSettings() { return { enabled: soundEnabled, volume: soundVolume }; }
export function setSoundSettings(s: { enabled: boolean; volume: number }) {
  soundEnabled = s.enabled; soundVolume = s.volume;
  AsyncStorage.setItem(SOUND_KEY, JSON.stringify(s)).catch(() => {});
}

// ── Real SFX files (expo-av) ────────────────────────────────────────────────

let audioModePromise: Promise<void> | null = null;

function delay(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

async function playSfx(source: ReturnType<typeof require>): Promise<void> {
  try {
    if (!soundEnabled) return;
    await initAudio();
    const { sound } = await Audio.Sound.createAsync(source, { volume: soundVolume });
    await new Promise<void>((resolve) => {
      let done = false;
      let timeout: ReturnType<typeof setTimeout> | undefined;
      const finish = () => {
        if (done) return;
        done = true;
        if (timeout) clearTimeout(timeout);
        sound.unloadAsync().catch(() => {});
        resolve();
      };
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          finish();
        }
      });
      sound.playAsync().catch(finish);
      timeout = setTimeout(finish, 7000); // longest sfx (ritual_forge) is 5.5 s
    });
  } catch (error) {
    console.warn('[audio] SFX playback failed', error);
  }
}

/** Crowd boo — bad result (< 30% accuracy or millionaire early exit) */
export function playBoo() {
  return playSfx(require('../assets/sfx/boo.mp3'));
}

/** Failure groan — mediocre result (30–85% accuracy or millionaire mid-exit) */
export function playFail() {
  return playSfx(require('../assets/sfx/fail.mp3'));
}

/** Success cheer — great result (≥ 85% accuracy, non-millionaire) */
export function playSuccess() {
  return playSfx(require('../assets/sfx/success.mp3'));
}

/** Big win fanfare — millionaire win or nightmare win */
export function playMillionairePrize() {
  return playSfx(require('../assets/sfx/millionaire_prize.m4a'));
}

/** Quest complete sting — banner pop-up and quest claim */
export function playQuestComplete() {
  return playSfx(require('../assets/sfx/quest_complete.wav'));
}

/** Purchase sound — buying anything in the shop */
export function playPurchasedItem() {
  return playSfx(require('../assets/sfx/purchased_item.wav'));
}

/** Millionaire swap lifeline SFX */
export function playMillionaireSwap() {
  return playSfx(require('../assets/sfx/millionaire_swap.wav'));
}

/** Demonic laugh — nightmare quiz loss */
export function playDevilLaugh() {
  return playSfx(require('../assets/sfx/devil_laugh.m4a'));
}

/** Cursed dice roll — nightmare curse reveal */
export function playDiceRoll() {
  return playSfx(require('../assets/sfx/dice.mp3'));
}

// ── Generated SFX files (expo-av) ───────────────────────────────────────────

/** Configure iOS audio so effects are audible even when the silent switch is on. */
export async function initAudio() {
  if (!audioModePromise) {
    audioModePromise = Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      // Let the player's own music/podcast keep playing under our effects
      // (the default iOS mode pauses other apps' audio).
      interruptionModeIOS: InterruptionModeIOS.MixWithOthers,
      interruptionModeAndroid: InterruptionModeAndroid.DuckOthers, // ponytail: expo-av has no true mix on Android, ducking only lasts as long as an effect
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });
  }
  await audioModePromise;
}

/** Read text out loud using Expo Speech */
export function playTextToSpeech(text: string) {
    if (!text) return;
    Speech.stop();
    setTimeout(() => {
        Speech.speak(text, { language: getLocale(), rate: 0.95 });
    }, 80);
}

/** Passport stamp drop: whoosh, heavy thump at ~0.75s, bell shimmer */
export function playStamp() {
  return playSfx(require('../assets/sfx/stamp.wav'));
}

/** Correct answer chime */
/** Equipping an avatar / flag from the Collection. */
export function playEquip() {
  return playSfx(require('../assets/sfx/equip.wav'));
}

export function playDing() {
  return playSfx(require('../assets/sfx/ding.wav'));
}

/** Pitch-shifted correct answer chime — pitch rises with combo count */
export function playDingStreak(combo: number) {
  // From 18 the burst sound is pitched above the ding, so play it alone (only where StreakFx is on screen, not in the Gauntlet)
  if (combo >= 18 && isStreakMilestone(combo) && streakBadge.view) return Promise.resolve();
  const safeCombo = Math.max(1, Math.min(10, Math.round(combo)));
  const sources = [
    require('../assets/sfx/ding_streak_1.wav'),
    require('../assets/sfx/ding_streak_2.wav'),
    require('../assets/sfx/ding_streak_3.wav'),
    require('../assets/sfx/ding_streak_4.wav'),
    require('../assets/sfx/ding_streak_5.wav'),
    require('../assets/sfx/ding_streak_6.wav'),
    require('../assets/sfx/ding_streak_7.wav'),
    require('../assets/sfx/ding_streak_8.wav'),
    require('../assets/sfx/ding_streak_9.wav'),
    require('../assets/sfx/ding_streak_10.wav'),
  ];
  return playSfx(sources[safeCombo - 1]);
}

/** Streak milestone hit (every 3 in a row, from 15 the same sound, a semitone higher each time), layered over the ding */
export function playStreakMilestone(combo: number) {
  return playSfx(combo >= 30 ? require('../assets/sfx/streak_30.wav')
    : combo >= 27 ? require('../assets/sfx/streak_27.wav')
    : combo >= 24 ? require('../assets/sfx/streak_24.wav')
    : combo >= 21 ? require('../assets/sfx/streak_21.wav')
    : combo >= 18 ? require('../assets/sfx/streak_18.wav')
    : combo >= 15 ? require('../assets/sfx/streak_15.wav')
    : combo >= 12 ? require('../assets/sfx/streak_12.wav')
    : combo >= 9 ? require('../assets/sfx/streak_9.wav')
    : combo >= 6 ? require('../assets/sfx/streak_6.wav')
    : require('../assets/sfx/streak_3.wav'));
}

/** Compass Quiz: bright rising chime for a bullseye (within 5 deg) */
export function playCompassBullseye() {
  return playSfx(require('../assets/sfx/compass_bullseye.wav'));
}

/** Compass Quiz: exact 0 deg, a longer fanfare than the plain bullseye */
export function playCompassPerfect() {
  return playSfx(require('../assets/sfx/compass_perfect.wav'));
}

/** Compass Quiz: soft single note for a near miss (10-30 deg) */
export function playCompassClose() {
  return playSfx(require('../assets/sfx/compass_close.wav'));
}

/** Wrong answer buzz */
export function playWrong() {
  return playSfx(require('../assets/sfx/wrong.wav'));
}

/** Shop rejection (not enough gold) */
export function playReject() {
  return playSfx(require('../assets/sfx/reject.wav'));
}

/** Purchase / cash-in coin jingle (synthesised fallback) */
export function playPurchase() {
  return playSfx(require('../assets/sfx/purchase.wav'));
}

/** Gold leaving the player: the purchase jingle played backwards */
export function playGoldLoss() {
  return playSfx(require('../assets/sfx/gold_loss.wav'));
}

/** Victory fanfare (quiz complete, achievement claimed) */
export function playVictory() {
  return playSfx(require('../assets/sfx/victory.wav'));
}

/** Short tick (used in last 3s of Millionaire timer) */
export function playTick() {
  return playSfx(require('../assets/sfx/tick.wav'));
}

/** Gauntlet: heavy crash on wrong answer */
export function playGauntletFail() {
  return playSfx(require('../assets/sfx/gauntlet_fail.wav'));
}
/** Gauntlet: metallic clang when shield absorbs a hit */
export function playGauntletShield() {
  return playSfx(require('../assets/sfx/gauntlet_shield.wav'));
}
/** Gauntlet: ascending power arpeggio on tier escalation */
export function playGauntletTier() {
  return playSfx(require('../assets/sfx/gauntlet_tier.wav'));
}
/** Gauntlet: alarm siren + fanfare sting on boss round */
export function playGauntletBoss() {
  return playSfx(require('../assets/sfx/gauntlet_boss.wav'));
}

/** Gold counter gain sound in results animation */
export async function playGoldGain() {
  playPurchase();
  await delay(650);
}

/** XP bar fill ticking in results animation (no completion ding) */
export async function playXpGain(durationMs: number, ticksPerSecond: number = 10, shouldStop: () => boolean = () => false) {
  if (durationMs <= 0 || ticksPerSecond <= 0) return;

  const intervalMs = 1000 / ticksPerSecond;
  const endAt = Date.now() + durationMs;
  let sound: Audio.Sound | undefined;
  try {
    await initAudio();
    if (shouldStop() || !soundEnabled) return;
    ({ sound } = await Audio.Sound.createAsync(require('../assets/sfx/tick.wav'), { volume: soundVolume }));
    while (!shouldStop() && Date.now() < endAt) {
      const tickAt = Date.now();
      // Reuse one loaded player; never queue missed ticks after a JS stall.
      await sound.replayAsync();
      await delay(Math.max(0, Math.min(endAt - Date.now(), intervalMs - (Date.now() - tickAt))));
    }
  } catch (error) {
    console.warn('[audio] XP playback failed', error);
  } finally {
    if (sound) await sound.unloadAsync().catch(() => {});
  }
}

/** Wonders: using a gem on a painting. A quick glassy sparkle; `step` (0..2) raises the pitch so using several in a row climbs. */
export function playGemApply(step = 0) {
  const S = [
    require('../assets/sfx/gem_apply_0.wav'),
    require('../assets/sfx/gem_apply_1.wav'),
    require('../assets/sfx/gem_apply_2.wav'),
    require('../assets/sfx/gem_apply_3.wav'),
    require('../assets/sfx/gem_apply_4.wav'),
    require('../assets/sfx/gem_apply_5.wav'),
    require('../assets/sfx/gem_apply_6.wav'),
    require('../assets/sfx/gem_apply_7.wav'),
    require('../assets/sfx/gem_apply_8.wav'),
    require('../assets/sfx/gem_apply_9.wav'),
  ];
  return playSfx(S[Math.max(0, Math.min(9, step))]);
}

/** Wonders: buying a gem. Soft thunk and a two-note glass chime. */
export function playGemBuy() {
  return playSfx(require('../assets/sfx/gem_buy.wav'));
}

/** Gem Hunt end screens (1.5–2s): a sparkling major fanfare for a won hunt, a falling minor sigh for a lost one. */
export function playHuntWin() { return playSfx(require('../assets/sfx/hunt_win.wav')); }
export function playHuntLose() { return playSfx(require('../assets/sfx/hunt_lose.wav')); }
/** Dark Scroll assembly ritual: rising tritone drone + heartbeat, then the epic forging of the scroll */
export function playRitualRise() { return playSfx(require('../assets/sfx/ritual_rise.wav')); }
export function playRitualForge() { return playSfx(require('../assets/sfx/ritual_forge.wav')); }
/** Daily Chest opening: rattling build-up while the chest shakes, then the reveal burst (an epic one for Gold tier and up) */
export function playChestRumble() { return playSfx(require('../assets/sfx/chest_rumble.wav')); }
export function playChestBurst(epic = false) { return playSfx(epic ? require('../assets/sfx/chest_burst_epic.wav') : require('../assets/sfx/chest_burst.wav')); }
