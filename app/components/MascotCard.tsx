import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { mascotFor } from '../lib/mascots';
import { MascotCardData, openNotificationTarget, subscribeMascotCard } from '../lib/notifications';
import { t } from '../lib/i18n';

/** Speech-bubble card: the mascot "says" the notification. Mounted once, shows when a notification arrives / is tapped. */
export default function MascotCard() {
  const [card, setCard] = useState<MascotCardData | null>(null);
  const pop = useRef(new Animated.Value(0)).current;

  useEffect(() => subscribeMascotCard(setCard), []);
  useEffect(() => {
    if (!card) return;
    pop.setValue(0);
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }).start();
  }, [card, pop]);

  const mascot = mascotFor(card?.type);
  if (!card || !mascot) return null;
  const close = () => setCard(null);

  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <View style={styles.backdrop}>
        <Animated.View style={[styles.wrap, { transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }], opacity: pop }]}>
          <View style={[styles.bubble, { borderColor: mascot.color }]}>
            <Text style={[styles.name, { color: mascot.color }]}>{mascot.name}</Text>
            {!!card.title && <Text style={styles.title}>{card.title}</Text>}
            <Text style={styles.body}>{card.body}</Text>
            <View style={[styles.tail, { borderColor: mascot.color }]} />
          </View>
          <Image source={mascot.image} style={styles.avatar} resizeMode="contain" />
          <View style={styles.buttons}>
            <TouchableOpacity style={styles.later} onPress={close}>
              <Text style={styles.laterTxt}>{card.laterLabel ?? t('notifications.later')}</Text>
            </TouchableOpacity>
            {(!!card.screen || !!card.onGo) && (
              <TouchableOpacity style={[styles.go, { backgroundColor: mascot.color }]} onPress={() => { close(); setTimeout(() => { if (card.onGo) card.onGo(); else openNotificationTarget(card); }, 300); }}>
                <Text style={styles.goTxt}>{card.goLabel ?? t('notifications.go')}</Text>
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  wrap: { width: '100%', maxWidth: 360, alignItems: 'center' },
  bubble: { width: '100%', backgroundColor: '#14142b', borderWidth: 2, borderRadius: 20, padding: 18, gap: 6 },
  name: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.5 },
  title: { color: '#fff', fontSize: 18, fontWeight: '700' },
  body: { color: '#ddd', fontSize: 15, lineHeight: 21 },
  // tail: a rotated square hanging off the bubble's bottom edge, pointing at the mascot
  tail: { position: 'absolute', bottom: -9, alignSelf: 'center', width: 16, height: 16, backgroundColor: '#14142b', borderRightWidth: 2, borderBottomWidth: 2, transform: [{ rotate: '45deg' }] },
  avatar: { width: 150, height: 150, marginTop: 8 },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 6 },
  later: { paddingVertical: 12, paddingHorizontal: 22, borderRadius: 12, backgroundColor: '#25254a' },
  laterTxt: { color: '#ccc', fontWeight: '600' },
  go: { paddingVertical: 12, paddingHorizontal: 28, borderRadius: 12 },
  goTxt: { color: '#0a0a1a', fontWeight: '800' },
});
