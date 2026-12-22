import {useSyncExternalStore} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {tourKey} from './retention';
const listeners = new Set<() => void>();
export function listenTourStart(fn:()=>void) {
  listeners.add(fn);
  return ()=>{listeners.delete(fn);};
}
export async function startTour(uid:string) {
  await AsyncStorage.setItem(tourKey(uid),'0');
  listeners.forEach(fn=>fn());
}

type Focus = 'general' | 'qualification' | null;
let focus: Focus = null;
const focusListeners = new Set<()=>void>();
export function setTourFocus(next:Focus) {
  focus=next;
  focusListeners.forEach(fn=>fn());
}
export function useTourFocus() {
  return useSyncExternalStore(fn=>{focusListeners.add(fn);return ()=>{focusListeners.delete(fn);};},()=>focus);
}
