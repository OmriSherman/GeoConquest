import type { ImageSourcePropType } from 'react-native';

// Icon next to each Daily Quest title. Metro needs literal require() paths, so every icon is listed here.
const ICON = {
  globe: require('../../assets/avatars/globe.png'),
  gem: require('../../assets/avatars/diamond.png'),
  daily: require('../../assets/avatars/daily_challenge.png'),
  compass: require('../../assets/avatars/compass.png'),
  bullseye: require('../../assets/avatars/bullseye.png'),
  draw: require('../../assets/avatars/map_maker.png'),
  trophy: require('../../assets/avatars/trophy.png'),
  crown: require('../../assets/avatars/crown.png'),
  star: require('../../assets/avatars/star.png'),
  ticket: require('../../assets/avatars/raffle_ticket.png'),
  // the same pictures the quiz menu uses for each mode
  flag: require('../../assets/avatars/flags.png'),
  shape: require('../../assets/avatars/shape.png'),
  capitals: require('../../assets/avatars/building.png'),
  borders: require('../../assets/avatars/border.png'),
  trail: require('../../assets/avatars/footprint_trail.png'),
  millionaire: require('../../assets/avatars/gold_bag.png'),
  nightmare: require('../../assets/avatars/beast_mark.png'),
  gauntlet: require('../../assets/avatars/galaxy.png'),
  hunt: require('../../assets/avatars/omni_stone.png'),
  quizzes: require('../../assets/avatars/quest_complete.png'),
  correct: require('../../assets/avatars/war_medal.png'),
} as const;

export const TICKET_ICON: ImageSourcePropType = ICON.ticket;

export function questIcon(q: { code: string; metric: string; mode: string | null }): ImageSourcePropType {
  if (q.code.startsWith('lv')) return ICON.crown;                       // level checkpoint quests (lv400_..., lv500_..., lv600_...)
  if (q.metric.startsWith('stamp_')) return ICON.globe;                 // Passport
  if (q.metric.startsWith('hunt_')) return ICON.hunt;                   // Gem Hunt
  if (q.metric.startsWith('dc_')) return ICON.daily;                    // Daily Challenge
  if (q.metric === 'bullseyes') return ICON.bullseye;
  if (q.mode === 'compass' || q.metric.startsWith('compass_')) return ICON.compass;
  if (q.mode === 'draw' || q.metric === 'draw_perfects') return ICON.draw;
  if (q.mode && q.mode in ICON) return ICON[q.mode as keyof typeof ICON]; // flag / shape / capitals / borders / trail / millionaire / nightmare / gauntlet
  if (q.metric === 'quizzes') return ICON.quizzes;
  if (q.metric === 'correct') return ICON.correct;
  if (q.metric.startsWith('perfect')) return ICON.trophy;
  return ICON.star;
}
