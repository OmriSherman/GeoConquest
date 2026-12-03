/**
 * Notification mascots (Feature 11): each notification type is "spoken" by one character, in a mood that fits the message,
 * on an in-app speech-bubble card.
 */
import { ImageSourcePropType } from 'react-native';

export type MascotId = 'captain' | 'pip' | 'merchant' | 'atlas' | 'pigeon';

export interface Mascot { name: string; image: ImageSourcePropType; color: string }

const A = {
  captain_happy:  require('../../assets/avatars/captain_compass_happy.png'),
  captain_urgent: require('../../assets/avatars/captain_compass_urgent.png'),
  captain_win:    require('../../assets/avatars/captain_compass_win.png'),
  pip_happy:      require('../../assets/avatars/pip_happy.png'),
  pip_nagging:    require('../../assets/avatars/pip_nagging.png'),
  pip_proud:      require('../../assets/avatars/pip_proud.png'),
  merchant_happy:  require('../../assets/avatars/madame_merchant_happy.png'),
  merchant_sale:   require('../../assets/avatars/madame_merchant_sale.png'),
  merchant_double: require('../../assets/avatars/madame_merchant_double.png'),
  atlas_sleeping: require('../../assets/avatars/atlas_sleeping.png'),
  atlas_awake:    require('../../assets/avatars/atlas_awake.png'),
  pigeon_3:       require('../../assets/avatars/lost_pigeon_day3.png'),
  pigeon_7:       require('../../assets/avatars/lost_pigeon_day7.png'),
  pigeon_14:      require('../../assets/avatars/lost_pigeon_day14.png'),
  pigeon_back:    require('../../assets/avatars/lost_pigeon_returned.png'),
};

const WHO: Record<MascotId, { name: string; color: string }> = {
  captain:  { name: 'Captain Compass', color: '#4da3ff' }, // weekly challenge
  pip:      { name: 'Pip',             color: '#7ddc6b' }, // daily challenge / quests
  merchant: { name: 'Madame Merchant', color: '#ffb340' }, // events & sales
  atlas:    { name: 'Atlas',           color: '#b79cff' }, // announcements, wonders
  pigeon:   { name: 'Lost Pigeon',     color: '#8fd3ff' }, // win-back
};

// notification type -> who speaks it, in which mood
const BY_TYPE: Record<string, [MascotId, ImageSourcePropType]> = {
  weekly_start:    ['captain', A.captain_happy],
  weekly_last_day: ['captain', A.captain_urgent],
  weekly_results:  ['captain', A.captain_happy],
  weekly_win:      ['captain', A.captain_win],
  daily_challenge: ['pip', A.pip_nagging],
  permission:      ['pip', A.pip_happy],
  daily_streak:    ['pip', A.pip_proud],     // reserved: streak reminders / milestones
  daily_quests:    ['pip', A.pip_happy],     // reserved: quests reset
  event_double:    ['merchant', A.merchant_double],
  event_sale:      ['merchant', A.merchant_sale],
  announcement:    ['atlas', A.atlas_awake],
  wonder:          ['atlas', A.atlas_sleeping], // reserved
  winback_3:       ['pigeon', A.pigeon_3],
  winback_7:       ['pigeon', A.pigeon_7],
  winback_14:      ['pigeon', A.pigeon_14],
  welcome_back:    ['pigeon', A.pigeon_back],
};

/** The mascot (in the right mood) that speaks this notification type, or undefined (then the tap just navigates). */
export function mascotFor(type: unknown): Mascot | undefined {
  const hit = typeof type === 'string' ? BY_TYPE[type] : undefined;
  return hit ? { ...WHO[hit[0]], image: hit[1] } : undefined;
}
