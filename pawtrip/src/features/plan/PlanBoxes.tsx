import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useClearPlan } from '@/api/items';
import { Icon, type IconName } from '@/components/ui/Icon';
import { ConfirmSheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { BENTO_GAP, bentoUnits, Tile, type Tone } from '@/features/circle/Bento';
import { useTripCtx } from '@/features/trip/TripContext';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { TransformBox } from '@/lib/container-transform';

import { PlanAISheet } from './PlanAISheet';
import { isLive } from './model';

/** The bottom of the phone plan page: every other place and action as a 1×1 box, two per row. */
export function PlanBoxes({ width }: { width: number }) {
  const { t } = useT();
  const th = useTheme();
  const toast = useToast();
  const { trip, day, isLeader, items, addItem } = useTripCtx();
  const clear = useClearPlan(trip.id);
  const [ai, setAi] = useState(false);
  const [ask, setAsk] = useState(false);
  const planned = items.filter((i) => isLive(i) && i.confirmed).length;
  const go = (name: 'map' | 'ideas' | 'group') => router.navigate({ pathname: `/trips/[id]/${name}`, params: { id: trip.id } });

  // every box wears the trip's own colour (the same as its card on the trips page)
  const mine = trip.status === 'active' ? { tone: 'butter' as Tone, color: th.softButter } : trip.status === 'completed' ? { tone: 'sand' as Tone, color: th.sand } : { tone: 'lavender' as Tone, color: th.softLavender };
  const boxes: { key: string; icon: IconName; label: string; tone: Tone; color: string; transform?: boolean; onPress: () => void }[] = [
    { key: 'add', icon: 'tab-plan', label: t('add.title'), tone: mine.tone, color: mine.color, onPress: () => addItem({ origin: 'plan', day, start: 600, end: 660 }) },
    { key: 'map', icon: 'pin-stop', label: t('tab.map'), tone: mine.tone, color: mine.color, transform: true, onPress: () => go('map') },
    { key: 'ideas', icon: 'tab-ideas', label: t('tab.ideas'), tone: mine.tone, color: mine.color, transform: true, onPress: () => go('ideas') },
    { key: 'group', icon: 'tab-members', label: t('tab.group'), tone: mine.tone, color: mine.color, transform: true, onPress: () => go('group') },
    ...(isLeader ? [{ key: 'ai', icon: 'tab-plan' as IconName, label: t('plan.ai.title'), tone: mine.tone, color: mine.color, onPress: () => setAi(true) }] : []),
    ...(isLeader && planned > 0 ? [{ key: 'clear', icon: 'tab-ideas' as IconName, label: t('plan.clearAll'), tone: mine.tone, color: mine.color, onPress: () => setAsk(true) }] : []),
  ];
  const { col: w, row: h } = bentoUnits(width - 32); // the same 1×1 as the circle and home pages
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: BENTO_GAP, marginTop: 20 }}>
      {boxes.map((b, i) => (
        <TransformBox key={b.key} tkey={b.transform ? (b.key as 'map' | 'ideas' | 'group') : undefined} color={b.color} width={w} height={h}>
          {(open) => (
            <Tile index={i} width={w} height={h} tone={b.tone} accessibilityLabel={b.label} onPress={b.transform ? () => open(b.onPress) : b.onPress}>
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 8 }}>
                <Icon name={b.icon} size={40} />
                <Text weight={800} size={13} numberOfLines={1} style={{ color: th.onTint }}>{b.label}</Text>
              </View>
            </Tile>
          )}
        </TransformBox>
      ))}
      <PlanAISheet visible={ai} onClose={() => setAi(false)} />
      <ConfirmSheet visible={ask} title={t('plan.clear.title')} body={t('plan.clear.body', { n: planned })} confirmLabel={t('plan.clear.yes')} danger busy={clear.isPending}
        onConfirm={() => clear.mutate(undefined, { onSuccess: () => { setAsk(false); toast(t('plan.clear.done')); }, onError: () => toast(t('common.saveFailed')) })}
        onClose={() => setAsk(false)} />
    </View>
  );
}
