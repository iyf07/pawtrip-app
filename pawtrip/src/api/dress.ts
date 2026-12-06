import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';
import type { DayWx } from '@/lib/weather';

/** The AI dress guide of a trip (what the people and the dogs should wear / pack), or null before it was made. */
export const useDress = (tripId: string | undefined) =>
  useQuery({
    queryKey: ['dress', tripId],
    enabled: !!tripId,
    queryFn: async () => {
      const { data, error } = await supabase.from('trip_dress').select('people, dogs, updated_at').eq('trip_id', tripId!).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

/** Ask the AI for the guide from the trip's forecast days (temperatures in °F). Stored for every member. */
export const useMakeDress = (tripId: string | undefined) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { lang: 'zh' | 'en'; days: DayWx[] }) => {
      const days = v.days.map((d) => ({ date: d.iso, hi: d.hi, lo: d.lo, rain: d.rainPct, sky: d.icon }));
      const { data, error } = await supabase.functions.invoke('dress-guide', { body: { tripId, lang: v.lang, days } });
      if (error) throw error;
      return data as { people: string; dogs: string };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dress', tripId] }),
  });
};
