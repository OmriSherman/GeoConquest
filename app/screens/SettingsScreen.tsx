import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { t } from '../lib/i18n';
import { getSoundSettings, setSoundSettings, playQuestComplete } from '../lib/audio';

const VOLUMES = [0.25, 0.5, 0.75, 1];

export default function SettingsScreen({ navigation }: any) {
  const [sound, setSound] = useState(getSoundSettings());

  const updateSound = useCallback((next: { enabled: boolean; volume: number }, preview = false) => {
    setSound(next);
    setSoundSettings(next);
    if (preview && next.enabled) void playQuestComplete();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="chevron-back" size={26} color="#FFD700" />
        </TouchableOpacity>
        <Text style={styles.title}>{t('settings.title')}</Text>
        <View style={{ width: 26 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <Text style={styles.section}>{t('settings.sound')}</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.label}>{t('settings.soundEffects')}</Text>
            <Switch value={sound.enabled} onValueChange={(v) => updateSound({ ...sound, enabled: v })} trackColor={{ true: '#FFD700' }} />
          </View>
          <View style={[styles.row, { opacity: sound.enabled ? 1 : 0.4 }]} pointerEvents={sound.enabled ? 'auto' : 'none'}>
            <Text style={styles.label}>{t('settings.volume')}</Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {VOLUMES.map((v) => (
                <TouchableOpacity key={v} onPress={() => updateSound({ ...sound, volume: v }, true)}
                  style={[styles.volBtn, sound.volume === v && styles.volBtnOn]}>
                  <Text style={[styles.volTxt, sound.volume === v && { color: '#0a0a1a' }]}>{Math.round(v * 100)}%</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0a0a1a' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },
  section: { color: '#FFD700', fontSize: 13, fontWeight: '700', textTransform: 'uppercase', marginTop: 8 },
  card: { backgroundColor: '#14142b', borderRadius: 14, padding: 14, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  label: { color: '#fff', fontSize: 15, flexShrink: 1 },
  volBtn: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 8, backgroundColor: '#25254a' },
  volBtnOn: { backgroundColor: '#FFD700' },
  volTxt: { color: '#ccc', fontSize: 12, fontWeight: '600' },
});
