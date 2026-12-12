import React, { useState } from 'react';
import { Image, ImageSourcePropType } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { salePrice, saleFor, useEvents } from './events';
import { cfg } from './gameConfig';
import { getLevelInfo } from './xpSystem';
import { playPurchasedItem, playReject } from './audio';
import { t } from './i18n';

/**
 * Buying the permanent upgrades (Map Maker, Dark Scroll, 20/30-question runs) from the screen that uses them,
 * since the Shop's Upgrades tab is gone. offer*() asks first; the player's state (unlockedItems / max_quiz_turns) updates itself.
 */
export function useUpgradeBuy() {
  const { profile, purchaseAvatarItem, purchaseQuizUpgrade } = useAuth();
  const { showAlert, showNotEnoughGoldAlert, showLevelAlert } = useAlert();
  const events = useEvents();
  const [busy, setBusy] = useState(false);
  const level = getLevelInfo(profile?.xp ?? 0).level;
  const price = (key: string) => salePrice(cfg(key), saleFor(events, 'upgrades'));

  const pay = async (cost: number, name: string, icon: ImageSourcePropType, run: () => Promise<void>) => {
    if (busy) return;
    if ((profile?.gold_balance ?? 0) < cost) {
      playReject();
      showNotEnoughGoldAlert({ itemName: name, itemNode: <Image source={icon} style={{ width: 40, height: 40 }} resizeMode="contain" /> });
      return;
    }
    setBusy(true);
    try {
      await run();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playPurchasedItem();
    } catch (e: any) {
      showAlert({ title: t('shop.purchaseFailed'), message: e?.message ?? '' });
    } finally { setBusy(false); }
  };

  const offer = (name: string, desc: string, icon: ImageSourcePropType, cost: number, minLevel: number | null, run: () => Promise<void>) => {
    if (minLevel && level < minLevel) { showLevelAlert({ requiredLevel: minLevel, itemName: name, itemNode: <Image source={icon} style={{ width: 40, height: 40 }} resizeMode="contain" /> }); return; }
    showAlert({
      title: name, message: desc,
      icon: <Image source={icon} style={{ width: 64, height: 64 }} resizeMode="contain" />,
      buttons: [
        { text: t('shop.buyGoldPrice', { price: cost.toLocaleString() }), style: 'cta', onPress: () => void pay(cost, name, icon, run) },
        { text: t('common.cancel'), style: 'cancel' },
      ],
    });
  };

  return {
    busy,
    price,
    /** one-off unlock stored in user_unlocked_items (Map Maker, Dark Scroll) */
    offerItem: (itemId: string, cfgKey: string, name: string, desc: string, icon: ImageSourcePropType, minLevel: number | null = null) => {
      const cost = price(cfgKey);
      offer(name, desc, icon, cost, minLevel, () => purchaseAvatarItem('flag', itemId, cost));
    },
    /** 20 or 30 questions per quiz */
    offerTurns: (turns: 20 | 30) => {
      const cost = price(`shop.quiz_turns.${turns}`);
      offer(t(turns === 20 ? 'shop.level2Expedition' : 'shop.level3Expedition'), t(turns === 20 ? 'shop.level2Desc' : 'shop.level3Desc'),
        turns === 20 ? require('../../assets/avatars/expedition2.png') : require('../../assets/avatars/expedition3.png'),
        cost, turns === 30 ? cfg('level.expedition30', 25) : null, () => purchaseQuizUpgrade(turns, cost));
    },
  };
}
