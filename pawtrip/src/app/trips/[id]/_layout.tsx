import { Tabs, router, useLocalSearchParams, usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Easing, View } from 'react-native';

import { useTrip, useTripRealtime } from '@/api/trips';
import { HeaderTitle } from '@/features/trip/HeaderTitle';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { BackButton, Header, Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useLayout } from '@/hooks/use-layout';
import { AddItemSheet } from '@/features/plan/AddItemSheet';
import { ItemDetailSheet } from '@/features/plan/ItemDetailSheet';
import { TripProvider, useTripCtx } from '@/features/trip/TripContext';
import { useTripTone } from '@/features/trip/tone';
import { useIdeaEdit, setIdeaEdit } from '@/features/plan/ideaEdit';
import { RoundButton } from '@/features/circle/Bento';
import { setPackingAdd } from '@/features/packing/packingUi';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { clearContainerOrigin, isTransforming, runContainerReturn, type TransformKey } from '@/lib/container-transform';
import { goBack } from '@/lib/nav';
import { datesLabel } from '@/lib/dates';
import { cityState } from '@/lib/place';

// no tab bar: the plan page carries the sections as boxes (phone), the desktop shell has them as a column

/** The plan and ideas pages' edit pencil (select mode) and plus (new idea), at the header's right. */
function IdeasAdd({ status }: { status: string }) {
  const { t } = useT();
  const { addItem } = useTripCtx();
  const tone = useTripTone(status);
  const edit = useIdeaEdit();
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <RoundButton tone={tone.tone} icon={edit ? 'ui-save' : 'ui-pencil'} label={edit ? t('family.done') : t('ideas.edit')} onPress={() => setIdeaEdit(!edit)} />
      <RoundButton tone={tone.tone} label={t('add.newIdea')} onPress={() => addItem({ origin: 'idea' })} />
    </View>
  );
}

/** The packing page's pencil (edit names, remove) and plus (add an item). */
function PackingActions({ status }: { status: string }) {
  const { t } = useT();
  const tone = useTripTone(status);
  const edit = useIdeaEdit();
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      <RoundButton tone={tone.tone} icon={edit ? 'ui-save' : 'ui-pencil'} label={edit ? t('family.done') : t('ideas.edit')} onPress={() => setIdeaEdit(!edit)} />
      <RoundButton tone={tone.tone} label={t('packing.add')} onPress={() => setPackingAdd(true)} />
    </View>
  );
}

export default function TripLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, locale } = useT();
  const th = useTheme();
  const { wide, medium } = useLayout();
  const [facesPage, setFacesPage] = useState<string | undefined>(); // the page whose title the faces have taken (each page starts with its title)
  useTripRealtime(id);
  const q = useTrip(id);
  const pathname = usePathname();
    const last = pathname.split('/').filter(Boolean).pop();
  const section: TransformKey = last === 'map' || last === 'ideas' || last === 'group' || last === 'packing' ? last : 'trip';
  // the pages report their own matching box (members card, ideas card, map) for the colour shape to settle onto
  useEffect(() => { if (!isTransforming()) clearContainerOrigin(section); }, [section]);
  useEffect(() => { setIdeaEdit(false); }, [last]); // each page starts with the title and out of select mode

  // the long label would squeeze the trip name on a phone
  const back = <BackButton label={t(medium ? 'nav.backTrips' : 'nav.backTripsShort')} onPress={() => (last === 'packing' ? router.navigate({ pathname: '/trips/[id]/plan', params: { id } }) : section === 'trip' ? runContainerReturn('trip', goBack) : runContainerReturn(section, () => router.navigate({ pathname: '/trips/[id]/plan', params: { id } })))} />;

  if (q.isPending) {
    return (
      <Screen nav scroll={false} top={<Header left={back} />}>
        <View style={{ paddingHorizontal: 16 }}>
          <PageSkeleton cards={3} />
        </View>
      </Screen>
    );
  }
  if (q.isError) {
    return (
      <Screen nav scroll={false} top={<Header left={back} />}>
        <Card style={{ alignItems: 'center', marginTop: 24 }}>
          <Icon name="mascot-offline" size={72} />
          <Text weight={800} size={18}>
            {t('common.loadFailed')}
          </Text>
          <Button label={t('common.retry')} onPress={() => q.refetch()} style={{ marginTop: 12 }} />
        </Card>
      </Screen>
    );
  }

  const trip = q.data;
  return (
    <TripProvider trip={trip}>
      <Screen
        nav
        scroll={false}
        size={wide ? "full" : "narrow"}
        contentStyle={{ paddingHorizontal: 0 }}
        top={
          <Header
            bottomPad={4}
            left={back}
            sideWidth={wide ? 144 : 68}
            center={<HeaderTitle trip={trip} title={t(last === 'map' ? 'tab.map' : last === 'ideas' ? 'tab.ideas' : last === 'group' ? 'tab.group' : last === 'packing' ? 'packing.title' : 'shell.trips')} lines={[`${trip.name} · ${datesLabel(trip.start_date, trip.end_date, locale)}`, ...(cityState(trip.place) ? [cityState(trip.place)] : [])]} open={facesPage === last} onToggle={() => setFacesPage((p) => (p === last ? undefined : last))} accessibilityLabel={trip.name} />}
            right={last === 'plan' || last === 'ideas' ? <IdeasAdd status={trip.status} /> : last === 'packing' ? <PackingActions status={trip.status} /> : undefined}
          />
        }>
        <View style={{ flex: 1 }}>
        <Tabs tabBar={() => null} screenOptions={{ headerShown: false, tabBarPosition: wide ? 'top' : 'bottom', sceneStyle: { backgroundColor: th.bg }, animation: 'fade', transitionSpec: { animation: 'timing', config: { duration: 260, easing: Easing.bezier(0.22, 1, 0.36, 1) } } }}>
          <Tabs.Screen name="plan" />
          <Tabs.Screen name="map" />
          <Tabs.Screen name="ideas" />
          <Tabs.Screen name="group" />
          <Tabs.Screen name="packing" />
        </Tabs>
        </View>
        <ItemDetailSheet />
        <AddItemSheet />
      </Screen>
    </TripProvider>
  );
}
