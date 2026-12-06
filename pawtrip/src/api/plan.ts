import { useMutation } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

/** One proposed entry from the planner. `day` is an index into the trip's days; times are minutes after midnight. */
export type DraftItem = { day: number; title: string; cat: string; start_min: number; end_min: number; why: string; where: string; score: number; score_note: string; lat?: number; lon?: number };
export type PlanDraft = { items: DraftItem[]; days: string[] };

/** Why a generation failed, from the Edge Function's error code. */
export type PlanError = 'rate' | 'off' | 'busy' | 'generic';

export type PlanInput = { request: string; lang: 'zh' | 'en'; from: number; to: number; fromDay: number; toDay: number };

async function ask(tripId: string, { request, lang, from, to, fromDay, toDay }: PlanInput): Promise<PlanDraft> {
  const { data, error } = await supabase.functions.invoke('plan-trip', { body: { tripId, request, lang, from, to, fromDay, toDay } });
  if (error) {
    let code = '';
    try { code = (await (error as { context?: Response }).context?.json())?.error ?? ''; } catch { /* no body */ }
    const kind: PlanError = code === 'rate_limited' ? 'rate' : code === 'not_configured' || code === 'unavailable' ? 'off' : code === 'model_rate_limited' ? 'busy' : 'generic';
    throw Object.assign(new Error(code || 'plan_failed'), { kind });
  }
  return data as PlanDraft;
}

/** Ask Gemini for a draft schedule of the whole trip (nothing is saved; the leader reviews it first). */
export const usePlanDraft = (tripId: string | undefined) =>
  useMutation({ mutationFn: (input: PlanInput) => ask(tripId!, input) });
