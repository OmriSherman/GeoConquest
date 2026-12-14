import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { DcStatus, fetchDcStatus } from '../lib/dailyChallenge';
import { t, useLocale, rtlFlip } from '../lib/i18n';

/** Home-screen entry to the Daily Challenge. Shown (glowing) only while today's challenge is open. */
export default function DailyChallengeCard() {
  useLocale();
  const navigation = useNavigation<any>();
  const [status, setStatus] = useState<DcStatus | null>(null);
  const pulse = useRef(new Animated.Value(0)).current;

  useFocusEffect(useCallback(() => {
    let alive = true;
    fetchDcStatus().then((s) => { if (alive) setStatus(s); }).catch(() => {});
    return () => { alive = false; };
  }, []));

  const locked = !!status?.locked && !status?.done;
  const open = !status?.done && !locked;
  useEffect(() => {
    if (!open) { pulse.setValue(0); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0, duration: 900, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [open, pulse]);

  const glow = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.9] });
  const starScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] });
  const starTilt = pulse.interpolate({ inputRange: [0, 1], outputRange: ['-8deg', '8deg'] });

  // Only shown while a challenge is playable: hidden when locked (not Conqueror), done today, or still loading
  if (!status || !open) return null;

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={() => navigation.navigate('DailyChallenge')} style={styles.wrap}>
      <View style={[styles.card, open && styles.cardOpen, locked && styles.cardLocked]}>
        {open && <Animated.View pointerEvents="none" style={[styles.ring, { opacity: glow }]} />}
        <View style={styles.iconBox}>
          <Animated.Image source={require('../../assets/avatars/star2.png')} style={[styles.icon, open && { transform: [{ scale: starScale }, { rotate: starTilt }] }]} resizeMode="contain" />
        </View>
        <Text style={styles.title} numberOfLines={2}>{open ? t('dailyChallenge.available') : locked ? t('dailyChallenge.lockedCard') : t('dailyChallenge.title') + ' · ' + t('dailyChallenge.doneToday')}</Text>
        <Ionicons name="chevron-forward" size={22} color={open ? '#FFD700' : '#5b6088'} style={rtlFlip()} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 12 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#1a1a2e', borderRadius: 16, borderWidth: 1, borderColor: '#2a2a4e', padding: 12 },
  cardOpen: { borderColor: '#FFD700' },
  cardLocked: { borderColor: '#a78bfa' },
  ring: { position: 'absolute', left: -1, right: -1, top: -1, bottom: -1, borderRadius: 16, borderWidth: 2, borderColor: '#FFD700', shadowColor: '#FFD700', shadowOpacity: 1, shadowRadius: 10, elevation: 8 },
  iconBox: { width: 54, height: 54, borderRadius: 14, backgroundColor: '#0a0a2a', alignItems: 'center', justifyContent: 'center' },
  icon: { width: 38, height: 38 },
  title: { flex: 1, color: '#fff', fontSize: 16, fontWeight: 'bold', textAlign: 'left' },
});
