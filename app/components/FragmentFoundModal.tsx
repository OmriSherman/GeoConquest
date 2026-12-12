import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { t } from '../lib/i18n';

export type Frag = 'level' | 'gold' | 'tickets' | 'hidden' | 'quest';
export const FRAG_ICONS: Record<Frag, any> = {
  level: require('../../assets/avatars/scroll_frag_level.png'),
  gold: require('../../assets/avatars/scroll_frag_gold.png'),
  tickets: require('../../assets/avatars/scroll_frag_tickets.png'),
  hidden: require('../../assets/avatars/scroll_frag_hidden.png'),
  quest: require('../../assets/avatars/scroll_frag_quest.png'),
};

/** Dark Scroll themed pop-up for finding / claiming a fragment (replaces the regular yellow alert). */
export default function FragmentFoundModal({ frag, count, already, onClose }: { frag: Frag | null; count?: number; already?: boolean; onClose: () => void }) {
  const fade = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!frag) return;
    fade.setValue(0);
    Animated.timing(fade, { toValue: 1, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 1100, useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0, duration: 1100, useNativeDriver: true }),
    ]));
    loop.start();
    if (!already) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 220);
    }
    return () => loop.stop();
  }, [frag, already, fade, glow]);

  if (!frag) return null;
  return (
    <Modal transparent animationType="none" visible onRequestClose={onClose} statusBarTranslucent>
      <View style={s.backdrop}>
        <Animated.View style={[s.card, { opacity: fade, transform: [{ scale: fade.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) }] }]}>
          <Animated.View style={[s.halo, { opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.7] }) }]} />
          <Image source={FRAG_ICONS[frag]} style={[s.icon, already && { opacity: 0.4 }]} resizeMode="contain" />
          <Text style={s.title}>{already ? t('scroll.foundAlreadyTitle') : t(`scroll.${frag}.title`)}</Text>
          <Text style={s.body}>{already ? t('scroll.foundAlready') : t('scroll.foundOmen')}</Text>
          {!already && count != null && <Text style={s.count}>{t('scroll.progress', { n: count })}</Text>}
          <TouchableOpacity style={s.btn} onPress={onClose} activeOpacity={0.85}>
            <Text style={s.btnText}>{already ? t('scroll.foundLeave') : t('scroll.foundTake')}</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(8,0,4,0.88)', alignItems: 'center', justifyContent: 'center', padding: 28 },
  card: { width: '100%', maxWidth: 340, backgroundColor: '#1d0008', borderColor: '#b30000', borderWidth: 2, borderRadius: 18, padding: 22, alignItems: 'center', shadowColor: '#ff0000', shadowOpacity: 0.8, shadowRadius: 24, elevation: 14, overflow: 'hidden' },
  halo: { position: 'absolute', top: -40, width: 220, height: 220, borderRadius: 110, backgroundColor: '#7a0000' },
  icon: { width: 84, height: 84, marginTop: 6 },
  title: { color: '#ff3b3b', fontSize: 20, fontWeight: '900', letterSpacing: 1, marginTop: 12, textAlign: 'center' },
  body: { color: '#d8b0b0', fontSize: 14, fontStyle: 'italic', textAlign: 'center', marginTop: 10, lineHeight: 20 },
  count: { color: '#fff', fontSize: 13, fontWeight: '700', marginTop: 12 },
  btn: { marginTop: 18, backgroundColor: '#b30000', borderColor: '#ff3b3b', borderWidth: 1, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 34 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '900', letterSpacing: 0.5 },
});
