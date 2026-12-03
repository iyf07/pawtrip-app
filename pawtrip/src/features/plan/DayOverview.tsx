import { router } from 'expo-router';
import { View } from 'react-native';

import { TripFaces } from '@/components/TripFaces';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { BENTO_GAP, Tile } from '@/features/circle/Bento';
import { useTripCtx } from '@/features/trip/TripContext';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';

import { CatIcon } from './CatIcon';
import { aloneIssues, conflictsOf, type ItemView } from './model';
import { PlanMenu } from './PlanActions';

const H = 72;

/** Phone: the day at a glance, above the timeline and scrolling away with it (only the day strip stays pinned): who goes, where
 *  we sleep, and what needs attention (only when something does). All tiles share one shape: a symbol on the left, one line
 *  or two on the right. The weather is not repeated here: it already sits on the day strip. */
export function DayOverview({ width, stays, dayList }: { width: number; stays: ItemView[]; dayList: ItemView[] }) {
  const { t } = useT();
  const th = useTheme();
  const { trip, items, dogs, openItem, isLeader } = useTripCtx();
  const problems = dayList.filter((i) => conflictsOf(i, items).length > 0 || aloneIssues(i, dogs).length > 0);
  const stay = stays[0];
  const body = (symbol: React.ReactNode, text: React.ReactNode) => (
    <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14 }}>
      {symbol}
      <View style={{ flex: 1, minWidth: 0 }}>{text}</View>
    </View>
  );
  const line = (s: string, bold = true) => <Text weight={bold ? 800 : 600} size={13} numberOfLines={2} style={{ color: th.onTint }}>{s}</Text>;

  const tiles: { key: string; node: (w: number, i: number) => React.ReactNode }[] = [
    { key: 'who', node: (w, i) => (
      <Tile key="who" index={i} width={w} height={H} tone="apricot" accessibilityLabel={t('tab.group')} onPress={() => router.navigate({ pathname: '/trips/[id]/group', params: { id: trip.id } })}>
        {body(<TripFaces trip={trip} size={30} max={2} />, line(`${t('people', { n: trip.trip_members.length })} · ${t('dogs', { n: trip.trip_dogs.length })}`))}
      </Tile>
    ) },
  ];
  if (stay) {
    tiles.push({ key: 'stay', node: (w, i) => (
      <Tile key="stay" index={i} width={w} height={H} tone="sand" accessibilityLabel={stay.title} onPress={() => openItem(stay.id)}>
        {body(<CatIcon cat="stay" size={32} />, line(stay.title))}
      </Tile>
    ) });
  }
  if (problems.length > 0) {
    tiles.push({ key: 'alert', node: (w, i) => (
      <Tile key="alert" index={i} width={w} height={H} tone="peach" accessibilityLabel={t('plan.alerts', { n: problems.length })} onPress={() => openItem(problems[0].id)}>
        {body(<Icon name="ui-warning" size={32} />, <Text plain weight={800} size={22} style={{ color: th.onTint }}>{problems.length}</Text>)}
      </Tile>
    ) });
  }

  const inner = Math.max(0, width - 32);
  const half = Math.max(0, (inner - BENTO_GAP) / 2);
  // two per row; a tile that is alone in its row takes the whole row
  const rows: typeof tiles[] = [];
  for (let k = 0; k < tiles.length; k += 2) rows.push(tiles.slice(k, k + 2));
  let n = 0;
  return (
    <View style={{ gap: BENTO_GAP, marginTop: 6 }}>
      {isLeader ? <PlanMenu /> : null}
      {rows.map((r, ri) => (
        <View key={ri} style={{ flexDirection: 'row', gap: BENTO_GAP }}>{r.map((x) => x.node(r.length === 1 ? inner : half, n++))}</View>
      ))}
    </View>
  );
}
