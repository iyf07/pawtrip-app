import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useDeleteMany } from '@/api/items';
import { Text } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { BentoAction } from '@/features/circle/Bento';
import { useTripCtx } from '@/features/trip/TripContext';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';

/** Multi-select: a mode, the chosen ids, and the delete. */
export function useMulti() {
  const { trip } = useTripCtx();
  const del = useDeleteMany(trip.id);
  const toast = useToast();
  const { t } = useT();
  const [on, setOn] = useState(false);
  const [sel, setSel] = useState<string[]>([]);
  const flip = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const stop = () => { setOn(false); setSel([]); };
  const remove = () => del.mutate(sel, { onSuccess: () => { stop(); toast(t('toast.removed')); }, onError: () => toast(t('common.saveFailed')) });
  return { on, sel, flip, start: () => setOn(true), stop, remove, busy: del.isPending };
}

/** The round tick shown on a row while selecting. */
export function SelectDot({ on }: { on: boolean }) {
  const th = useTheme();
  return (
    <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: on ? th.gold : th.line, backgroundColor: on ? th.gold : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
      {on ? <Text plain weight={800} size={14} style={{ color: th.onGold, lineHeight: 16 }}>✓</Text> : null}
    </View>
  );
}

/** "Select" / "Done" toggle and, when something is chosen, the red delete tile. */
export function MultiBar({ m, count }: { m: ReturnType<typeof useMulti>; count: number }) {
  const { t } = useT();
  const th = useTheme();
  if (count === 0) return null;
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
        <Pressable onPress={m.on ? m.stop : m.start} accessibilityRole="button" hitSlop={8} style={{ paddingHorizontal: 12, paddingVertical: 6 }}>
          <Text weight={800} color="muted" size={14} style={{ color: th.text }}>{t(m.on ? 'multi.done' : 'multi.select')}</Text>
        </Pressable>
      </View>
      {m.on && m.sel.length > 0 ? <View style={{ flexDirection: 'row' }}><BentoAction danger label={`${t('item.remove')} (${m.sel.length})`} onPress={m.remove} /></View> : null}
    </View>
  );
}
