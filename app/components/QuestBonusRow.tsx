import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import GoldCoinIcon from './GoldCoinIcon';
import { XpIcon } from './XpIcon';
import { TICKET_ICON } from '../lib/questIcons';

/** Gold / XP / ticket amounts as small icon + number pairs (quest bonus on the quest row and in toasts). */
export default function QuestBonusRow({ gold = 0, xp = 0, tickets = 0, size = 12 }: { gold?: number; xp?: number; tickets?: number; size?: number }) {
  return (
    <View style={styles.row}>
      {gold > 0 && <><GoldCoinIcon size={size + 2} /><Text style={[styles.txt, { fontSize: size }]}>{gold.toLocaleString()}</Text></>}
      {xp > 0 && <><XpIcon size={size} /><Text style={[styles.txt, { fontSize: size }]}>{xp.toLocaleString()}</Text></>}
      {tickets > 0 && <><Image source={TICKET_ICON} style={{ width: size + 4, height: size + 4 }} resizeMode="contain" /><Text style={[styles.txt, { fontSize: size }]}>{tickets}</Text></>}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  txt: { color: '#fff', fontWeight: '800', marginRight: 4 },
});
