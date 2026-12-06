import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { useRemoveAi } from '@/api/items';
import { useScoreItems } from '@/api/ideas';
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
  const { t, lang } = useT();
  const th = useTheme();
  const toast = useToast();
  const { trip, items } = useTripCtx();
  const clear = useRemoveAi(trip.id);
  const score = useScoreItems(trip.id);
  const [ai, setAi] = useState(false);
  const [ask, setAsk] = useState(false);
  const planned = items.filter((i) => isLive(i) && i.ai).length; // what the AI drafted, plan entries and ideas
  const ideas = items.filter((i) => isLive(i) && isIdea(i)); // still waiting to go in the plan
  const go = (name: 'map' | 'ideas' | 'group') => router.navigate({ pathname: `/trips/[id]/${name}`, params: { id: trip.id } });

  const mine = useTripTone(trip.status); // the ideas box wears the trip's colour (like the timeline's header)
  const boxes: { key: string; icon: IconName; label: string; tone: Tone; color: string; transform?: boolean; onPress: () => void }[] = [
    { key: 'map', icon: 'pin-stop', label: t('tab.map'), tone: 'mint', color: th.softMint, transform: true, onPress: () => go('map') },
    { key: 'group', icon: 'tab-members', label: t('tab.group'), tone: 'squad', color: th.squad, transform: true, onPress: () => go('group') },
    ...(true ? [{ key: 'ai', icon: 'tab-plan' as IconName, label: t('plan.ai.title'), tone: 'peach' as Tone, color: th.peach, onPress: () => setAi(true) }] : []),
    ...(items.some((i) => isLive(i) && i.type !== 'stay' && i.type !== 'transit') ? [{ key: 'fit', icon: 'tab-members' as IconName, label: t('fit.check'), tone: 'lime' as Tone, color: th.lime, onPress: () => score.mutate(lang, { onSuccess: (n) => toast(t('fit.checked', { n })), onError: () => toast(t('common.saveFailed')) }) }] : []),
    ...(planned > 0 ? [{ key: 'clear', icon: 'tab-ideas' as IconName, label: t('plan.clearAll'), tone: 'peach' as Tone, color: th.peach, onPress: () => setAsk(true) }] : []),
  ];
  const { col: w, row: h } = bentoUnits(width - 32); // the same 1×1 as the circle and home pages
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: BENTO_GAP, marginTop: 20 }}>
      {/* ideas: 2×1, every idea as a plain line (its name only) */}
      <TransformBox tkey="ideas" color={mine.color} width={2 * w + BENTO_GAP} height={h}>
        {(open) => (
          <Tile index={0} width={2 * w + BENTO_GAP} height={h} tone={mine.tone} accessibilityLabel={t('tab.ideas')} onPress={() => open(() => go('ideas'))}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14 }}>
              <View style={{ alignItems: 'center', gap: 4, width: 72 }}>
                <Icon name="tab-ideas" size={40} />
                <Text weight={800} size={TYPE.meta} numberOfLines={1} style={{ color: th.onTint }}>{t('tab.ideas')}</Text>
              </View>
              {ideas.length === 0 ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Icon name="mascot-ideas" size={Math.min(88, h - 24)} /></View> : <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={false} style={{ flex: 1, maxHeight: h - 24 }} contentContainerStyle={{ gap: 6, paddingVertical: 2 }}>
                {ideas.map((i) => (
                  <View key={i.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: th.line }} />
                    <Text weight={800} size={TYPE.body} numberOfLines={1} style={{ flex: 1, color: th.onTint }}>{i.title}</Text>
                  </View>
                ))}
              </ScrollView>}
            </View>
          </Tile>
        )}
      </TransformBox>
      {boxes.map((b, i) => (
        <TransformBox key={b.key} tkey={b.transform ? (b.key as 'map' | 'group') : undefined} color={b.color} width={w} height={h}>
          {(open) => (
            <Tile index={i + 1} width={w} height={h} tone={b.tone} accessibilityLabel={b.label} onPress={b.transform ? () => open(b.onPress) : b.onPress}>
              <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 8 }}>
                <Icon name={b.icon} size={40} />
                <Text weight={800} size={TYPE.body} numberOfLines={1} style={{ color: th.onTint }}>{b.label}</Text>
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
