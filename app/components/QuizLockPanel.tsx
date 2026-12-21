import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useWondersUnlock } from './WondersView';
import { getLevelInfo } from '../lib/xpSystem';
import { cfg } from '../lib/gameConfig';
import { DEV_MODE } from '../lib/devMode';
import { t } from '../lib/i18n';
import { CARD_PALETTES } from '../lib/cardStates';
import { useUpgradeBuy } from '../lib/useUpgradeBuy';

export type LockedQuiz = 'CapitalsQuiz' | 'BordersQuiz' | 'BorderDrawQuiz' | 'TrailQuiz' | 'CompassQuiz' | 'Gauntlet' | 'PigmentHunt';

// ponytail: module flag for the dev "preview locks" toggle on the quiz menu; dev-only, so no context needed
import {useExperiencePreview} from '../lib/experiencePreview';
let devPreviewLocks = false;
export const setDevPreviewLocks = (v: boolean) => { devPreviewLocks = v; };

/** quest: achievement id that unlocks the quiz (button jumps to it in Passport → Quests) */
export type QuizLock = { locked: boolean; badge: string; title: string; body: string; shop: boolean; premium?: boolean; quest?: string; buy?: { itemId: string; cfgKey: string; name: string; desc: string; icon: any } };

/** One source of truth for quiz gates: the menu badge and the start-screen lock panel both read it. */
export function useQuizLock(quiz: LockedQuiz): QuizLock {
  const { unlockedItems, profile } = useAuth();
  const wonders = useWondersUnlock();
  const demo = useExperiencePreview();
  const level = demo?.level ?? getLevelInfo(profile?.xp ?? 0).level;
  const owns = (id: string) => (demo ? false : DEV_MODE ? !devPreviewLocks : unlockedItems.has(id));
  const byLevel = (key: string, fallback: number | undefined, name: string): QuizLock => {
    const need = cfg(key, fallback);
    return {
      locked: DEV_MODE && !demo ? devPreviewLocks : level < need,
      badge: `Lvl ${need}`,
      title: t('quizMenu.quizLocked'),
      body: t('quizMenu.reachLevelBody', { level: need, quiz: name, current: level }),
      shop: false,
    };
  };
  const byQuest = (item: string, quest: string): QuizLock => ({
    locked: !owns(item),
    badge: 'Quest',
    title: t('quizMenu.quizLocked'),
    body: t('quizMenu.unlockByQuest', { quest: t(`questData.${quest}.title`) }),
    shop: false,
    quest,
  });
  switch (quiz) {
    // Quest-only unlocks: claiming the quest grants the item on the server (migration 20261214000000)
    case 'CapitalsQuiz': return byQuest('upgrade_capitals', 'flag_mastery_30s');
    case 'BordersQuiz': return byQuest('upgrade_borders', 'ground_invasion');
    case 'BorderDrawQuiz': return { locked: !owns('upgrade_border_draw'), badge: cfg('shop.upgrade.border_draw', 50000).toLocaleString(), title: t('quizMenu.quizLocked'), body: t('quizMenu.drawLockedBody'), shop: true, buy: { itemId: 'upgrade_border_draw', cfgKey: 'shop.upgrade.border_draw', name: t('quiz.draw'), desc: t('shop.borderDrawBuyBody'), icon: require('../../assets/avatars/map_maker.png') } };
    case 'TrailQuiz': return byLevel('level.trail', 40, t('quiz.trail'));
    case 'CompassQuiz': return byLevel('level.compass', undefined, t('compass.title'));
    case 'Gauntlet': return byLevel('level.gauntlet', 90, t('quiz.gauntlet'));
    case 'PigmentHunt': return {
      locked: demo ? true : DEV_MODE ? devPreviewLocks : !wonders.unlocked,
      badge: t('wonders.title'),
      title: t('quizMenu.quizLocked'),
      body: t('wonders.huntLockedBody', { level: wonders.levelReq, countries: wonders.countriesReq }),
      shop: false,
    };
  }
}

/** Replaces a start screen's "Let's Go" button while the quiz is locked. */
export default function QuizLockPanel({ lock }: { lock: QuizLock }) {
  const navigation = useNavigation<any>();
  const { offerItem, price, busy } = useUpgradeBuy();
  // Colour by what unlocks it, same palettes as the Shop cards: Conqueror purple, quest teal, level blue, gold purchase gold
  const pal = CARD_PALETTES[lock.premium ? 'premium' : lock.quest ? 'unique' : lock.buy ? 'normal' : 'leveled'];
  const accent = lock.premium ? '#8b5cf6' : pal.badgeBorder; // tinted fill (~18%) so the box stands out on dark start screens
  return (
    <View style={[styles.panel, { backgroundColor: accent + '2E', borderColor: accent }]}>
      <View style={styles.head}>
        <Image source={require('../../assets/avatars/lock.png')} style={styles.icon} resizeMode="contain" />
        <Text style={[styles.title, { color: lock.premium ? '#c4b5fd' : pal.badgeColor }]}>{lock.title}</Text>
      </View>
      {!!lock.body && <Text style={styles.body}>{lock.body}</Text>}
      {lock.premium && (
        <TouchableOpacity style={[styles.btn, styles.btnPremium]} onPress={() => navigation.getParent()?.navigate('Premium')}>
          <Text style={[styles.btnText, { color: '#fff' }]}>{t('remix.goConqueror')}</Text>
        </TouchableOpacity>
      )}
      {!!lock.quest && (
        <TouchableOpacity style={[styles.btn, { backgroundColor: pal.badgeColor }]} onPress={() => navigation.getParent()?.navigate('Passport', { tab: 'quests', highlightId: lock.quest })}>
          <Text style={styles.btnText}>{t('quizMenu.goToQuest')}</Text>
        </TouchableOpacity>
      )}
      {lock.buy && (
        <TouchableOpacity disabled={busy} style={[styles.btn, styles.btnBuy, busy && { opacity: 0.5 }]} onPress={() => offerItem(lock.buy!.itemId, lock.buy!.cfgKey, lock.buy!.name, lock.buy!.desc, lock.buy!.icon)}>
          <Image source={require('../../assets/avatars/gold_coin.png')} style={styles.icon} resizeMode="contain" />
          <Text style={styles.btnText}>{price(lock.buy.cfgKey).toLocaleString()}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// Compact: sits in place of the start button, so it should be about that size, not a full card.
const styles = StyleSheet.create({
  panel: { alignSelf: 'center', maxWidth: 300, alignItems: 'center', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  icon: { width: 16, height: 16 },
  title: { fontSize: 14, fontWeight: '800' },
  body: { color: '#ccc', fontSize: 12, lineHeight: 17, textAlign: 'center', marginTop: 4 },
  btn: { marginTop: 8, backgroundColor: '#FFD700', paddingHorizontal: 18, paddingVertical: 7, borderRadius: 10 },
  btnBuy: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  btnPremium: { backgroundColor: '#7c3aed' },
  btnText: { color: '#1a1a2e', fontWeight: '800', fontSize: 13 },
});
