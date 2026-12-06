import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/auth/AuthProvider';
import { supabase } from '@/lib/supabase';
import type { DayWx } from '@/lib/weather';

export type PackItem = { id: string; category: string; label: string; sort: number };
export type TripPackItem = PackItem & { source: 'template' | 'ai' | 'manual'; checked: boolean; skipped: boolean };

/** Group items by category, in the order the categories first appear. */
export function byCategory<T extends { category: string }>(items: T[]) {
  const map = new Map<string, T[]>();
  for (const i of items) map.set(i.category, [...(map.get(i.category) ?? []), i]);
  return [...map.entries()].map(([category, list]) => ({ category, items: list }));
}

/** The family's template: what it always brings. */
export const useFamilyPacking = (familyId: string | undefined) =>
  useQuery({
    queryKey: ['packing-template', familyId],
    enabled: !!familyId,
    queryFn: async (): Promise<PackItem[]> => {
      const { data, error } = await supabase.from('family_packing').select('id, category, label, sort').eq('family_id', familyId!).order('sort');
      if (error) throw error;
      return data;
    },
  });

/** A trip's list for one family (refreshed every few seconds so the family sees each other's ticks). */
export const useTripPacking = (tripId: string | undefined, familyId: string | undefined) =>
  useQuery({
    queryKey: ['packing-trip', tripId, familyId],
    enabled: !!tripId && !!familyId,
    refetchInterval: 6000,
    queryFn: async (): Promise<TripPackItem[]> => {
      const { data, error } = await supabase.from('trip_packing').select('id, category, label, sort, source, checked, skipped').eq('trip_id', tripId!).eq('family_id', familyId!).order('sort');
      if (error) throw error;
      return data as TripPackItem[];
    },
  });

function useInvalidate() {
  const qc = useQueryClient();
  return () => { qc.invalidateQueries({ queryKey: ['packing-template'] }); qc.invalidateQueries({ queryKey: ['packing-trip'] }); };
}

async function fnError(error: unknown): Promise<never> {
  let code = '';
  try { code = (await (error as { context?: Response }).context?.json())?.error ?? ''; } catch { /* no body */ }
  throw Object.assign(new Error(code || 'failed'), { kind: code === 'model_rate_limited' || code === 'rate_limited' ? 'busy' : 'generic' });
}

/** Read a pasted or uploaded checklist (or one typed item) and let the AI sort it into categories: into the family's template, or onto a trip's list when `tripId` is given. */
export function useParsePacking(familyId: string | undefined, tripId?: string) {
  const done = useInvalidate();
  return useMutation({
    mutationFn: async (v: { lang: 'zh' | 'en'; text?: string; toTemplate?: boolean; file?: { mime: string; data: string } }) => {
      const { data, error } = await supabase.functions.invoke('packing-parse', { body: { familyId, tripId, ...v } });
      if (error) return fnError(error);
      return (data as { added: number }).added;
    },
    onSuccess: done,
  });
}

/** Make (or complete) a trip's list for a family: the template plus what the AI finds missing. */
export function useMakePackingList(tripId: string | undefined, familyId: string | undefined) {
  const done = useInvalidate();
  return useMutation({
    mutationFn: async (v: { lang: 'zh' | 'en'; days: DayWx[] }) => {
      const days = v.days.map((d) => ({ date: d.iso, hi: d.hi, lo: d.lo, rain: d.rainPct }));
      const { data, error } = await supabase.functions.invoke('packing-list', { body: { tripId, familyId, lang: v.lang, days } });
      if (error) return fnError(error);
      return (data as { added: number }).added;
    },
    onSuccess: done,
  });
}

export function useTogglePacked(tripId: string | undefined, familyId: string | undefined) {
  const qc = useQueryClient();
  const { userId } = useAuth();
  // checked and "not applicable to this trip" exclude each other
  return useMutation({
    mutationFn: async (v: { id: string; checked?: boolean; skipped?: boolean }) => {
      const patch: { checked?: boolean; checked_by?: string | null; skipped?: boolean } = {};
      if (v.checked !== undefined) { patch.checked = v.checked; patch.checked_by = v.checked ? userId : null; if (v.checked) patch.skipped = false; }
      if (v.skipped !== undefined) { patch.skipped = v.skipped; if (v.skipped) { patch.checked = false; patch.checked_by = null; } }
      const { error } = await supabase.from('trip_packing').update(patch).eq('id', v.id);
      if (error) throw error;
    },
    onMutate: async (v) => {
      const key = ['packing-trip', tripId, familyId];
      await qc.cancelQueries({ queryKey: key });
      qc.setQueryData<TripPackItem[]>(key, (old) => old?.map((i) => (i.id === v.id ? {
        ...i,
        ...(v.checked !== undefined ? { checked: v.checked, skipped: v.checked ? false : i.skipped } : null),
        ...(v.skipped !== undefined ? { skipped: v.skipped, checked: v.skipped ? false : i.checked } : null),
      } : i)));
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['packing-trip', tripId, familyId] }),
  });
}

export function useAddPacked(tripId: string | undefined, familyId: string | undefined) {
  const done = useInvalidate();
  return useMutation({
    mutationFn: async (v: { category: string; label: string }) => {
      const { error } = await supabase.from('trip_packing').insert({ trip_id: tripId!, family_id: familyId!, category: v.category, label: v.label, source: 'manual', sort: Date.now() % 2_000_000_000 });
      if (error) throw error;
    },
    onSuccess: done,
  });
}

export function useRenamePacked() {
  const done = useInvalidate();
  return useMutation({
    mutationFn: async (v: { id: string; label: string }) => {
      const { error } = await supabase.from('trip_packing').update({ label: v.label }).eq('id', v.id);
      if (error) throw error;
    },
    onSuccess: done,
  });
}

export function useRemovePacked() {
  const done = useInvalidate();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('trip_packing').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: done,
  });
}

/** Add to the family's template (from an AI suggestion or by hand). */
export function useAddTemplate(familyId: string | undefined) {
  const done = useInvalidate();
  return useMutation({
    mutationFn: async (v: { category: string; label: string }) => {
      const { error } = await supabase.from('family_packing').upsert({ family_id: familyId!, category: v.category, label: v.label, sort: Date.now() % 2_000_000_000 }, { onConflict: 'family_id,category,label', ignoreDuplicates: true });
      if (error) throw error;
    },
    onSuccess: done,
  });
}

export function useRemoveTemplate() {
  const done = useInvalidate();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('family_packing').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: done,
  });
}
