import AsyncStorage from '@react-native-async-storage/async-storage';
import { tourKey } from '../lib/retention';
import { starterCopy } from '../lib/starterCopy';
import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { t, rtlFlip } from '../lib/i18n';
import { getSoundSettings, setSoundSettings, playQuestComplete } from '../lib/audio';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { supabase } from '../lib/supabase';
import { DEV_MODE } from '../lib/devMode';
import { adsPrivacyOptionsRequired, showAdsPrivacyOptions } from '../lib/rewardedAds';

let RevenueCatUI: any = null;
try { RevenueCatUI = require('react-native-purchases-ui').default; } catch {}

const VOLUMES = [0.25, 0.5, 0.75, 1];

export default function SettingsScreen({ navigation }: any) {
  const [sound, setSound] = useState(getSoundSettings());
  const [adPrivacy, setAdPrivacy] = useState(false); // Google requires this entry point where its consent form applies (EEA/UK)
  useEffect(() => { void adsPrivacyOptionsRequired().then(setAdPrivacy); }, []);
  const { profile, signOut } = useAuth();
  const { showAlert } = useAlert();

  function handleDeleteAccount() {
    showAlert({
      title: t('home.deleteAccount'),
      message: t('home.deleteBody'),
      buttons: [
        {
          text: t('home.deleteForever'),
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase.rpc('delete_account');
              if (error) throw error;
              await signOut();
            } catch (err: any) {
              showAlert({ title: t('common.error'), message: err.message ?? 'Failed to delete account.', buttons: [{ text: t('common.ok') }] });
            }
          },
        },
        { text: t('common.cancel'), style: 'cancel' },
      ],
    });
  }

  const updateSound = useCallback((next: { enabled: boolean; volume: number }, preview = false) => {
    setSound(next);
    setSoundSettings(next);
    if (preview && next.enabled) void playQuestComplete();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12}>
          <Ionicons name="chevron-back" size={26} color="#FFD700" style={rtlFlip()} />
        </TouchableOpacity>
        <Text style={styles.title}>{t('settings.title')}</Text>
        <View style={{ width: 26 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        <TouchableOpacity style={{paddingVertical:14}} onPress={async () => {
          if (!profile) return;
          await AsyncStorage.setItem(tourKey(profile.id),'0');
          navigation.reset({index:0,routes:[{name:'Main'}]});
        }}>
          <Text style={styles.label}>{starterCopy().tour}</Text>
        </TouchableOpacity>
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

        <Text style={styles.section}>{t('settings.account')}</Text>
        <View style={[styles.card, { paddingVertical: 4, gap: 0 }]}>
          {!!profile?.is_conquerer && (
            <TouchableOpacity style={[styles.row, styles.accountRow, styles.accountDivider]} onPress={() => (DEV_MODE ? navigation.navigate('Premium') : RevenueCatUI?.presentCustomerCenter?.())}>
              <Text style={[styles.label, { color: '#b57edc' }]}>{t('home.manageSubscription')}</Text>
              <Ionicons name="chevron-forward" size={18} color="#666" style={rtlFlip()} />
            </TouchableOpacity>
          )}
          {adPrivacy && (
            <TouchableOpacity style={[styles.row, styles.accountRow, styles.accountDivider]} onPress={() => void showAdsPrivacyOptions().catch(() => {})}>
              <Text style={styles.label}>{t('settings.adPrivacy')}</Text>
              <Ionicons name="shield-checkmark-outline" size={18} color="#666" />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.row, styles.accountRow]} onPress={handleDeleteAccount}>
            <Text style={[styles.label, { color: '#ff4d4d' }]}>{t('menu.deleteAccount')}</Text>
            <Ionicons name="trash-outline" size={18} color="#ff4d4d" />
          </TouchableOpacity>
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
  accountRow: { minHeight: 52 },
  accountDivider: { borderBottomWidth: 1, borderBottomColor: '#25254a' },
  volBtn: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 8, backgroundColor: '#25254a' },
  volBtnOn: { backgroundColor: '#FFD700' },
  volTxt: { color: '#ccc', fontSize: 12, fontWeight: '600' },
});
