import { Tabs, router, useLocalSearchParams, usePathname } from 'expo-router';
import { useEffect, useState, type ComponentRef } from 'react';
import { Animated, Easing, View } from 'react-native';

import { useTrip, useTripRealtime } from '@/api/trips';
import { TripFaces, foldMs } from '@/components/TripFaces';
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
import { RoundButton } from '@/features/circle/Bento';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { clearContainerOrigin, isTransforming, runContainerReturn, setContainerTransformTarget, type TransformKey } from '@/lib/container-transform';
import { goBack } from '@/lib/nav';
import { datesLabel } from '@/lib/dates';
import { cityState } from '@/lib/place';

// no tab bar: the plan page carries the sections as boxes (phone), the desktop shell has them as a column

/** The ideas page's plus, in the header where the faces sit on the other pages. */
function IdeasAdd({ status }: { status: string }) {
  const { t } = useT();
  const { addItem } = useTripCtx();
  const tone = useTripTone(status);
  return <RoundButton tone={tone.tone} label={t('add.newIdea')} onPress={() => addItem({ origin: 'idea' })} />;
}

export default function TripLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, locale } = useT();
  const th = useTheme();
  const { wide, medium } = useLayout();
  const [headerW, setHeaderW] = useState(0);
  const [facesOpen, setFacesOpen] = useState(false); // the opened face group replaces the title
  const [titleFade] = useState(() => new Animated.Value(1));
  useTripRealtime(id);
  const q = useTrip(id);
  const pathname = usePathname();
    const last = pathname.split('/').filter(Boolean).pop();
  const section: TransformKey = last === 'map' || last === 'ideas' || last === 'group' ? last : 'trip';
  const [body, setBody] = useState<ComponentRef<typeof View> | null>(null);
  // arriving through a colour expansion: the shape settles onto the page body (and a return grows from it)
  useEffect(() => {
    if (!isTransforming()) { clearContainerOrigin(section); return; }
    if (section === 'trip') return; // the plan page reports its own timeline box as the target
    const id = setInterval(() => {
      body?.measureInWindow((x, y, w, h) => { if (w > 0 && h > 0) { setContainerTransformTarget({ x, y, width: w, height: h }); clearInterval(id); } });
    }, 40);
    return () => clearInterval(id);
  }, [section, body]);
  const faceCount = (q.data?.trip_members.length ?? 0) + (q.data?.trip_dogs.length ?? 0);
  useEffect(() => {
    // out at once when the faces open; back in only after the last face has folded into the stack
    Animated.timing(titleFade, { toValue: facesOpen ? 0 : 1, duration: facesOpen ? 160 : 260, delay: facesOpen ? 0 : foldMs(faceCount), easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  }, [facesOpen, faceCount, titleFade]);

  // the long label would squeeze the trip name on a phone
  const back = <BackButton label={t(medium ? 'nav.backTrips' : 'nav.backTripsShort')} onPress={() => (section === 'trip' ? runContainerReturn('trip', goBack) : runContainerReturn(section, () => router.navigate({ pathname: '/trips/[id]/plan', params: { id } })))} />;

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
          <View onLayout={(e) => setHeaderW(Math.round(e.nativeEvent.layout.width))}><Header
            bottomPad={4}
            left={back}
            sideWidth={wide ? 144 : 68}
            title={t(last === 'map' ? 'tab.map' : last === 'ideas' ? 'tab.ideas' : last === 'group' ? 'tab.group' : 'shell.trips')}
            subtitleNode={<View style={{ alignItems: 'center' }}>
              <Text weight={700} size={13} color="muted" numberOfLines={1}>{`${trip.name} · ${datesLabel(trip.start_date, trip.end_date, locale)}`}</Text>
              {cityState(trip.place) ? <Text weight={700} size={13} color="muted" numberOfLines={1}>{cityState(trip.place)}</Text> : null}
            </View>}
            titleFade={titleFade}
            onTitlePress={() => setFacesOpen((o) => !o)}
            titleAccessibilityLabel={trip.name}
            right={
              <View>
                <TripFaces trip={trip} expandable open={facesOpen} onOpenChange={setFacesOpen} sideWidth={wide ? 144 : 68} headerWidth={headerW || undefined} bare={last === 'ideas'} />
                {last === 'ideas' && !facesOpen ? <View style={{ position: 'absolute', right: 0, top: -6 }}><IdeasAdd status={trip.status} /></View> : null}
              </View>
            }
          /></View>
        }>
        <View ref={setBody} collapsable={false} style={{ flex: 1 }}>
        <Tabs tabBar={() => null} screenOptions={{ headerShown: false, tabBarPosition: wide ? 'top' : 'bottom', sceneStyle: { backgroundColor: th.bg }, animation: 'fade', transitionSpec: { animation: 'timing', config: { duration: 260, easing: Easing.bezier(0.22, 1, 0.36, 1) } } }}>
          <Tabs.Screen name="plan" />
          <Tabs.Screen name="map" />
          <Tabs.Screen name="ideas" />
          <Tabs.Screen name="group" />
        </Tabs>
        </View>
        <ItemDetailSheet />
        <AddItemSheet />
      </Screen>
    </TripProvider>
  );
}
