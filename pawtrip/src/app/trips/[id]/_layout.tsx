import { Tabs, router, useLocalSearchParams, usePathname } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, View, useWindowDimensions } from 'react-native';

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
import { TripProvider } from '@/features/trip/TripContext';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { clearContainerOrigin, isTransforming, runContainerReturn, setContainerTransformTarget, type TransformKey } from '@/lib/container-transform';
import { goBack } from '@/lib/nav';

// no tab bar: the plan page carries the sections as boxes (phone), the desktop shell has them as a column

export default function TripLayout() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useT();
  const th = useTheme();
  const { wide, medium } = useLayout();
  const [headerW, setHeaderW] = useState(0);
  const [facesOpen, setFacesOpen] = useState(false); // the opened face group replaces the title
  const [titleFade] = useState(() => new Animated.Value(1));
  useTripRealtime(id);
  const q = useTrip(id);
  const pathname = usePathname();
  const win = useWindowDimensions();
  const last = pathname.split('/').filter(Boolean).pop();
  const section: TransformKey = last === 'map' || last === 'ideas' || last === 'group' ? last : 'trip';
  // arriving through a colour expansion: the page is tinted all over, so the shape settles onto the whole window
  useEffect(() => {
    if (isTransforming()) setContainerTransformTarget({ x: 0, y: 0, width: win.width, height: win.height });
    else clearContainerOrigin(section);
  }, [section, win.width, win.height]);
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
          <Icon name="empty-offline" size={72} />
          <Text weight={800} size={18}>
            {t('common.loadFailed')}
          </Text>
          <Button label={t('common.retry')} onPress={() => q.refetch()} style={{ marginTop: 12 }} />
        </Card>
      </Screen>
    );
  }

  const trip = q.data;
  const tint = trip.status === 'active' ? th.softButter : trip.status === 'completed' ? th.sand : th.softLavender; // the same colour as its card
  return (
    <TripProvider trip={trip}>
      <Screen
        nav
        scroll={false}
        bg={tint}
        size={wide ? "full" : "narrow"}
        contentStyle={{ paddingHorizontal: 0 }}
        top={
          <View onLayout={(e) => setHeaderW(Math.round(e.nativeEvent.layout.width))}><Header
            bottomPad={facesOpen ? 26 : 4}
            left={back}
            sideWidth={wide ? 144 : 68}
            title={trip.name}
            titleFade={titleFade}
            onTitlePress={() => setFacesOpen((o) => !o)}
            titleAccessibilityLabel={trip.name}
            right={<TripFaces trip={trip} expandable open={facesOpen} onOpenChange={setFacesOpen} sideWidth={wide ? 144 : 68} headerWidth={headerW || undefined} />}
          /></View>
        }>
        <Tabs tabBar={() => null} screenOptions={{ headerShown: false, tabBarPosition: wide ? 'top' : 'bottom', sceneStyle: { backgroundColor: tint }, animation: 'fade', transitionSpec: { animation: 'timing', config: { duration: 260, easing: Easing.bezier(0.22, 1, 0.36, 1) } } }}>
          <Tabs.Screen name="plan" />
          <Tabs.Screen name="map" />
          <Tabs.Screen name="ideas" />
          <Tabs.Screen name="group" />
        </Tabs>
        <ItemDetailSheet />
        <AddItemSheet />
      </Screen>
    </TripProvider>
  );
}
