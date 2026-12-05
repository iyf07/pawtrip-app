import type { Tone } from '@/features/circle/Bento';
import { useTheme } from '@/hooks/use-theme';

/** A trip's own colour (planned: purple, under way: butter, done: sand), the same on its card and inside the trip. */
export function useTripTone(status: string): { tone: Tone; color: string } {
  const th = useTheme();
  if (status === 'active') return { tone: 'butter', color: th.softButter };
  if (status === 'completed') return { tone: 'sand', color: th.sand };
  return { tone: 'lavender', color: th.softLavender };
}
