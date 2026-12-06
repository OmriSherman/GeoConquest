import AsyncStorage from '@react-native-async-storage/async-storage';

export const MAX_BOOST_ADS_PER_DAY = 3;
// ponytail: client-side counter, same trust level as the boost flag itself (AsyncStorage). Move server-side if abused.
const key = (uid: string) => `@geoquest/boost_ads_${uid}_${new Date().toISOString().slice(0, 10)}`;

export async function getBoostAdsUsed(uid: string): Promise<number> {
  return Number((await AsyncStorage.getItem(key(uid)).catch(() => null)) ?? 0) || 0;
}

export async function addBoostAdUsed(uid: string): Promise<number> {
  const n = (await getBoostAdsUsed(uid)) + 1;
  await AsyncStorage.setItem(key(uid), String(n)).catch(() => {});
  return n;
}
