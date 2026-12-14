import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { t } from '../lib/i18n';
import { useAlert } from '../context/AlertContext';
import { maxQuizTurns, quizTurnsLevel } from '../lib/xpSystem';

// Question-count picker for quiz start screens: one compact row, "QUESTIONS" + a 10 | 20 | 30 segmented control.
// 20 and 30 unlock by level (free); until then they show dimmed with the level, and a tap says which level.
export default function ExpeditionPicker({ disabled }: { disabled?: boolean }) {
  const { profile, effectiveMaxTurns, selectExpedition } = useAuth();
  const { showLevelAlert } = useAlert();
  const max = maxQuizTurns(profile?.xp ?? 0, profile?.max_quiz_turns);
  const lockedTap = (n: 20 | 30) => showLevelAlert({
    requiredLevel: quizTurnsLevel(n),
    itemName: t(n === 20 ? 'shop.level2Expedition' : 'shop.level3Expedition'),
    itemNode: <Image source={n === 20 ? require('../../assets/avatars/expedition2.png') : require('../../assets/avatars/expedition3.png')} style={{ width: 40, height: 40 }} resizeMode="contain" />,
  });
  const options = [10, 20, 30] as const;
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{t('quizCommon.questionsPerRun').toUpperCase()}</Text>
      <View style={styles.segment}>
        {options.map(n => {
          const active = n === effectiveMaxTurns;
          const owned = n <= max;
          return (
            <TouchableOpacity
              key={n}
              disabled={disabled}
              onPress={() => (owned ? void selectExpedition(n) : lockedTap(n as 20 | 30))}
              style={[styles.cell, active && styles.cellOn, !owned && { opacity: 0.5 }]}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
            >
              <Text style={[styles.cellText, active && styles.cellTextOn]}>{owned ? n : `🔒${n}`}</Text>
              {!owned && <Text style={styles.cellLevel}>{t('leaderboard.levelShort', { n: quizTurnsLevel(n as 20 | 30) })}</Text>}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 14 },
  label: { color: '#888', fontSize: 11, fontWeight: '800', letterSpacing: 2 },
  segment: { flexDirection: 'row', padding: 3, borderRadius: 12, backgroundColor: '#12182e', borderWidth: 1, borderColor: '#2a3558' },
  cell: { minWidth: 46, alignItems: 'center', paddingVertical: 6, borderRadius: 9 },
  cellOn: { backgroundColor: '#4d96ff' },
  cellText: { fontSize: 14, fontWeight: '800', color: '#7f9cd6' },
  cellTextOn: { color: '#0a0a1a' },
  cellLevel: { fontSize: 9, fontWeight: '700', color: '#7f9cd6', marginTop: 1 },
});
