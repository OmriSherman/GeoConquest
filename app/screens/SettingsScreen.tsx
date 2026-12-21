import AsyncStorage from '@react-native-async-storage/async-storage';
import { tourKey } from '../lib/retention';
import { starterCopy } from '../lib/starterCopy';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { t } from '../lib/i18n';
import { getSoundSettings, setSoundSettings, playQuestComplete } from '../lib/audio';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { supabase } from '../lib/supabase';
import { DEV_MODE } from '../lib/devMode';
import { adsPrivacyOptionsRequired, showAdsPrivacyOptions } from '../lib/rewardedAds';
import { redeemWebReward } from '../lib/webReward';
import { openStoreListing } from '../lib/storeReview';

let RevenueCatUI: any = null;
try { RevenueCatUI = require('react-native-purchases-ui').default; } catch {}

const VOLUMES = [0.25, 0.5, 0.75, 1];

export default function SettingsScreen({ navigation }: any) {
  const [sound, setSound] = useState(getSoundSettings());
  const [adPrivacy, setAdPrivacy] = useState(false); // Google requires this entry point where its consent form applies (EEA/UK)
  useEffect(() => { void adsPrivacyOptionsRequired().then(setAdPrivacy); }, []);
  const { profile, signOut, refreshProfile } = useAuth();
  const { showAlert } = useAlert();
  const [rewardCode, setRewardCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);

  async function handleRedeem() {
    if (!rewardCode.trim() || redeeming) return;
    setRedeeming(true);
    const res = await redeemWebReward(rewardCode);
    setRedeeming(false);
    if (res.ok) { setRewardCode(''); void refreshProfile(); }
    showAlert({ title: res.title, message: res.message, buttons: [{ text: t('common.ok') }] });
  }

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
          <Ionicons name="close" size={26} color="#FFD700" />
        </TouchableOpacity>
        <Text style={styles.title}>{t('settings.title')}</Text>
        <View style={{ width: 26 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
        {__DEV__ && <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('ExperienceLab')}>
          <Text style={{color:'#2ae8c8',padding:16,fontWeight:'800'}}>DEV · Replay first-time experience</Text>
        </TouchableOpacity>}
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

        <Text style={styles.section}>{t('reward.title')}</Text>
        <View style={styles.card}>
          <Text style={[styles.label, { color: '#aaa', fontSize: 13 }]}>{t('reward.hint')}</Text>
          <View style={styles.row}>
            <TextInput
              style={styles.codeInput}
              value={rewardCode}
              onChangeText={setRewardCode}
              placeholder="WEB-XXXX"
              placeholderTextColor="#555"
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={12}
              onSubmitEditing={handleRedeem}
              accessibilityLabel={t('reward.title')}
            />
            <TouchableOpacity style={[styles.redeemBtn, (!rewardCode.trim() || redeeming) && { opacity: 0.5 }]} onPress={handleRedeem} disabled={!rewardCode.trim() || redeeming}>
              {redeeming ? <ActivityIndicator color="#0a0a1a" /> : <Text style={styles.redeemTxt}>{t('reward.redeem')}</Text>}
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.section}>{t('settings.account')}</Text>
        <View style={[styles.card, { paddingVertical: 4, gap: 0 }]}>
          {!!profile?.is_conquerer && (
            <TouchableOpacity style={[styles.row, styles.accountRow, styles.accountDivider]} onPress={() => (DEV_MODE ? navigation.navigate('Premium') : RevenueCatUI?.presentCustomerCenter?.())}>
              <Text style={[styles.label, { color: '#b57edc' }]}>{t('home.manageSubscription')}</Text>
            </TouchableOpacity>
          )}
          {adPrivacy && (
            <TouchableOpacity style={[styles.row, styles.accountRow, styles.accountDivider]} onPress={() => void showAdsPrivacyOptions().catch(() => {})}>
              <Text style={styles.label}>{t('settings.adPrivacy')}</Text>
              <Ionicons name="shield-checkmark-outline" size={18} color="#666" />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={[styles.row, styles.accountRow, styles.accountDivider]} onPress={openStoreListing}>
            <Text style={styles.label}>{t('settings.rateApp')}</Text>
            <Ionicons name="star-outline" size={18} color="#FFD700" />
          </TouchableOpacity>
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
  codeInput: { flex: 1, backgroundColor: '#25254a', color: '#fff', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, letterSpacing: 1 },
  redeemBtn: { backgroundColor: '#FFD700', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 11, minWidth: 90, alignItems: 'center' },
  redeemTxt: { color: '#0a0a1a', fontWeight: '700', fontSize: 15 },
});
