// Tiny global "open the Store" trigger so any popup can send the player to the right section.
// StoreHost (mounted inside the NavigationContainer) registers itself here.
export type StoreFocus = 'gold' | 'tickets' | 'maps';

let listener: ((focus?: StoreFocus) => void) | null = null;

export function setStoreListener(l: ((focus?: StoreFocus) => void) | null) {
  listener = l;
}

export function openStore(focus?: StoreFocus) {
  listener?.(focus);
}
