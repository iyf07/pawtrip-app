import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { useDeleteTrip, useLeaveTrip, useTrips, type TripListItem } from '@/api/trips';
import { AvatarStack, DogStack } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { Header, Screen } from '@/components/ui/Screen';
import { ConfirmSheet, Sheet } from '@/components/ui/Sheet';
import { SwipeRow } from '@/components/ui/SwipeRow';
import { Text } from '@/components/ui/Text';
import { BENTO_GAP, BENTO_RADIUS, BentoAction, RoundButton, Tile, type Tone } from '@/features/circle/Bento';
import { TYPE } from '@/constants/type';
import { useTheme } from '@/hooks/use-theme';
import { useLayout } from '@/hooks/use-layout';
import { useT } from '@/i18n';
import { datesLabel } from '@/lib/dates';
import { TransformBox } from '@/lib/container-transform';
import { cityState } from '@/lib/place';

const tone = (status: string): Tone => (status === 'active' ? 'butter' : status === 'completed' ? 'sand' : 'lavender');

/** The trips page, a bento box: every trip a card coloured by its state and the new / join actions. */
export default function Trips() {
  const { t, locale } = useT();
  const th = useTheme();
  const { userId } = useAuth();
  const trips = useTrips();
  const del = useDeleteTrip();
  const leave = useLeaveTrip();
  const [askTrip, setAskTrip] = useState<TripListItem | null>(null);
  const [width, setWidth] = useState(0);
  const [all, setAll] = useState(false);
  const [menu, setMenu] = useState(false);
  const mineTrip = askTrip?.creator_id === userId;
  const list = trips.data ?? [];
  const { wide } = useLayout();
  // the same box as the home and circle pages: a quarter of the wide column (half on a phone)
  const col = wide ? Math.max(0, Math.round((width - 3 * BENTO_GAP) / 4)) : Math.max(0, (width - BENTO_GAP) / 2);
  const rowH = wide ? Math.round(col * 0.9) : Math.round(col * 0.95);
  const bigW = wide ? col * 2 + BENTO_GAP : width;

  const tripColor = (status: string) => (status === 'active' ? th.softButter : status === 'completed' ? th.sand : th.softLavender);
  const card = (trip: TripListItem, i: number, w: number, h: number) => {
    const done = trip.status === 'completed';
    return (
      <SwipeRow key={trip.id} radius={BENTO_RADIUS} onTrigger={() => setAskTrip(trip)}>
        <TransformBox tkey="trip" color={tripColor(trip.status)}>
          {(open) => (
        <Tile index={i} width={w} height={h} tone={tone(trip.status)} onPress={() => open(() => router.push({ pathname: '/trips/[id]/plan', params: { id: trip.id } }))} accessibilityLabel={trip.name}>
          <View style={{ flex: 1, padding: 16, justifyContent: 'space-between', opacity: done ? 0.75 : 1 }}>
            <Text weight={700} size={TYPE.body} numberOfLines={1} style={{ color: th.onTint }}>{datesLabel(trip.start_date, trip.end_date, locale)}</Text>
            <View style={{ gap: 4 }}>
              <Text weight={800} size={TYPE.box} numberOfLines={2} style={{ color: th.onTint }}>{trip.name}</Text>
              {cityState(trip.place) ? <Text weight={700} size={TYPE.body} numberOfLines={1} style={{ color: th.onTint, opacity: 0.7 }}>{cityState(trip.place)}</Text> : null}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, rowGap: 4 }}>
              <AvatarStack size={24} max={5} people={trip.trip_members.map((m) => ({ id: m.user_id, name: m.profiles?.display_name, url: m.profiles?.avatar_url }))} />
              <DogStack size={24} max={5} dogs={trip.trip_dogs.flatMap((d) => (d.dogs ? [{ id: d.dog_id, url: d.dogs.photo_url }] : []))} />
            </View>
          </View>
        </Tile>
          )}
        </TransformBox>
      </SwipeRow>
    );
  };

  // a long list does not push the actions off the page: the first five are cards, the rest sit behind one "more" card
  const SHOWN = 5;
  const first = list[0];
  const rest = list.slice(1, SHOWN);
  const hidden = list.slice(SHOWN);
  const grid = (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ gap: BENTO_GAP }}>
      {width > 0 ? (
        list.length === 0 ? (
          <EmptyState icon="mascot-trips" size={132} title={t('trips.emptyTitle')} />
        ) : (
          <>
            {wide ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: BENTO_GAP }}>{first ? card(first, 0, bigW, rowH) : null}{rest.map((x, i) => card(x, i + 1, col, rowH))}</View>
            ) : (
              <>
                {first ? card(first, 0, width, rowH) : null}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: BENTO_GAP }}>{rest.map((x, i) => card(x, i + 1, col, rowH))}</View>
              </>
            )}
            {hidden.length > 0 ? (
              <Tile index={6} width={width} height={64} onPress={() => setAll(true)} accessibilityLabel={t('trips.more')}>
                <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18 }}>
                  <Text weight={800} size={15}>{t('trips.more')} · {hidden.length}</Text>
                  <Text plain size={22} color="muted" weight={800}>›</Text>
                </View>
              </Tile>
            ) : null}
          </>
        )
      ) : null}
    </View>
  );

  return (
    <Screen nav size={wide ? 'wide' : 'narrow'} top={<Header title={t('trips.title')} right={<RoundButton tone="lavender" label={t('trips.new')} onPress={() => setMenu(true)} />} />}>
      {trips.isPending ? <PageSkeleton cards={3} /> : trips.isError ? (
        <View style={{ alignItems: 'center', gap: 12, marginTop: 24 }}><Icon name="mascot-offline" size={110} /><Text weight={800} size={18}>{t('common.loadFailed')}</Text><Button label={t('common.retry')} onPress={() => trips.refetch()} /></View>
      ) : (
        <View style={{ marginTop: 8, gap: BENTO_GAP }}>
          {grid}
        </View>
      )}
      <Sheet visible={menu} onClose={() => setMenu(false)}>
        <View style={{ flexDirection: 'row', gap: BENTO_GAP }}>
          <BentoAction icon={<Icon name="nav-trips" size={56} />} label={t('trips.new')} onPress={() => { setMenu(false); router.push('/trips/new'); }} />
          <BentoAction icon={<Icon name="ui-key" size={56} />} label={t('trips.joinShort')} onPress={() => { setMenu(false); router.push('/join'); }} />
        </View>
      </Sheet>
      <Sheet visible={all} tall onClose={() => setAll(false)}>
        <Text weight={800} size={22} style={{ textAlign: 'center' }}>{t('trips.title')}</Text>
        <View style={{ marginTop: 12 }}>
          {list.map((x, i) => (
            <Pressable key={x.id} onPress={() => { setAll(false); router.push({ pathname: '/trips/[id]/plan', params: { id: x.id } }); }} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: i ? 1.5 : 0, borderStyle: 'dashed', borderColor: th.line }}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text display weight={800} size={TYPE.body} numberOfLines={1}>{x.name}</Text>
                <Text weight={700} size={12} color="muted" numberOfLines={1}>{datesLabel(x.start_date, x.end_date, locale)}</Text>
              </View>
              <Text plain size={22} color="muted" weight={800}>›</Text>
            </Pressable>
          ))}
        </View>
      </Sheet>
      <ConfirmSheet visible={askTrip !== null} title={t(mineTrip ? 'delete.title' : 'leave.title')} body={mineTrip ? t('delete.body', { name: askTrip?.name ?? '' }) : t('leave.body')} confirmLabel={t(mineTrip ? 'group.delete' : 'leave.yes')} danger
        onConfirm={() => { const x = askTrip; setAskTrip(null); if (x) (mineTrip ? del : leave).mutate(x.id); }} onClose={() => setAskTrip(null)} />
    </Screen>
  );
}
