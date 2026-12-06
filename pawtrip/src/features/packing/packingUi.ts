import { useSyncExternalStore } from 'react';

/** Whether the packing page's "add an item" sheet is open (the plus in the header opens it). */
let on = false;
const subs = new Set<() => void>();
export const setPackingAdd = (v: boolean) => { on = v; subs.forEach((f) => f()); };
export const usePackingAdd = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => on, () => false);
