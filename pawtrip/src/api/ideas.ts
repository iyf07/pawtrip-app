import { useMutation } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';
import type { CatKey } from '@/constants/theme';
import { catEmoji, typeOfCat } from '@/features/plan/model';

import { useItemMutation } from './items';

export type IdeaDraft = { title: string; cat: string; where: string; why: string; time_note: string; lat?: number; lon?: number };
export type IdeaError = 'rate' | 'off' | 'busy' | 'generic';

async function ask(tripId: string, request: string, lang: 'zh' | 'en'): Promise<IdeaDraft[]> {
  const { data, error } = await supabase.functions.invoke('ai-ideas', { body: { tripId, request, lang } });
  if (error) {
    let code = '';
    try { code = (await (error as { context?: Response }).context?.json())?.error ?? ''; } catch { /* no body */ }
    const kind: IdeaError = code === 'rate_limited' ? 'rate' : code === 'not_configured' || code === 'unavailable' ? 'off' : code === 'model_rate_limited' ? 'busy' : 'generic';
    throw Object.assign(new Error(code || 'ideas_failed'), { kind });
  }
  return (data as { items: IdeaDraft[] }).items;
}

/** A pool of new ideas for the trip (nothing is saved until the member picks some). */
export const useAiIdeas = (tripId: string | undefined) => useMutation({ mutationFn: (v: { request: string; lang: 'zh' | 'en' }) => ask(tripId!, v.request, v.lang) });

/** Save the picked ideas as plain ideas (no date, not in the plan). A fixed time goes into the note. */
export const useSaveIdeas = (tripId: string | undefined) =>
  useItemMutation(tripId, async (picked: IdeaDraft[]) => {
    const rows = picked.map((i) => ({
      trip_id: tripId!,
      type: typeOfCat(i.cat as CatKey),
      cat: i.cat,
      title: i.title,
      emoji: catEmoji(i.cat),
      addr: i.where,
      ...(i.lat != null && i.lon != null ? { lat: i.lat, lon: i.lon } : {}),
      notes: [i.time_note, i.why].filter(Boolean).join('\n'),
      url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${i.title} ${i.where}`)}`,
      confirmed: false,
      source: 'ai-plan',
    }));
    const { error } = await supabase.from('items').insert(rows);
    if (error) throw error;
    return rows.length;
  });
