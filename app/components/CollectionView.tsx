import React, { useMemo, useState } from 'react';
import { Dimensions, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { t, useLocale } from '../lib/i18n';
import { playEquip } from '../lib/audio';
import { getDisplayFlagEmoji } from '../lib/flagDisplay';
import { CUSTOM_AVATARS, CustomAvatarOption, FLAG_OPTIONS } from '../lib/avatarData';
import AvatarDisplay from './AvatarDisplay';
import StampsView from './StampsView';

// Passport > Collection: every avatar and every shop flag. Owned ones can be equipped; the rest show as dark silhouettes.
// Backgrounds are equipped from the Wonders tab.

const TOP = ['Explorer Collection'];
const BOTTOM = ['Daily Chest', 'Mythic Chest', 'Internet Legends'];

type Item = { id: string; label: string; owned: boolean; kind: 'avatar' | 'flag' };

export default function CollectionView() {
  useLocale();
  const { profile, unlockedItems, setUsername } = useAuth();
  const { showAlert } = useAlert();
  const [mode, setMode] = useState<'avatars' | 'flags' | 'stamps'>('avatars');
  const [open, setOpen] = useState<Item | null>(null);

  const ownsAvatar = (a: CustomAvatarOption) => (!a.isPremium && !a.questOnly) || unlockedItems.has(a.key);

  // Order: Explorer, standard (no collection), the other collections A-Z, then chests + Internet Legends.
  const avatarSections = useMemo(() => {
    const m = new Map<string, CustomAvatarOption[]>();
    for (const a of CUSTOM_AVATARS) m.set(a.culture, [...(m.get(a.culture) ?? []), a]);
    const mid = [...m.keys()].filter((k) => k && !TOP.includes(k) && !BOTTOM.includes(k)).sort();
    return [...TOP, '', ...mid, ...BOTTOM].filter((k) => m.has(k)).map((k) => ({ key: k, title: k || t('collection.standard'), list: m.get(k)! }));
  }, []);

  // Country flags are sold in the Shop as premium; symbols / fun flags follow each flag's own isPremium.
  const flagSections = useMemo(() => {
    const seen = new Set<string>();
    const shop = FLAG_OPTIONS.filter((f) => !f.questOnly && !seen.has(f.emoji) && !!seen.add(f.emoji)); // FLAG_OPTIONS repeats a few flags (Timor-Leste)
    return [
      { key: 'symbols', title: t('collection.symbols'), list: shop.filter((f) => f.category !== 'country') },
      { key: 'countries', title: t('collection.countries'), list: shop.filter((f) => f.category === 'country') },
    ];
  }, []);
  const ownsFlag = (f: { emoji: string; category: string; isPremium: boolean }) =>
    (f.category !== 'country' && !f.isPremium) || unlockedItems.has(f.emoji) || profile?.avatar_flag === f.emoji;

  const counts = (list: Item[]) => `${list.filter((i) => i.owned).length}/${list.length}`;
  const avatarItems = (list: CustomAvatarOption[]): Item[] => list.map((a) => ({ id: a.key, label: a.label, owned: ownsAvatar(a), kind: 'avatar' }));
  const flagItems = (list: typeof FLAG_OPTIONS): Item[] => list.map((f) => ({ id: f.emoji, label: f.label, owned: ownsFlag(f), kind: 'flag' }));

  const equippedId = (i: Item) => (i.kind === 'avatar' ? profile?.avatar_emoji : profile?.avatar_flag) === i.id;

  async function equip(i: Item) {
    if (!profile || !i.owned || equippedId(i)) return;
    try {
      if (i.kind === 'avatar') await setUsername(profile.username, i.id, profile.avatar_flag, profile.country);
      else await setUsername(profile.username, profile.avatar_emoji, i.id, profile.country);
      playEquip();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setOpen(null);
    } catch (e: any) {
      showAlert({ title: t('shop.error'), message: e?.message ?? '' });
    }
  }

  const sections = mode === 'avatars'
    ? avatarSections.map((s) => ({ key: s.key, title: s.title, items: avatarItems(s.list) }))
    : flagSections.map((s) => ({ key: s.key, title: s.title, items: flagItems(s.list as any) }));
  const all = sections.flatMap((s) => s.items);

  const big = Math.min(Dimensions.get('window').width - 80, 300);

  const modeBar = (
    <View style={s.modeBar}>
      {(['avatars', 'flags', 'stamps'] as const).map((m) => (
        <TouchableOpacity key={m} style={[s.modeBtn, mode === m && s.modeBtnOn]} onPress={() => setMode(m)}>
          <Text style={[s.modeText, mode === m && s.modeTextOn]}>{m === 'stamps' ? t('passport.stamps') : t('collection.' + m)}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  if (mode === 'stamps') {
    return (
      <View style={{ flex: 1 }}>
        <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>{modeBar}</View>
        <StampsView />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      {modeBar}
      <Text style={s.title}>{counts(all)}</Text>
      {sections.map((sec) => (
        <View key={sec.key} style={{ marginBottom: 14 }}>
          <Text style={s.group}>{sec.title} · {counts(sec.items)}</Text>
          <View style={s.grid}>
            {sec.items.map((i) => (
              <TouchableOpacity key={i.id} style={[s.tile, equippedId(i) && s.tileOn]} activeOpacity={0.7} onPress={() => setOpen(i)}>
                <Art item={i} size={mode === 'avatars' ? 56 : 40} />
                <Text style={[s.name, !i.owned && s.nameOff]} numberOfLines={1}>{i.owned ? i.label : '???'}</Text>
                {equippedId(i) && <Text style={s.sub}>{t('collection.equipped')}</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ))}

      <Modal visible={!!open} transparent animationType="fade" statusBarTranslucent onRequestClose={() => setOpen(null)}>
        <TouchableOpacity style={s.modal} activeOpacity={1} onPress={() => setOpen(null)}>
          {!!open && (
            <>
              <Art item={open} size={open.kind === 'avatar' ? big : big * 0.6} />
              <Text style={s.modalName}>{open.owned ? open.label : '???'}</Text>
              {open.owned && (
                equippedId(open)
                  ? <Text style={s.modalEquipped}>{t('collection.equipped')}</Text>
                  : <TouchableOpacity style={s.equipBtn} onPress={() => equip(open)}><Text style={s.equipText}>{t('collection.equip')}</Text></TouchableOpacity>
              )}
            </>
          )}
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
}

function Art({ item, size }: { item: Item; size: number }) {
  if (item.kind === 'avatar') return <AvatarDisplay avatarId={item.id} size={size} silhouette={!item.owned} />;
  const base = { fontSize: size * 0.9, lineHeight: size * 1.1 };
  if (item.owned) return <Text style={base}>{getDisplayFlagEmoji(item.id)}</Text>;
  // ponytail: colour emoji ignore text colour/shadow tricks, so a locked flag is the emoji under an almost opaque dark cover
  return (
    <View style={{ borderRadius: 5, overflow: 'hidden' }}>
      <Text style={base}>{getDisplayFlagEmoji(item.id)}</Text>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(8,8,18,0.93)' }} />
    </View>
  );
}

const s = StyleSheet.create({
  content: { padding: 16, paddingBottom: 90 },
  modeBar: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  modeBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: '#1a1a2e', borderWidth: 1, borderColor: '#2a2a4e', alignItems: 'center' },
  modeBtnOn: { backgroundColor: '#2a2410', borderColor: '#FFD700' },
  modeText: { color: '#888', fontSize: 13, fontWeight: '700' },
  modeTextOn: { color: '#FFD700' },
  title: { color: '#fff', fontSize: 18, fontWeight: '700', marginBottom: 12 },
  group: { color: '#aaa', fontSize: 13, fontWeight: '700', marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tile: { width: '23%', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, borderRadius: 12, backgroundColor: '#1a1a2e', borderWidth: 2, borderColor: 'transparent' },
  tileOn: { borderColor: '#FFD700' },
  name: { color: '#fff', fontSize: 10, fontWeight: '600', marginTop: 4, paddingHorizontal: 2 },
  nameOff: { color: '#555' },
  sub: { color: '#FFD700', fontSize: 9, marginTop: 1 },
  modal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', alignItems: 'center', justifyContent: 'center', padding: 16, gap: 14 },
  modalName: { color: '#fff', fontSize: 20, fontWeight: '800' },
  modalEquipped: { color: '#FFD700', fontSize: 14, fontWeight: '700' },
  equipBtn: { paddingHorizontal: 28, paddingVertical: 12, borderRadius: 12, backgroundColor: '#FFD700' },
  equipText: { color: '#000', fontSize: 15, fontWeight: '800' },
});
