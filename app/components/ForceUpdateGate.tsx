import React, { useEffect, useState } from 'react';
import { Linking, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { STORE_URL, STORE_NAME } from '../lib/storeLinks';
import { t } from '../lib/i18n';

function semverGte(a: string, b: string) {
  const parse = (v: string) => v.split('.').map(Number);
  const [a1, a2, a3] = parse(a);
  const [b1, b2, b3] = parse(b);
  if (a1 !== b1) return a1 > b1;
  if (a2 !== b2) return a2 > b2;
  return a3 >= b3;
}

const NAG_KEY = '@update_nag_at';
const NAG_EVERY_MS = 24 * 3600 * 1000;

// app_config.min_version: older builds are blocked (hard gate).
// app_config.latest_version: older builds get a dismissible "update available" popup, at most once a day.
export default function ForceUpdateGate({ children }: { children: React.ReactNode }) {
  const [blocked, setBlocked] = useState(false);
  const [nag, setNag] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('app_config').select('key, value').in('key', ['min_version', 'latest_version']);
      const cfg = Object.fromEntries((data ?? []).map((r: { key: string; value: string }) => [r.key, r.value]));
      const current = Constants.expoConfig?.version ?? '0.0.0';
      if (cfg.min_version && !semverGte(current, cfg.min_version)) { setBlocked(true); return; }
      if (cfg.latest_version && !semverGte(current, cfg.latest_version)) {
        const last = Number(await AsyncStorage.getItem(NAG_KEY)) || 0;
        if (Date.now() - last >= NAG_EVERY_MS) setNag(true);
      }
    })().catch(() => {});
  }, []);

  function closeNag(update: boolean) {
    setNag(false);
    void AsyncStorage.setItem(NAG_KEY, String(Date.now()));
    if (update) void Linking.openURL(STORE_URL);
  }

  return (
    <>
      {children}
      <Modal visible={blocked} transparent animationType="fade">
        <View style={styles.overlay}>
          <View style={styles.box}>
            <Text style={styles.title}>{t('forceUpdate.title')}</Text>
            <Text style={styles.body}>
              {t('forceUpdate.body')}
            </Text>
            <TouchableOpacity style={styles.btn} onPress={() => Linking.openURL(STORE_URL)}>
              <Text style={styles.btnText}>{t('forceUpdate.button', { store: STORE_NAME })}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal visible={nag && !blocked} transparent animationType="fade" onRequestClose={() => closeNag(false)}>
        <View style={styles.overlay}>
          <View style={styles.box}>
            <Text style={styles.title}>{t('updateAvailable.title')}</Text>
            <Text style={styles.body}>{t('updateAvailable.body')}</Text>
            <TouchableOpacity style={styles.btn} onPress={() => closeNag(true)}>
              <Text style={styles.btnText}>{t('forceUpdate.button', { store: STORE_NAME })}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => closeNag(false)} hitSlop={10} style={{ paddingVertical: 10 }}>
              <Text style={styles.later}>{t('updateAvailable.later')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  box: {
    backgroundColor: '#0e0e1f',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2a2a4e',
    paddingHorizontal: 28,
    paddingTop: 28,
    paddingBottom: 20,
    alignItems: 'center',
    width: '100%',
    gap: 6,
  },
  title: { color: '#fff', fontSize: 20, fontWeight: 'bold', textAlign: 'center' },
  body: { color: '#888', fontSize: 13, textAlign: 'center', lineHeight: 19, marginBottom: 10 },
  btn: { backgroundColor: '#FFD700', borderRadius: 14, paddingVertical: 14, alignItems: 'center', width: '100%' },
  btnText: { color: '#0a0a1a', fontWeight: 'bold', fontSize: 16 },
  later: { color: '#888', fontSize: 14, fontWeight: '600' },
});
