import { useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';

import { Avatar, DogAvatar } from '@/components/ui/Avatar';
import { Text } from '@/components/ui/Text';
import { useLayout } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';

type Face = { key: string; name?: string | null; person?: { id: string; url?: string | null }; dogUrl?: string | null };

type Source = {
  trip_members: { user_id: string; profiles: { display_name: string; avatar_url: string | null } | null }[];
  trip_dogs: { dog_id: string; dogs: { photo_url: string | null; name?: string } | null }[];
};

const MAX = 4;

/** Everyone on the trip as ONE row of overlapping avatars (people first, then dogs); extra faces collapse into "+N".
 *  `expandable`: tap the row and a panel with every face and its name opens over the title; tap again and it folds back. */
export function TripFaces({ trip, size, max, expandable }: { trip: Source; size?: number; max?: number; expandable?: boolean }) {
  const { t } = useT();
  const th = useTheme();
  const { wide } = useLayout();
  const { width } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const SIZE = size ?? (wide ? 38 : 26); // bigger on a desktop screen
  const overlap = -Math.round(SIZE * 0.28);

  const faces: Face[] = [
    ...trip.trip_members.map((m) => ({ key: `p-${m.user_id}`, name: m.profiles?.display_name, person: { id: m.user_id, url: m.profiles?.avatar_url } })),
    ...trip.trip_dogs.flatMap((d) => (d.dogs ? [{ key: `d-${d.dog_id}`, name: d.dogs.name, dogUrl: d.dogs.photo_url }] : [])),
  ];
  const maxFaces = max ?? (wide ? MAX : 3);
  const shown = faces.length > maxFaces ? faces.slice(0, maxFaces - 1) : faces;
  const more = faces.length - shown.length;
  const face = (f: Face, s: number) => (f.person ? <Avatar id={f.person.id} name={f.name} url={f.person.url} size={s} border={2} /> : <DogAvatar url={f.dogUrl} size={s} border={2} />);

  const row = (
    <View
      accessibilityLabel={`${t('people', { n: trip.trip_members.length })} · ${t('dogs', { n: trip.trip_dogs.length })}`}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {shown.map((f, i) => (
        <View key={f.key} style={{ marginLeft: i === 0 ? 0 : overlap }}>{face(f, SIZE)}</View>
      ))}
      {more > 0 ? (
        <View style={{ marginLeft: overlap, width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor: th.line, borderWidth: 1.5, borderColor: th.sticker, alignItems: 'center', justifyContent: 'center' }}>
          <Text size={10} weight={800} style={{ lineHeight: 12 }}>+{more}</Text>
        </View>
      ) : null}
    </View>
  );
  if (!expandable) return row;

  return (
    <View style={{ flexShrink: 0, zIndex: open ? 50 : 0 }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen((o) => !o)} hitSlop={6}>{row}</Pressable>
      {open ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => setOpen(false)}
          style={{ position: 'absolute', top: -6, right: -6, width: Math.min(width - 24, 460), maxWidth: width - 24, padding: 12, borderRadius: 20, backgroundColor: th.card, borderWidth: 2, borderColor: th.line, boxShadow: `0 12px 28px -12px ${th.shadow}`, flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'flex-end' }}>
          {faces.map((f) => (
            <View key={f.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: '100%' }}>
              {face(f, 34)}
              <Text weight={700} numberOfLines={1} style={{ flexShrink: 1 }}>{f.name ?? ''}</Text>
            </View>
          ))}
        </Pressable>
      ) : null}
    </View>
  );
}
