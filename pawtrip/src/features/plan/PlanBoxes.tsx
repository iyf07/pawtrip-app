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
import { useTripTone } from '@/features/trip/tone';
import { TYPE } from '@/constants/type';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { TransformBox } from '@/lib/container-transform';

import { PlanAISheet } from './PlanAISheet';
import { isIdea, isLive } from './model';

/** The bottom of the phone plan page: every other place and action as a 1×1 box, two per row. */
export function PlanBoxes({ width }: { width: number }) {
  const { t } = useT();
  const th = useTheme();
  const toast = useToast();
  const { trip, isLeader, items } = useTripCtx();
  const clear = useClearPlan(trip.id);
  const [ai, setAi] = useState(false);
  const [ask, setAsk] = useState(false);
  const planned = items.filter((i) => isLive(i) && i.confirmed).length;
  const undecided = items.filter((i) => isLive(i) && isIdea(i)).length; // ideas still waiting to go in the plan
  const go = (name: 'map' | 'ideas' | 'group') => router.navigate({ pathname: `/trips/[id]/${name}`, params: { id: trip.id } });

  const mine = useTripTone(trip.status); // the ideas box wears the trip's colour (like the timeline's header)
  const boxes: { key: string; badge?: number; icon: IconName; label: string; tone: Tone; color: string; transform?: boolean; onPress: () => void }[] = [
    { key: 'map', icon: 'pin-stop', label: t('tab.map'), tone: 'mint', color: th.softMint, transform: true, onPress: () => go('map') },
    { key: 'ideas', badge: undecided, icon: 'tab-ideas', label: t('tab.ideas'), tone: mine.tone, color: mine.color, transform: true, onPress: () => go('ideas') },
    { key: 'group', icon: 'tab-members', label: t('tab.group'), tone: 'squad', color: th.squad, transform: true, onPress: () => go('group') },
    ...(isLeader ? [{ key: 'ai', icon: 'tab-plan' as IconName, label: t('plan.ai.title'), tone: 'peach' as Tone, color: th.peach, onPress: () => setAi(true) }] : []),
    ...(isLeader && planned > 0 ? [{ key: 'clear', icon: 'tab-ideas' as IconName, label: t('plan.clearAll'), tone: 'peach' as Tone, color: th.peach, onPress: () => setAsk(true) }] : []),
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
                <Text weight={800} size={TYPE.body} numberOfLines={1} style={{ color: th.onTint }}>{b.label}</Text>
              </View>
              {b.badge ? (
                <View accessible accessibilityLabel={String(b.badge)} style={{ position: 'absolute', top: 10, right: 10, minWidth: 28, height: 28, borderRadius: 14, paddingHorizontal: 8, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' }}>
                  <Text plain weight={800} size={14} style={{ color: '#2B2118', lineHeight: 18 }}>{b.badge}</Text>
                </View>
              ) : null}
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
