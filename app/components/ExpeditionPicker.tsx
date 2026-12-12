import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { t } from '../lib/i18n';
import { useUpgradeBuy } from '../lib/useUpgradeBuy';

// Question-count picker for quiz start screens: one compact row, "QUESTIONS" + a 10 | 20 | 30 segmented control.
// 20 and 30 show dimmed until bought; tapping one offers the purchase right here.
export default function ExpeditionPicker({ disabled }: { disabled?: boolean }) {
  const { profile, effectiveMaxTurns, selectExpedition } = useAuth();
  const { offerTurns } = useUpgradeBuy();
  const max = profile?.max_quiz_turns || 10;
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
              onPress={() => (owned ? void selectExpedition(n) : offerTurns(n as 20 | 30))}
              style={[styles.cell, active && styles.cellOn, !owned && { opacity: 0.5 }]}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
            >
              <Text style={[styles.cellText, active && styles.cellTextOn]}>{owned ? n : `🔒${n}`}</Text>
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
});
