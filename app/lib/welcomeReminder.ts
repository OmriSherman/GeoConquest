import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking, Platform } from 'react-native';
import { starterCopy } from './starterCopy';
import { track } from './retention';

const KEY = '@geo/welcome-reminder';
const ID = 'welcome-chest';
const native = () => require('expo-notifications') as typeof import('expo-notifications');
export async function reminderEnabled(uid: string) {
  return (await AsyncStorage.getItem(KEY)) === uid;
}
export async function cancelWelcome() {
  if (!(await AsyncStorage.getItem(KEY))) return;
  await native().cancelScheduledNotificationAsync(ID);
  await AsyncStorage.removeItem(KEY);
}
export async function enableWelcome(uid: string) {
  if (Platform.OS === 'web') return false;
  return scheduleWelcome(uid);
}
async function scheduleWelcome(uid: string, test=false) {
  const n = native();
  if (Platform.OS === 'android') {
    await n.setNotificationChannelAsync('reminders', {
      name: starterCopy().reminders,
      importance: n.AndroidImportance.DEFAULT,
    });
  }
  let permission = await n.getPermissionsAsync();
  const blocked = !permission.granted && !permission.canAskAgain;
  if (!permission.granted && permission.canAskAgain) permission = await n.requestPermissionsAsync();
  track('notif_permission', { status: permission.status });
  if (!permission.granted) {
    if (blocked) await Linking.openSettings();
    return false;
  }
  // The gift unlocks at UTC midnight. Pick the first local 10am after that reset.
  const date = new Date();
  date.setUTCHours(24, 0, 0, 0);
  const reset = date.getTime();
  date.setHours(10, 0, 0, 0);
  if (date.getTime() < reset) date.setDate(date.getDate() + 1);
  await n.scheduleNotificationAsync({
    identifier: test ? 'welcome-test' : ID,
    content: { title: 'GeoConquest', body: starterCopy().ready, data: { type: test ? 'welcome-test' : ID } },
    trigger: { type: n.SchedulableTriggerInputTypes.DATE, date: test ? new Date(Date.now()+10000) : date, channelId: 'reminders' },
  });
  if (!test) await AsyncStorage.setItem(KEY, uid);
  return true;
}
export function listenWelcome(open: () => void) {
  if (Platform.OS === 'web') return;
  try {
    const n = native();
    let active = true,
      handled = false;
    const receive = (r: import('expo-notifications').NotificationResponse | null) => {
      if (!active || handled || r?.notification.request.content.data?.type !== ID) return;
      handled = true;
      track('notif_open', { type: ID });
      open();
      void n.clearLastNotificationResponseAsync().catch(() => {});
    };
    const sub = n.addNotificationResponseReceivedListener(receive);
    void n
      .getLastNotificationResponseAsync()
      .then(receive)
      .catch(() => {});
    return () => {
      active = false;
      sub.remove();
    };
  } catch {
    return;
  }
}

export async function testWelcome(cancel=false) {
  if (!__DEV__ || Platform.OS === 'web') return 'Use a development build on a phone.';
  await native().cancelScheduledNotificationAsync('welcome-test');
  if (cancel) return 'Test cancelled';
  return await scheduleWelcome('replay',true) ? 'Background the app now. Your reminder is due in 10 seconds.' : 'Allow notifications in system settings and retry.';
}

// Test taps must work before login and must never consume a scheduled welcome chest.
export function listenForTestTap(open:()=>void) {
  if (!__DEV__ || Platform.OS==='web') return;
  const n=native();
  let active=true;
  let last=0;
  const receive=(r:import('expo-notifications').NotificationResponse|null)=>{
    if(!active || r?.notification.request.content.data?.type!=='welcome-test' || last===r.notification.date) return;
    last=r.notification.date;
    track('notif_open',{type:'welcome-test'});
    open();
    void n.clearLastNotificationResponseAsync().catch(()=>{});
  };
  const sub=n.addNotificationResponseReceivedListener(receive);
  void n.getLastNotificationResponseAsync().then(receive).catch(()=>{});
  return ()=>{active=false;sub.remove();};
}
