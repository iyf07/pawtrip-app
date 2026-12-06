import { useSyncExternalStore } from 'react';

/** Whether the ideas page is in edit mode (rows can be ticked and deleted). The pencil in the header flips it. */
let on = false;
const subs = new Set<() => void>();
export const setIdeaEdit = (v: boolean) => { on = v; subs.forEach((f) => f()); };
export const useIdeaEdit = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => on, () => false);
