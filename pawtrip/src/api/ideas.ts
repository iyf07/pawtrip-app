import { useMutation } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';
import type { CatKey } from '@/constants/theme';
import { catEmoji, typeOfCat } from '@/features/plan/model';

import { useItemMutation } from './items';

export type IdeaDraft = { title: string; cat: string; where: string; why: string; time_note: string; score: number; score_note: string; lat?: number; lon?: number };
const IDEA_BATCH = 20;
const IDEA_BATCHES = 1; // one request per search: fewer model calls (each batch is a generate call plus a scoring call)
export type IdeaError = 'rate' | 'off' | 'busy' | 'generic';

async function ask(tripId: string, request: string, lang: 'zh' | 'en', count: number, more: boolean): Promise<IdeaDraft[]> {
  const { data, error } = await supabase.functions.invoke('ai-ideas', { body: { tripId, request, lang, count, more } });
  if (error) {
    let code = '';
    try { code = (await (error as { context?: Response }).context?.json())?.error ?? ''; } catch { /* no body */ }
    const kind: IdeaError = code === 'rate_limited' ? 'rate' : code === 'not_configured' || code === 'unavailable' ? 'off' : code === 'model_rate_limited' ? 'busy' : 'generic';
    throw Object.assign(new Error(code || 'ideas_failed'), { kind });
  }
  return (data as { items: IdeaDraft[] }).items;
}

/** A pool of new ideas for the trip (nothing is saved until the member picks some). */
export const useAiIdeas = (tripId: string | undefined) => useMutation({
  /** Searches in small batches; each batch is handed to `onBatch` as soon as it is ready. Resolves to how many came in. */
  mutationFn: async (v: { request: string; lang: 'zh' | 'en'; onBatch: (items: IdeaDraft[]) => Promise<number> | number; stopped?: () => boolean }) => {
    let got = 0;
    for (let b = 0; b < IDEA_BATCHES && !v.stopped?.(); b++) {
      try {
        const items = await ask(tripId!, v.request, v.lang, IDEA_BATCH, b > 0);
        if (v.stopped?.()) break;
        got += await v.onBatch(items);
      } catch (e) {
        if (got === 0) throw e; // a later batch failing keeps what already came in
        break;
      }
    }
    return got;
  },
});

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
      fit_score: i.score,
      fit_note: i.score_note,
      confirmed: false,
      source: 'ai-plan',
    }));
    const { error } = await supabase.from('items').insert(rows);
    if (error) throw error;
    return rows.length;
  });

/** Score every entry the trip already has against the group's and the dogs' preferences (stored on each entry). Resolves to how many were scored. */
export const useScoreItems = (tripId: string | undefined) =>
  useItemMutation(tripId, async (lang: 'zh' | 'en') => {
    const { data, error } = await supabase.functions.invoke('score-items', { body: { tripId, lang } });
    if (error) {
      let code = '';
      try { code = (await (error as { context?: Response }).context?.json())?.error ?? ''; } catch { /* no body */ }
      throw Object.assign(new Error(code || 'score_failed'), { kind: (code === 'rate_limited' ? 'rate' : code === 'model_rate_limited' ? 'busy' : 'generic') as IdeaError });
    }
    return (data as { scored: number }).scored;
  });
