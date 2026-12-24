import AsyncStorage from '@react-native-async-storage/async-storage';
import {supabase} from './supabase';
import {INTRO} from './retention';

export const FRESH_SIGNUP_TEST = '@geo/dev/fresh-signup-test';
const BACKUP = '@geo/dev/pre-signup-test/';

// Only guest onboarding is reset. Account caches, pending mutations and server
// records are preserved. Never persist a session token in a backup.
export async function beginFreshSignupTest(uid?:string) {
  if (typeof __DEV__ === 'undefined' || !__DEV__) throw new Error('Developer builds only');
  const previous = await AsyncStorage.getItem(INTRO);
  const oldMarker = await AsyncStorage.getItem(FRESH_SIGNUP_TEST);
  await AsyncStorage.setItem(BACKUP+(uid ?? 'guest'),JSON.stringify({intro:previous,at:Date.now()}));
  await AsyncStorage.setItem(FRESH_SIGNUP_TEST,JSON.stringify({previousUserId:uid ?? null}));
  try {
    await AsyncStorage.removeItem(INTRO);
    const {error} = await supabase.auth.signOut({scope:'local'});
    if(error) throw error;
  } catch(error) {
    if(previous !== null) await AsyncStorage.setItem(INTRO,previous);
    if(oldMarker !== null) await AsyncStorage.setItem(FRESH_SIGNUP_TEST,oldMarker);
    else await AsyncStorage.removeItem(FRESH_SIGNUP_TEST);
    throw error;
  }
}
