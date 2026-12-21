import {useSyncExternalStore} from 'react';

type Preview = {level:number; mapsFree:boolean; conqueror:boolean};
let value: Preview | null = null;
const listeners = new Set<() => void>();
const subscribe = (fn:()=>void) => { listeners.add(fn); return () => {listeners.delete(fn);}; };
const snapshot = () => value;
export function useExperiencePreview() {
  return useSyncExternalStore(subscribe,snapshot);
}
export function previewExperience(next:Preview|null) {
  if (!__DEV__) return;
  value = next;
  listeners.forEach(fn=>fn());
}
export const challengeVisible = (level:number,conqueror:boolean,threshold:number) => conqueror || level >= threshold;

