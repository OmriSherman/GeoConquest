/** Shared by the flame label (HeatStreakBadge) and the burst (StreakFx), so both always show the same colour. */
import type { View } from 'react-native';

export const STREAK_STEP = 3; // a burst every 3 correct answers
/** tint = how strongly the flame picture is recoloured (purple and green need more to hide its orange) */
export const STREAK_COLORS = [
  { edge: '#FFE600', glow: 0.5, hot: '#FFF36B', bg: '#2E2A00', tint: 0.55 },  // 3 yellow
  { edge: '#FF7A00', glow: 0.7, hot: '#FFA033', bg: '#3A1A00', tint: 0.55 },  // 6 orange
  { edge: '#FF1A1A', glow: 0.8, hot: '#FF5147', bg: '#3A0000', tint: 0.55 },  // 9 red
  { edge: '#E0A100', glow: 0.95, hot: '#FFD98A', bg: '#332400', tint: 0.55 }, // 12 gold
  { edge: '#A63DFF', glow: 1, hot: '#F0C8FF', bg: '#26003F', tint: 0.8 },    // 15 purple
  { edge: '#00E676', glow: 1, hot: '#8CFFC1', bg: '#00301A', tint: 0.8 },    // 24+ green
];
/** 3 -> 0, 6 -> 1, 9 -> 2, 12 -> 3, 15 -> 4, 24+ -> 5 (call with combo >= STREAK_STEP) */
export const streakLevel = (combo: number) => (combo >= 24 ? 5 : Math.min(5, Math.floor(combo / STREAK_STEP)) - 1);
export const isStreakMilestone = (combo: number) => combo >= STREAK_STEP && combo % STREAK_STEP === 0;

/** The flame label currently on screen: the burst shoots out of it. */
export const streakBadge: { view: View | null } = { view: null };
