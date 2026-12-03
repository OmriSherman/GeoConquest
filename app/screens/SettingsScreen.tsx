import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { t } from '../lib/i18n';
import { getSoundSettings, setSoundSettings, playQuestComplete } from '../lib/audio';
import {
  PUSH_CATEGORIES, PushCategory, TEST_SAMPLES, registerPushTokenDetailed, enablePushFromSettings, getPushPermission, getPushPrefs, previewMascotCard, sendTestNotifications, setPushPrefs,
} from '../lib/notifications';

const VOLUMES = [0.25, 0.5, 0.75, 1];

export default function SettingsScreen({ navigation }: any) {
  const [testMsg, setTestMsg] = useState('');
  const [sound, setSound] = useState(getSoundSettings());
  const [perm, setPerm] = useState<'granted' | 'denied' | 'undetermined'>('undetermined');
  const [prefs, setPrefs] = useState<Record<PushCategory, boolean>>({ weekly: true, events: true, daily: true, announcements: true });

  useEffect(() => {
    getPushPermission().then(setPerm).catch(() => {});
    getPushPrefs().then(setPrefs).catch(() => {});
  }, []);

  const updateSound = useCallback((next: { enabled: boolean; volume: number }, preview = false) => {
    setSound(next);
    setSoundSettings(next);
    if (preview && next.enabled) void playQuestComplete();
  }, []);

  const togglePref = (c: PushCategory) => {
    const next = { ...prefs, [c]: !prefs[c] };
    setPrefs(next);
    setPushPrefs(next).catch(() => {}); // ponytail: silent if the migration isn't run yet
  };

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

        <Text style={styles.section}>{t('settings.notifications')}</Text>
        <View style={styles.card}>
          {perm !== 'granted' && (
            <TouchableOpacity style={styles.enable} onPress={() => enablePushFromSettings().then(setPerm).catch(() => {})}>
              <Text style={styles.enableTxt}>{perm === 'denied' ? t('settings.openSystemSettings') : t('notifications.enable')}</Text>
            </TouchableOpacity>
          )}
          {PUSH_CATEGORIES.map((c) => (
            <View key={c} style={[styles.row, perm !== 'granted' && { opacity: 0.4 }]} pointerEvents={perm === 'granted' ? 'auto' : 'none'}>
              <Text style={styles.label}>{t(`settings.cat_${c}`)}</Text>
              <Switch value={prefs[c]} onValueChange={() => togglePref(c)} trackColor={{ true: '#FFD700' }} />
            </View>
          ))}
          <Text style={styles.hint}>{t('settings.quietHours')}</Text>
        </View>
        {__DEV__ && (
          <>
            <Text style={styles.section}>Dev: notification tests</Text>
            <View style={styles.card}>
              <TouchableOpacity style={styles.enable} onPress={() => sendTestNotifications().then((n) => setTestMsg(n ? n + ' scheduled: background the app now (first in 10s), then tap them.' : 'Native module missing: rebuild the dev client.'))}>
                <Text style={styles.enableTxt}>Send all {TEST_SAMPLES.length} test notifications</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.enable} onPress={() => { setTestMsg('registering...'); registerPushTokenDetailed().then((r) => setTestMsg('Push token: ' + r)); }}>
                <Text style={styles.enableTxt}>Register push token now</Text>
              </TouchableOpacity>
              {!!testMsg && <Text style={styles.hint}>{testMsg}</Text>}
              <Text style={styles.hint}>Preview a mascot card:</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {['permission', ...TEST_SAMPLES.map((x) => x.type)].map((k) => (
                  <TouchableOpacity key={k} style={styles.volBtn} onPress={() => previewMascotCard(k)}>
                    <Text style={styles.volTxt}>{k}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </>
        )}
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
  hint: { color: '#888', fontSize: 12 },
  volBtn: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 8, backgroundColor: '#25254a' },
  volBtnOn: { backgroundColor: '#FFD700' },
  volTxt: { color: '#ccc', fontSize: 12, fontWeight: '600' },
  enable: { backgroundColor: '#FFD700', borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  enableTxt: { color: '#0a0a1a', fontWeight: '700' },
});
