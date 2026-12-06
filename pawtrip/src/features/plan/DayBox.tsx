import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Easing, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTabGrow } from '@/components/useTabGrow';
import { WeatherIcon } from '@/features/plan/WeatherIcon';
import { TYPE } from '@/constants/type';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { parseIso, weekdayShort } from '@/lib/dates';
import { tempOut, type DayWx } from '@/lib/weather';

/** Open / closed state of the day box and its 0..1 animation value. */
export function useDayBox(day: number) {
  const [open, setOpen] = useState(false);
  const [e] = useState(() => new Animated.Value(0));
  const { width } = useWindowDimensions();
  const [x] = useState(() => new Animated.Value(0)); // horizontal offset of what belongs to the day: it slides in from the side of the new day
  const prev = useRef(day);
  useEffect(() => {
    if (prev.current === day) return;
    const dir = day > prev.current ? 1 : -1;
    prev.current = day;
    x.setValue(dir * SLIDE);
    // the same motion as the navigation bar's tabs (500 ms, strong ease-out), so changing the day feels like changing a tab
    Animated.timing(x, { toValue: 0, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [day, width, x]);
  useEffect(() => {
    Animated.timing(e, { toValue: open ? 1 : 0, duration: 460, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start();
  }, [open, e]);
  return { open, e, x, width, toggle: () => setOpen((o) => !o) };
}

const R = 26;
/** How far a day's content glides in: a short distance, clipped to its own box, never from off screen. */
export const SLIDE = 48;

/** Style that slides a day's content in from the side (x from useDayBox) and fades it with the distance left. */
export const slideStyle = (x: Animated.Value, _width?: number) => ({ opacity: x.interpolate({ inputRange: [-SLIDE, 0, SLIDE], outputRange: [0, 1, 0] }), transform: [{ translateX: x }] });

/** The box's header: the day's weather and date, ‹ › to change day, and a chevron. It is pinned: tapping it opens or folds the timeline. */
export function DayHeader({ iso, wx, unit, color, boxRef, open, e, x, width, toggle, onPrev, onNext }: { color: string; boxRef?: (el: ComponentRef<typeof View> | null) => void; iso: string; wx: DayWx | undefined; unit: 'C' | 'F'; open: boolean; e: Animated.Value; x: Animated.Value; width: number; toggle: () => void; onPrev?: () => void; onNext?: () => void }) {
  const th = useTheme();
  const { t, locale } = useT();
  const d = parseIso(iso);
  const arrow = (glyph: string, on: (() => void) | undefined, label: string) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={!on} onPress={on} hitSlop={6} style={{ width: 36, height: 40, alignItems: 'center', justifyContent: 'center', opacity: on ? 1 : 0.25 }}>
      <Text plain size={26} weight={800} style={{ color: th.onTint, lineHeight: 28 }}>{glyph}</Text>
    </Pressable>
  );
  return (
    <View ref={boxRef} collapsable={false} style={{ backgroundColor: th.bg, paddingTop: 8 }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={open ? t('plan.fold') : t('plan.unfold')} onPress={toggle}
        style={{ backgroundColor: color, borderTopLeftRadius: R, borderTopRightRadius: R, borderBottomLeftRadius: open ? R : 0, borderBottomRightRadius: open ? R : 0, paddingHorizontal: 10, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {arrow('‹', onPrev, t('plan.previousDates'))}
        <View style={{ flex: 1, overflow: 'hidden' }}><Animated.View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }, slideStyle(x, width)]}>
          {wx ? <WeatherIcon icon={wx.icon} size={42} /> : null}
          <View>
            <Text weight={800} size={TYPE.box} style={{ color: th.onTint }}>{`${weekdayShort(iso, locale)} ${d.getMonth() + 1}/${d.getDate()}`}</Text>
            {wx ? <Text plain weight={700} size={13} style={{ color: th.onTint, opacity: 0.75 }}>{tempOut(wx.hi, unit)}° / {tempOut(wx.lo, unit)}°</Text> : null}
          </View>
        </Animated.View></View>
        {arrow('›', onNext, t('plan.nextDates'))}
        <Animated.View style={{ transform: [{ rotate: e.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}>
          <Text plain size={18} weight={800} style={{ color: th.onTint }}>⌄</Text>
        </Animated.View>
      </Pressable>
    </View>
  );
}

/** The window onto the day: folded it is a to-do list (`list`), opened it becomes the whole-day timeline (`grid`). */
export function DayWindow({ e, x, width, open, toggle, grid, list, px, label, closedH }: { closedH: number; e: Animated.Value; x: Animated.Value; width: number; open: boolean; toggle: () => void; grid: ReactNode; list: ReactNode; px: number; label: string }) {
  const th = useTheme();
  // the folded height follows the to-do list; when a day with more or fewer lines comes in, it glides there instead of jumping
  const [ch] = useState(() => new Animated.Value(closedH));
  useEffect(() => {
    Animated.timing(ch, { toValue: closedH, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [closedH, ch]);
  const [full] = useState(() => new Animated.Value(px + 34));
  useEffect(() => { full.setValue(px + 34); }, [px, full]);
  // folding or unfolding: the content goes away, the box squashes down to a thin strip, then opens out again showing the other view
  const FLAT = 6;
  const [shown, setShown] = useState(open); // the view the box currently holds (it changes while the box is flat)
  const [sq] = useState(() => new Animated.Value(1)); // 1 normal, 0 squashed flat
  const first = useRef(true);
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (hold.current) clearTimeout(hold.current); // toggled again while flat: start over from the latest state
    Animated.timing(sq, { toValue: 0, duration: 240, easing: Easing.in(Easing.cubic), useNativeDriver: false }).start(({ finished }) => {
      if (!finished) return;
      hold.current = setTimeout(() => { // stay flat for a moment, then open out slowly
        setShown(open);
        Animated.timing(sq, { toValue: 1, duration: 750, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
      }, 380);
    });
  }, [open, sq]);
  const height = Animated.add(FLAT, Animated.multiply(sq, Animated.add(shown ? full : ch, -FLAT)));
  const show = { opacity: sq.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 0, 1], extrapolate: 'clamp' }) }; // gone early in the squash, back late in the unfold
  return (
    <Animated.View style={{ height, overflow: 'hidden', backgroundColor: th.card, paddingHorizontal: 16, paddingTop: 12 }}>
      <Animated.View pointerEvents={shown ? 'auto' : 'none'} style={show}><Animated.View style={slideStyle(x, width)}>{shown ? grid : null}</Animated.View></Animated.View>
      <Animated.View pointerEvents={shown ? 'none' : 'auto'} style={[{ position: 'absolute', left: 16, right: 16, top: 12, bottom: 0 }, show]}>{!shown ? list : null}</Animated.View>
      {shown ? null : <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={toggle} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 28 }} />}
    </Animated.View>
  );
}

/** The days under the box: they fill the strip's width, three at a time (fewer days share it); swipe for more, the edges fade where there are more days beyond. */
export function DayStrip({ days, day, setDay, weather, unit, color }: { color: string; days: string[]; day: number; setDay: (i: number) => void; weather: Record<string, DayWx> | undefined; unit: 'C' | 'F' }) {
  const th = useTheme();
  const [w, setW] = useState(0);
  const [off, setOff] = useState(0);
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const GAP = 8;
  const PAD = 12;
  const shown = Math.min(3, Math.max(1, days.length));
  const cw = w > 0 ? (w - 2 * PAD - (shown - 1) * GAP) / shown : 54;
  const step = cw + GAP;
  const content = days.length * cw + (days.length - 1) * GAP + 2 * PAD;
  const more = days.length > shown;
  // keep the chosen day in view: centred when there is room
  useEffect(() => {
    if (!more || w === 0) return;
    ref.current?.scrollTo({ x: Math.max(0, Math.min(content - w, day * step - (w - cw) / 2 + PAD)), animated: true });
  }, [day, more, w, step, cw, content]);
  const fade = (side: 'left' | 'right', on: boolean) => on ? (
    <View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, [side]: 0, width: 44, flexDirection: side === 'left' ? 'row' : 'row-reverse' }}>
      {[0.85, 0.65, 0.45, 0.25, 0.1].map((o, i) => <View key={i} style={{ flex: 1, backgroundColor: th.card, opacity: o }} />)}
    </View>
  ) : null;
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ backgroundColor: th.card, borderBottomLeftRadius: R, borderBottomRightRadius: R, paddingBottom: 12, paddingTop: 4, overflow: 'hidden' }}>
      <ScrollView ref={ref} horizontal scrollEnabled={more} showsHorizontalScrollIndicator={false} snapToInterval={more ? step : undefined} decelerationRate="fast" scrollEventThrottle={32}
        onScroll={(e) => setOff(e.nativeEvent.contentOffset.x)} contentContainerStyle={{ gap: GAP, paddingHorizontal: PAD }}>
        {days.map((iso, i) => <DayChip key={iso} width={cw} color={color} iso={iso} on={i === day} dw={weather?.[iso]} unit={unit} onPress={() => setDay(i)} />)}
      </ScrollView>
      {fade('left', more && off > 2)}
      {fade('right', more && off < content - w - 2)}
    </View>
  );
}

/** One day in the strip: the selected one is wider (like the navigation bar) and a little larger. */
function DayChip({ iso, on, dw, unit, onPress, color, width }: { width: number; color: string; iso: string; on: boolean; dw: DayWx | undefined; unit: 'C' | 'F'; onPress: () => void }) {
  const th = useTheme();
  const { locale } = useT();
  const { p, scale } = useTabGrow(on, `day:${iso}`);
  const d = parseIso(iso);
  return (
    <Animated.View style={{ width, transform: [{ scale }] }}>
      <Pressable onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: on }} style={{ flex: 1, paddingVertical: 6, borderRadius: 16, alignItems: 'center' }}>
        <Animated.View style={{ ...StyleAbsolute, borderRadius: 16, backgroundColor: p.interpolate({ inputRange: [0, 1], outputRange: [th.bg, color] }) }} />
        <Text size={11} weight={800} color={on ? 'text' : 'muted'}>{weekdayShort(iso, locale)}</Text>
        <Text plain size={15} weight={800} color="text">{`${d.getMonth() + 1}/${d.getDate()}`}</Text>
        {dw ? <WeatherIcon icon={dw.icon} size={16} /> : null}
        {dw ? <Text plain size={10} weight={700} color={on ? 'text' : 'muted'}>{tempOut(dw.hi, unit)}°</Text> : null}
      </Pressable>
    </Animated.View>
  );
}
const StyleAbsolute = { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 } as const;
