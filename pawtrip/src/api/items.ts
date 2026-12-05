import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';

import { useAuth } from '@/auth/AuthProvider';
import type { DraftItem } from '@/api/plan';
import { buildItems, catEmoji, typeOfCat, type DogMode, type ItemRow, type Mood, type Rsvp } from '@/features/plan/model';
import type { CatKey } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

const SELECT = '*, item_dogs(dog_id, mode, mood), reactions(user_id, vote, rsvp), comments(id, user_id, text, created_at)';

export async function fetchItemRows(tripId: string): Promise<ItemRow[]> {
  const { data, error } = await supabase.from('items').select(SELECT).eq('trip_id', tripId);
  if (error) throw error;
  return data as unknown as ItemRow[];
}

export function useItemRows(tripId: string | undefined) {
  return useQuery({ queryKey: ['items', tripId], enabled: !!tripId, queryFn: () => fetchItemRows(tripId!) });
}

/** Items of a trip as screen-ready views (day indexes, RSVP maps, ...). */
export function useItems(tripId: string | undefined, days: string[]) {
  const q = useItemRows(tripId);
  const items = useMemo(() => (q.data ? buildItems(q.data, days) : []), [q.data, days]);
  return { ...q, items };
}

export type NewItem = {
  trip_id: string;
  type: string;
  cat: string;
  title: string;
  emoji: string;
  addr?: string;
  notes?: string;
  date?: string | null;
  start_min?: number | null;
  end_min?: number | null;
  stay_from?: string | null;
  stay_to?: string | null;
  check_in_min?: number | null;
  check_out_min?: number | null;
  check_in_end_min?: number | null;
  check_out_end_min?: number | null;
  lat?: number | null;
  lon?: number | null;
};

type ItemPatch = Partial<Omit<NewItem, 'trip_id'>> & {
  confirmed?: boolean;
  deleted_at?: string | null;
  travel_min?: number | null;
};

function useItemMutation<V, R = unknown>(tripId: string | undefined, fn: (v: V) => Promise<R>) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSettled: () => qc.invalidateQueries({ queryKey: ['items', tripId] }),
  });
}

export const useCreateItem = (tripId: string | undefined) =>
  useItemMutation(tripId, async (body: NewItem) => {
    const { data, error } = await supabase.from('items').insert(body).select('id').single();
    if (error) throw error;
    return data.id as string;
  });

export const usePatchItem = (tripId: string | undefined) =>
  useItemMutation(tripId, async ({ id, patch }: { id: string; patch: ItemPatch }) => {
    const { error } = await supabase.from('items').update(patch).eq('id', id);
    if (error) throw error;
  });

/** Soft delete / restore (the "Recently deleted" list restores). */
export const useSetDeleted = (tripId: string | undefined) =>
  useItemMutation(tripId, async ({ id, deleted }: { id: string; deleted: boolean }) => {
    const { error } = await supabase.from('items').update({ deleted_at: deleted ? new Date().toISOString() : null }).eq('id', id);
    if (error) throw error;
  });

/** Put the accepted planner entries into the plan (leader only: they go in confirmed). Dogs default to going along. */
export const useApplyDraft = (tripId: string | undefined) =>
  useItemMutation(tripId, async ({ items, days }: { items: DraftItem[]; days: string[] }) => {
    const rows = items.map((i) => ({
      trip_id: tripId!,
      type: typeOfCat(i.cat as CatKey),
      cat: i.cat,
      title: i.title,
      emoji: catEmoji(i.cat),
      addr: i.where,
      notes: i.why,
      date: days[i.day],
      start_min: i.start_min,
      end_min: i.end_min,
      confirmed: true,
      source: 'ai-plan',
    }));
    const { error } = await supabase.from('items').insert(rows);
    if (error) throw error;
    return rows.length;
  });

/** Turn every plan entry (anything scheduled or confirmed, stays included) back into an unscheduled idea. Votes and comments stay.
 *  Same effect on an item as `move_trip` has; the trip leader only (the database refuses anyone else). Resolves to how many changed. */
export const useClearPlan = (tripId: string | undefined) =>
  useItemMutation(tripId, async () => {
    const { data, error } = await supabase
      .from('items')
      .update({ date: null, start_min: null, end_min: null, stay_from: null, stay_to: null, confirmed: false })
      .eq('trip_id', tripId!)
      .is('deleted_at', null)
      .or('confirmed.eq.true,date.not.is.null,stay_from.not.is.null')
      .select('id');
    if (error) throw error;
    return data.length;
  });

export const useSetRsvp = (tripId: string | undefined) => {
  const { userId } = useAuth();
  // `as` = vote for another member (leader-only testing aid; the database enforces who may)
  return useItemMutation(tripId, async ({ itemId, rsvp, as }: { itemId: string; rsvp: Rsvp | null; as?: string }) => {
    const { error } = await supabase
      .from('reactions')
      .upsert({ item_id: itemId, trip_id: tripId!, user_id: as ?? userId!, rsvp }, { onConflict: 'item_id,user_id' });
    if (error) throw error;
  });
};

export const useSetDogMode = (tripId: string | undefined) =>
  useItemMutation(tripId, async ({ itemId, dogId, mode }: { itemId: string; dogId: string; mode: DogMode }) => {
    const { error } = await supabase
      .from('item_dogs')
      .upsert({ item_id: itemId, trip_id: tripId!, dog_id: dogId, mode }, { onConflict: 'item_id,dog_id' });
    if (error) throw error;
  });

export const useSetMood = (tripId: string | undefined) =>
  useItemMutation(tripId, async ({ itemId, dogId, mood }: { itemId: string; dogId: string; mood: Mood | null }) => {
    const { error } = await supabase.from('item_dogs').update({ mood }).eq('item_id', itemId).eq('dog_id', dogId);
    if (error) throw error;
  });

export const useAddComment = (tripId: string | undefined) =>
  useItemMutation(tripId, async ({ itemId, text }: { itemId: string; text: string }) => {
    const { error } = await supabase.from('comments').insert({ item_id: itemId, trip_id: tripId!, text });
    if (error) throw error;
  });
