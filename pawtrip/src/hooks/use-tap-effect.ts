import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

const KEY = 'pawtrip.tapEffect';
let on = false; // off by default; a device preference, kept in local storage (not in the account settings)
let loaded = false;
const subs = new Set<() => void>();

function load() {
  if (loaded) return;
  loaded = true;
  AsyncStorage.getItem(KEY).then((v) => { if (v === '1') { on = true; subs.forEach((f) => f()); } }).catch(() => {});
}

export function setTapEffect(v: boolean) {
  on = v;
  subs.forEach((f) => f());
  AsyncStorage.setItem(KEY, v ? '1' : '0').catch(() => {});
}

const subscribe = (f: () => void) => {
  load();
  subs.add(f);
  return () => { subs.delete(f); };
};

/** Whether the little dog pops up where you tap (settings → display). */
export function useTapEffect() {
  return useSyncExternalStore(subscribe, () => on, () => false);
}
