import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Pressable, ScrollView, View } from 'react-native';

import { Avatar, DogAvatar } from '@/components/ui/Avatar';
import { Text } from '@/components/ui/Text';
import { TYPE } from '@/constants/type';
import { useLayout } from '@/hooks/use-layout';
import { useT } from '@/i18n';

type Source = {
  trip_members: { user_id: string; profiles: { display_name: string; avatar_url: string | null } | null }[];
  trip_dogs: { dog_id: string; dogs: { photo_url: string | null; name?: string } | null }[];
};

const FACE = 34;

/** One piece that rises in from below and leaves upward; `delay` staggers the pieces. */
function Rise({ on, i, children }: { on: boolean; i: number; children: ReactNode }) {
  const [v] = useState(() => new Animated.Value(on ? 0 : 1)); // 0 shown, 1 waiting below, -1 gone above
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (on) {
      v.setValue(1);
      Animated.timing(v, { toValue: 0, duration: 340, delay: 120 + i * 70, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    } else {
      Animated.timing(v, { toValue: -1, duration: 200, delay: i * 40, easing: Easing.in(Easing.quad), useNativeDriver: false }).start();
    }
  }, [on, i, v]);
  return (
    <Animated.View style={{ opacity: v.interpolate({ inputRange: [-1, 0, 1], outputRange: [0, 1, 0] }), transform: [{ translateY: v.interpolate({ inputRange: [-1, 0, 1], outputRange: [-16, 0, 20] }) }] }}>
      {children}
    </Animated.View>
  );
}

const fill = { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' } as const;

/** The trip header's middle: the trip's lines (title, name · dates, place); tap and they rise away while everyone on the trip rises in, one by one, in a row with names; tap again to swap back. */
export function HeaderTitle({ trip, title, lines, open, onToggle, accessibilityLabel }: { trip: Source; title: string; lines: string[]; open: boolean; onToggle: () => void; accessibilityLabel: string }) {
  const { wide } = useLayout();
  const { t } = useT();
  const [w, setW] = useState(0);
  const H = (wide ? 44 : 40) + lines.length * 19 + 6; // room for the title and every line under it, none cut off
  const faces = [
    ...trip.trip_members.map((m) => ({ key: `p-${m.user_id}`, name: m.profiles?.display_name ?? '', person: { id: m.user_id, url: m.profiles?.avatar_url } })),
    ...trip.trip_dogs.flatMap((d) => (d.dogs ? [{ key: `d-${d.dog_id}`, name: d.dogs.name ?? '', dogUrl: d.dogs.photo_url }] : [])),
  ];
  const cell = w > 0 ? Math.max(44, Math.min(60, Math.floor(w / Math.max(faces.length, 1)))) : 56; // dense, centred; scrolls only when they cannot fit
  return (
    <Pressable
      onPress={onToggle}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      accessibilityLabel={`${accessibilityLabel} · ${t('people', { n: trip.trip_members.length })} · ${t('dogs', { n: trip.trip_dogs.length })}`}
      style={{ flex: 1, height: H, overflow: 'hidden' }}>
      <View pointerEvents="none" style={fill}>
        <Rise on={!open} i={0}><Text weight={800} size={wide ? TYPE.pageWide : TYPE.page} numberOfLines={1}>{title}</Text></Rise>
        {lines.map((l, k) => <Rise key={k} on={!open} i={k + 1}><Text weight={700} size={13} color="muted" numberOfLines={1}>{l}</Text></Rise>)}
      </View>
      <View pointerEvents={open ? 'auto' : 'none'} style={fill}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, width: '100%' }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center' }}>
          {faces.map((f, i) => (
            <View key={f.key} style={{ width: cell, alignItems: 'center' }}>
              <Rise on={open} i={i}>
                <View style={{ alignItems: 'center', gap: 3 }}>
                  {'person' in f && f.person ? <Avatar id={f.person.id} name={f.name} url={f.person.url} size={FACE} border={2} /> : <DogAvatar url={'dogUrl' in f ? f.dogUrl : null} size={FACE} border={2} />}
                  <Text plain weight={700} size={11} numberOfLines={1} style={{ maxWidth: cell - 2 }}>{f.name}</Text>
                </View>
              </Rise>
            </View>
          ))}
        </ScrollView>
      </View>
    </Pressable>
  );
}
