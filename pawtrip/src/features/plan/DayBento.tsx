import { router } from 'expo-router';
import { View } from 'react-native';

import { TripFaces } from '@/components/TripFaces';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { BENTO_GAP, Tile } from '@/features/circle/Bento';
import { useTripCtx } from '@/features/trip/TripContext';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { tempOut, type DayWx } from '@/lib/weather';

import { CatIcon } from './CatIcon';
import { WeatherIcon } from './WeatherIcon';
import { aloneIssues, conflictsOf, type ItemView } from './model';

const H = 92;

/** Phone: the day at a glance as a row of bento tiles above the timeline: weather, who goes, where we sleep, and what needs
 *  attention (only when something does). The timeline itself stays a timeline. */
export function DayBento({ width, wx, unit, stays, dayList }: { width: number; wx: DayWx | undefined; unit: 'C' | 'F'; stays: ItemView[]; dayList: ItemView[] }) {
  const { t } = useT();
  const th = useTheme();
  const { trip, items, dogs, openItem } = useTripCtx();
  const problems = dayList.filter((i) => conflictsOf(i, items).length > 0 || aloneIssues(i, dogs).length > 0);
  const stay = stays[0];
  const tiles: { key: string; node: (w: number, i: number) => React.ReactNode }[] = [];
  if (wx) {
    tiles.push({ key: 'wx', node: (w, i) => (
      <Tile key="wx" index={i} width={w} height={H} tone="tint">
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
          <WeatherIcon icon={wx.icon} size={34} />
          <Text plain weight={800} size={14} style={{ color: th.onTint }}>{tempOut(wx.hi, unit)}° / {tempOut(wx.lo, unit)}°</Text>
        </View>
      </Tile>
    ) });
  }
  tiles.push({ key: 'who', node: (w, i) => (
    <Tile key="who" index={i} width={w} height={H} tone="apricot" accessibilityLabel={t('tab.group')} onPress={() => router.navigate({ pathname: '/trips/[id]/group', params: { id: trip.id } })}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><TripFaces trip={trip} size={30} max={3} /></View>
    </Tile>
  ) });
  if (stay) {
    tiles.push({ key: 'stay', node: (w, i) => (
      <Tile key="stay" index={i} width={w} height={H} tone="sand" accessibilityLabel={stay.title} onPress={() => openItem(stay.id)}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 8 }}>
          <CatIcon cat="stay" size={32} />
          <Text weight={800} size={12} numberOfLines={2} style={{ color: th.onTint, textAlign: 'center' }}>{stay.title}</Text>
        </View>
      </Tile>
    ) });
  }
  if (problems.length > 0) {
    tiles.push({ key: 'alert', node: (w, i) => (
      <Tile key="alert" index={i} width={w} height={H} tone="peach" accessibilityLabel={t('plan.alerts', { n: problems.length })} onPress={() => openItem(problems[0].id)}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 }}>
          <Icon name="ui-warning" size={32} />
          <Text plain weight={800} size={16} style={{ color: th.onTint }}>{problems.length}</Text>
        </View>
      </Tile>
    ) });
  }
  const w = Math.max(0, (width - 32 - BENTO_GAP * (tiles.length - 1)) / tiles.length);
  return <View style={{ flexDirection: 'row', gap: BENTO_GAP, marginTop: 8 }}>{tiles.map((x, i) => x.node(w, i))}</View>;
}
