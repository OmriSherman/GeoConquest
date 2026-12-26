import { useEffect, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useAlert } from '../context/AlertContext';
import { adFailureMessage, logAdEvent, showRewardedAd } from './rewardedAds';
import { freeMaps, track } from './retention';
import { t } from './i18n';

const MAX_ADS_PER_DAY = 3; // the server enforces it

/**
 * Takes one map when a quiz really starts (its Start button). Anyone can open a start screen, even with no maps;
 * pressing Start without one offers an ad, Conqueror or waiting. The server decides if there is a map.
 * Conquerors, Unlimited Maps owners and first-day players pay nothing. One charge per screen, however often it is tapped.
 */
export function useStartWithMap() {
  const { profile, deductMap, grantAdMap, mapsAdsUsedToday } = useAuth();
  const { showAlert } = useAlert();
  const navigation = useNavigation<any>();
  const busy = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const watchAd = async (start: () => void) => {
    if (busy.current || !mounted.current) return;
    busy.current = true;
    try {
      const ad = await showRewardedAd('map_start');
      if (!ad.rewarded) {
        if (ad.reason !== 'closed_without_reward') showAlert({ title: t('quizMenu.adUnavailable'), message: adFailureMessage(ad, t('quizMenu.adUnavailableBody')) });
        return;
      }
      await grantAdMap();
    } catch (e: any) {
      showAlert({ title: t('common.error'), message: e?.message ?? '' });
      return;
    } finally { busy.current = false; }
    if (mounted.current) await startWithMap(start);
  };

  const noMaps = (start: () => void) => {
    const canWatch = mapsAdsUsedToday < MAX_ADS_PER_DAY;
    track('maps_empty_shown');
    if (canWatch) logAdEvent('map_start', 'offered');
    showAlert({
      title: t('maps.outOfMaps'),
      message: t('maps.refillRate'),
      buttons: [
        // 300ms lets the alert finish closing (iOS can't present the ad over it)
        ...(canWatch ? [{ text: t('maps.watchAd'), style: 'cta' as const, onPress: () => { setTimeout(() => void watchAd(start), 300); } }] : []),
        { text: t('maps.becomeConqueror'), style: canWatch ? 'default' as const : 'cta' as const, onPress: () => navigation.getParent()?.navigate('Premium') },
        { text: t('maps.wait'), style: 'cancel' as const },
      ],
    });
  };

  const startWithMap = async (start: () => void) => {
    if (busy.current) return;
    busy.current = true; // stays true once started
    try {
      if (!freeMaps(profile) && !(await deductMap())) { busy.current = false; return; }
    } catch (e: any) {
      busy.current = false;
      if (!mounted.current) return;
      if (/no maps/i.test(e?.message ?? '')) noMaps(start);
      else showAlert({ title: t('common.error'), message: e?.message ?? '' });
      return;
    }
    if (mounted.current) start();
  };
  return startWithMap;
}
