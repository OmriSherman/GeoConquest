import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { t } from '../lib/i18n';

// Question-count picker for quiz start screens: one compact row, "QUESTIONS" + a 10 | 20 | 30 segmented control.
// Only shows once an Expedition upgrade is owned, and only offers the sizes owned.
export default function ExpeditionPicker({ disabled }: { disabled?: boolean }) {
  const { profile, effectiveMaxTurns, selectExpedition } = useAuth();
  const max = profile?.max_quiz_turns || 10;
  if (max < 20) return null;
  const options = ([10, 20, 30] as const).filter(n => n <= max);
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{t('quizCommon.questionsPerRun').toUpperCase()}</Text>
      <View style={styles.segment}>
        {options.map(n => {
          const active = n === effectiveMaxTurns;
          return (
            <TouchableOpacity
              key={n}
              disabled={disabled}
              onPress={() => void selectExpedition(n)}
              style={[styles.cell, active && styles.cellOn]}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
            >
              <Text style={[styles.cellText, active && styles.cellTextOn]}>{n}</Text>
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
