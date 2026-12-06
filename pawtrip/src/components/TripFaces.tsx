import { useEffect, useRef, useState, type ComponentRef, type RefObject } from 'react';
import { Animated, Easing, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';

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
export function TripFaces({ trip, size, max, expandable, open, onOpenChange, sideWidth = 68, headerWidth, headerRef, bare }: { headerRef?: RefObject<ComponentRef<typeof View> | null>; /** folded: draw nothing (another button sits there); the title still opens the faces */ bare?: boolean; trip: Source; size?: number; max?: number; expandable?: boolean; open?: boolean; onOpenChange?: (open: boolean) => void; sideWidth?: number; headerWidth?: number }) {
  const { t } = useT();
  const th = useTheme();
  const { wide } = useLayout();
  const { width } = useWindowDimensions();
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
        <View key={f.key} style={{ marginLeft: i === 0 ? 0 : !f.person && shown[i - 1].person ? 10 : overlap }}>{face(f, SIZE)}</View>
      ))}
      {more > 0 ? (
        <View style={{ marginLeft: overlap, width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor: th.line, borderWidth: 1.5, borderColor: th.sticker, alignItems: 'center', justifyContent: 'center' }}>
          <Text size={10} weight={800} style={{ lineHeight: 12 }}>+{more}</Text>
        </View>
      ) : null}
    </View>
  );
  if (!expandable) return row;

  return <FaceGroup faces={faces} size={SIZE} open={!!open} onToggle={() => onOpenChange?.(!open)} room={headerWidth ? headerWidth - sideWidth - 24 : Math.min(width - 32 - sideWidth - 8, 560)} centerRoom={headerWidth ? headerWidth - 2 * sideWidth : undefined} headerWidth={headerWidth} headerRef={headerRef} face={face} bare={!!bare} />;
}

const CELL = 56; // widest a face's cell ever gets (its name, shortened with … beyond this)
const MIN_CELL = 44; // narrowest before the row scrolls instead
const STEP_MS = 40; // between one face and the next
const OPEN_MS = 400; // spreading out is a little slower
const MOVE_MS = 280; // folding back
/** How long until the last face is back in the stack (the title fades in after that). */
export const foldMs = (count: number) => Math.max(0, count - 1) * STEP_MS + MOVE_MS;
const dur = (v: Animated.Value, to: number, ms: number, delay: number, easing = Easing.out(Easing.cubic)) =>
  Animated.timing(v, { toValue: to, duration: ms, delay, easing, useNativeDriver: false }).start();

/** One face of the group: slides between its spot in the folded stack and its spot in the opened row; its name pops in below. */
function FaceCell({ f, i, count, open, size, cell, foldedLeft, openLeft, face, ghost, bare }: { bare: boolean; ghost: boolean; f: Face; i: number; count: number; open: boolean; size: number; cell: number; foldedLeft: number; openLeft: number; face: (f: Face, s: number) => React.ReactNode }) {
  const [p] = useState(() => new Animated.Value(0)); // 0 folded, 1 opened
  const [n] = useState(() => new Animated.Value(0)); // the name
  useEffect(() => {
    if (open) {
      dur(p, 1, OPEN_MS, (count - 1 - i) * STEP_MS); // spreads out to the left, the one next to the stack first
      dur(n, 1, 260, OPEN_MS * 0.6 + (count - 1 - i) * STEP_MS, Easing.out(Easing.back(2)));
    } else {
      dur(n, 0, 120, 0, Easing.in(Easing.quad));
      dur(p, 0, MOVE_MS, i * STEP_MS, Easing.inOut(Easing.cubic)); // folds back from the left, one after the other
    }
  }, [open, i, count, p, n]);
  const hidden = foldedLeft < 0; // faces beyond the stack wait behind the "+N" circle
  return (
    <Animated.View
      pointerEvents={open ? 'auto' : 'none'}
      style={{ position: 'absolute', top: 0, width: size, height: size, zIndex: i, left: p.interpolate({ inputRange: [0, 1], outputRange: [hidden ? -foldedLeft - 1 : foldedLeft, openLeft] }), opacity: bare ? p.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, ghost ? 0 : 1] }) : ghost ? p.interpolate({ inputRange: [0, 0.3, 1], outputRange: [hidden ? 0 : 1, 0, 0] }) : hidden ? p.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 1, 1] }) : 1 }}>
      {face(f, size)}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', top: size + 3, left: -(cell - size) / 2, width: cell, alignItems: 'center', opacity: n, transform: [{ scale: n.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }, { translateY: n.interpolate({ inputRange: [0, 1], outputRange: [-4, 0] }) }] }}>
        <Text plain weight={700} size={11} numberOfLines={1}>{f.name ?? ''}</Text>
      </Animated.View>
    </Animated.View>
  );
}

/** At most two faces and a "+N" circle; opened, the faces spread to the left in one row (replacing the title), each with its name. */
function FaceGroup({ faces, size, open, onToggle, room, centerRoom, headerWidth, headerRef, face, bare }: { headerRef?: RefObject<ComponentRef<typeof View> | null>; centerRoom?: number; bare: boolean; faces: Face[]; size: number; open: boolean; onToggle: () => void; room: number; headerWidth?: number; face: (f: Face, s: number) => React.ReactNode }) {
  const th = useTheme();
  const { t } = useT();
  const [q] = useState(() => new Animated.Value(1)); // the "+N" circle
  const count = faces.length;
  const shown = Math.min(count, 2);
  const more = count - shown;
  const overlap = -Math.round(size * 0.28);
  const slots = shown + (more > 0 ? 1 : 0);
  const groupW = slots * size + (slots - 1) * overlap;
  // one cell per face: as wide as the longest name needs (no more), squeezed toward MIN_CELL before anything scrolls
  const natural = Math.max(size + 6, Math.min(CELL, Math.ceil(Math.max(...faces.map((f) => [...(f.name ?? '')].reduce((w, ch) => w + (ch.charCodeAt(0) > 0x2e80 ? 11 : 6.3), 0))) + 8)));
  const fit = centerRoom ?? room; // squeeze to the centred space first, so the row stays centred
  const cell = count * natural <= fit ? natural : Math.max(Math.min(natural, Math.floor(fit / Math.max(count, 1))), Math.min(natural, MIN_CELL));
  const overflow = count * cell > room; // still too many: the opened row scrolls sideways
  const [o] = useState(() => new Animated.Value(0)); // the scrolling row
  useEffect(() => {
    if (open) dur(q, 0, 140, 0, Easing.in(Easing.quad));
    else dur(q, 1, 200, count * STEP_MS + MOVE_MS * 0.6);
  }, [open, count, q]);
  useEffect(() => {
    if (open) dur(o, 1, 220, 180);
    else dur(o, 0, 100, 0);
  }, [open, o]);
  // where the header's middle is, measured from this group's left edge (the opened row takes the title's place, centred on the header)
  const me = useRef<ComponentRef<typeof View>>(null);
  const [mid, setMid] = useState<number | null>(null);
  useEffect(() => {
    if (!open) return;
    const h = headerRef?.current;
    if (!me.current || !h) return;
    me.current.measureInWindow((x) => h.measureInWindow((hx, _y, hw) => setMid(hx + hw / 2 - x)));
  }, [open, headerWidth, headerRef]);
  const slotLeft = (k: number) => k * (size + overlap);
  // centred in the header while it fits between the two side buttons; wider than that it sits against the right edge and grows to the left
  const rowStart = headerWidth && count * cell <= (centerRoom ?? 0) ? (mid ?? groupW + 16 - headerWidth / 2) - (count * cell) / 2 : groupW + 8 - count * cell;
  const scrollLeft = groupW + 8 - room;
  return (
    <Pressable
      ref={me}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      accessibilityLabel={`${t('people', { n: faces.filter((f) => f.person).length })} · ${t('dogs', { n: faces.filter((f) => !f.person).length })}`}
      onPress={onToggle}
      hitSlop={6}
      pointerEvents={bare && !open ? 'none' : 'auto'}
      style={{ width: groupW, height: size, flexShrink: 0, zIndex: open ? 50 : 0 }}>
      {faces.map((f, i) => (
        <FaceCell key={f.key} f={f} i={i} count={count} open={open} size={size} cell={cell} face={face} ghost={overflow} bare={bare}
          foldedLeft={i < shown ? slotLeft(i) : -slotLeft(shown) - 1}
          openLeft={rowStart + i * cell + (cell - size) / 2} />
      ))}
      {overflow ? (
        <Animated.View pointerEvents={open ? 'auto' : 'none'} style={{ position: 'absolute', top: 0, left: scrollLeft, width: room, height: size + 22, opacity: o, zIndex: 20 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 2 }}>
            {faces.map((f) => (
              <View key={f.key} style={{ width: cell, alignItems: 'center', gap: 3 }}>
                {face(f, size)}
                <Text plain weight={700} size={11} numberOfLines={1} style={{ maxWidth: cell - 4 }}>{f.name ?? ''}</Text>
              </View>
            ))}
          </ScrollView>
        </Animated.View>
      ) : null}
      {more > 0 ? (
        <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, left: slotLeft(shown), width: size, height: size, borderRadius: size / 2, backgroundColor: th.line, borderWidth: 1.5, borderColor: th.sticker, alignItems: 'center', justifyContent: 'center', zIndex: 9, opacity: bare ? 0 : q }}>
          <Text plain size={11} weight={800} style={{ lineHeight: 13 }}>+{more}</Text>
        </Animated.View>
      ) : null}
    </Pressable>
  );
}
