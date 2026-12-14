import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { fetchCountries } from '../lib/countryData';
import { fetchMyStamps } from '../lib/stamps';
import { Country } from '../types';
import { t, useLocale } from '../lib/i18n';
import StampArt from './StampArt';

const REGIONS = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];

/** Passport > Stamps: one page per continent, a grid of slots (stamp = collected, faint ring = missing). */
export default function StampsView() {
  useLocale();
  const [countries, setCountries] = useState<Country[]>([]);
  const [owned, setOwned] = useState<Set<string>>(new Set());
  const [region, setRegion] = useState(REGIONS[0]);

  useFocusEffect(useCallback(() => {
    fetchCountries().then(setCountries).catch(() => {});
    fetchMyStamps().then(setOwned);
  }, []));

  const page = useMemo(
    () => countries.filter((c) => c.region === region).sort((a, b) => a.name.localeCompare(b.name)),
    [countries, region],
  );
  const regionOwned = page.filter((c) => owned.has(c.cca2)).length;

  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.counter}>
        {t('passport.stampCounter', { n: owned.size, total: countries.length, region: t('passport.region.' + region), a: regionOwned, b: page.length })}
      </Text>
      <View style={styles.chips}>
        {REGIONS.map((r) => (
          <TouchableOpacity key={r} style={[styles.chip, region === r && styles.chipActive]} onPress={() => setRegion(r)}>
            <Text style={[styles.chipText, region === r && styles.chipTextActive]} numberOfLines={1} adjustsFontSizeToFit>{t('passport.region.' + r)}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
        {page.map((c) => (
          <View key={c.cca2} style={styles.slot}>
            {owned.has(c.cca2) ? (
              <StampArt flagUrl={c.flagUrl} cca2={c.cca2} code={c.cca3} size={92} />
            ) : (
              <View style={styles.empty} />
            )}
            <Text style={[styles.name, !owned.has(c.cca2) && { opacity: 0.35 }]} numberOfLines={1}>{c.name}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  counter: { color: '#ddd', fontSize: 14, fontWeight: '600', textAlign: 'center', paddingHorizontal: 12, paddingVertical: 8 },
  chips: { flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingBottom: 6 },
  chip: { flex: 1, paddingVertical: 6, borderRadius: 8, backgroundColor: '#1a1a2e', alignItems: 'center', borderWidth: 1, borderColor: '#2a2a4e' },
  chipActive: { borderColor: '#b3261e', backgroundColor: '#2a1212' },
  chipText: { color: '#888', fontSize: 11, fontWeight: '600' },
  chipTextActive: { color: '#ff8a80' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: 8, paddingBottom: 30 },
  slot: { width: '33.33%', alignItems: 'center', paddingVertical: 8, gap: 4 },
  empty: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: '#b3261e', opacity: 0.18, margin: 6, borderStyle: 'dashed' },
  name: { color: '#bbb', fontSize: 11, maxWidth: '90%' },
});
