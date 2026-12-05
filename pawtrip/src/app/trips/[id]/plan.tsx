import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Animated, Easing, PanResponder, Platform, Pressable, ScrollView, View } from 'react-native';

import { usePatchItem } from '@/api/items';
import { useSettings } from '@/api/profile';
import { TripMap } from '@/components/TripMap';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';
import { Meta, Text } from '@/components/ui/Text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Icon } from '@/components/ui/Icon';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { WeatherIcon } from '@/features/plan/WeatherIcon';
import { useLayout } from '@/hooks/use-layout';
import { useTimeFmt } from '@/hooks/use-prefs';
import { useCatColors, useTheme } from '@/hooks/use-theme';
import { FacePile } from '@/features/plan/FacePile';
import { aloneIssues, conflictsOf, dogMode, layoutDay, timeFields, type ItemView } from '@/features/plan/model';
import { ItemDetailPanel } from '@/features/plan/ItemDetailSheet';
import { CatIcon } from '@/features/plan/CatIcon';
import { useDayMap } from '@/features/plan/useDayMap';
import { TabBody, useTripCtx } from '@/features/trip/TripContext';
import { useT } from '@/i18n';
import { parseIso, todayIso, weekdayShort } from '@/lib/dates';
import { tempOut, useWeather } from '@/lib/weather';
import { Reveal } from '@/components/ui/Reveal';
import { PlanActions } from '@/features/plan/PlanActions';
import { DayHeader, DayStrip, DayWindow, useDayBox } from '@/features/plan/DayBox';
import { PlanBoxes } from '@/features/plan/PlanBoxes';
import { BENTO_GAP, bentoUnits } from '@/features/circle/Bento';
import { useTripTone } from '@/features/trip/tone';
import { isTransforming, setContainerTransformTarget } from '@/lib/container-transform';
import { RefreshScroll } from '@/components/ui/RefreshScroll';

const PX = 96; // pixels per hour: the whole day, opened scrolled to the morning
const GUTTER = 46;

export default function Plan() {
  const { t, locale } = useT();
  const { wide, width } = useLayout();
  const dark = useColorScheme() === 'dark';
  const { fmtMin, hourLabel } = useTimeFmt();
  const th = useTheme();
  const [dragRange, setDragRange] = useState<{ id: string; start: number; end: number } | null>(null); // the entry being dragged: the others make way
  const { trip, days, day, setDay, itemsLoading, itemsError, refetchItems, addItem, openItem, openItemId } = useTripCtx();
  // desktop: the map can be folded away; the right half then shows only the open entry's detail, or nothing (calendar fills the width)
  const [mapOpen, setMapOpen] = useState(() => width >= 1300);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const dayScroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [dayWidth, setDayWidth] = useState(0);
  const [dayContentWidth, setDayContentWidth] = useState(0);
  const [dayOffset, setDayOffset] = useState(0);
  const canScrollDays = dayContentWidth > dayWidth + 1;

  const { dayList, stays, line, travelTo, pins, center } = useDayMap();
  const layout = layoutDay(dayList);

  // weather + sun for the selected day
  const settings = useSettings();
  const unit = settings.data?.temp_unit === 'C' ? 'C' : 'F';
  const weather = useWeather(trip, days);
  const wx = weather.data?.[days[day]];

  // open scrolled to the first item of the day (or 7 AM)
  const firstStart = dayList.length ? Math.min(...dayList.map((i) => i.start!)) : 7 * 60;
  useEffect(() => {
    const id = setTimeout(() => scroller.current?.scrollTo({ y: Math.max(0, (firstStart / 60 - 0.5) * PX), animated: false }), 50);
    return () => clearTimeout(id);
  }, [day, firstStart, itemsLoading]);

  const grid = (
      <View style={{ height: 24 * PX + 10 }}>
        {Array.from({ length: 25 }, (_, h) => (
          <View key={h} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: h * PX, height: 0, borderTopWidth: 1, borderColor: th.line }}>
            <Text size={12} weight={800} color="muted" style={{ position: 'absolute', top: -10, left: 0, width: 42, backgroundColor: th.bg, lineHeight: 20 }}>
              {hourLabel(h)}
            </Text>
            {wx?.hours?.[h] ? (
              <View style={{ position: 'absolute', top: 12, left: 0, width: 42, flexDirection: 'row', alignItems: 'center', gap: 1 }}>
                <WeatherIcon icon={wx.hours[h].icon} size={15} />
                <Text size={11} weight={700} color="muted" style={{ lineHeight: 15 }}>
                  {tempOut(wx.hours[h].temp, unit)}°
                </Text>
              </View>
            ) : null}
          </View>
        ))}
        {/* tap empty time to add */}
        <Pressable
          accessibilityLabel={t('plan.addAt', { time: '' })}
          onPress={(e) => {
            // locationY is missing on some touch events; fall back to the pointer position, then to 10 AM
            const ne = e.nativeEvent as unknown as { locationY?: number; clientY?: number; touches?: { clientY: number }[]; changedTouches?: { clientY: number }[] };
            let y = ne.locationY;
            if (!Number.isFinite(y)) {
              const rect = (e.currentTarget as unknown as { getBoundingClientRect?: () => { top: number } }).getBoundingClientRect?.();
              const cy = ne.clientY ?? ne.touches?.[0]?.clientY ?? ne.changedTouches?.[0]?.clientY;
              y = rect && Number.isFinite(cy) ? (cy as number) - rect.top : 10 * PX;
            }
            const raw = Math.floor((((y as number) / PX) * 60) / 30) * 30;
            const start = Math.max(0, Math.min(Number.isFinite(raw) ? raw : 600, 23 * 60));
            addItem({ origin: 'plan', day, start, end: Math.min(start + 60, 1440) });
          }}
          style={{ position: 'absolute', left: GUTTER, right: 0, top: 0, bottom: 0 }}
        />
        {wx?.rise != null && wx?.set != null ? (
          <>
            <View pointerEvents="none" style={{ position: 'absolute', left: GUTTER, right: 0, top: 0, height: wx.rise * (PX / 60), backgroundColor: th.night, borderRadius: 6 }} />
            <View pointerEvents="none" style={{ position: 'absolute', left: GUTTER, right: 0, top: wx.set * (PX / 60), bottom: 0, backgroundColor: th.night, borderRadius: 6 }} />
            {([['rise', wx.rise, th.sun], ['set', wx.set, th.sunset]] as const).map(([k, m, color]) => (
              <View key={k} pointerEvents="none" style={{ position: 'absolute', left: GUTTER, right: 0, top: m * (PX / 60), height: 0, borderTopWidth: 1.5, borderColor: color }}>
                <View style={{ position: 'absolute', left: 6, top: -10, paddingHorizontal: 8, height: 20, justifyContent: 'center', borderRadius: 10, backgroundColor: th.bg, borderWidth: 1.5, borderColor: color }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                    <Icon name={k === 'rise' ? 'wx-sunrise' : 'wx-sunset'} size={16} />
                    <Text size={11} weight={700} style={{ color, lineHeight: 14 }}>
                      {t(`sun.${k}`)} {fmtMin(m)}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </>
        ) : null}
        <View pointerEvents="box-none" style={{ position: 'absolute', left: GUTTER, right: 0, top: 0, bottom: 0 }}>
          {dayList.map((it, bi) => (
            <Block key={it.id} index={bi} item={it} col={layout[it.id].col} n={layout[it.id].n} travel={travelTo[it.id]} drag={dragRange} setDrag={setDragRange} />
          ))}
        </View>
      </View>
  );

  // phone: the day is one box (weather + one hour of the timeline, tap to open the whole day), the rest sits below as 1×1 boxes
  const box = useDayBox(day);
  const tone = useTripTone(trip.status);
  // the timeline box is 2 wide × 3 tall of the same bento unit; its header and the day strip take what they need, the window gets the rest
  const boxH = 3 * bentoUnits(width - 32).row + 2 * BENTO_GAP;
  const closedH = Math.max(PX / 2, boxH - 70 - 96);
  const [boxEl, setBoxEl] = useState<ComponentRef<typeof View> | null>(null);
  useEffect(() => {
    if (!boxEl || !isTransforming()) return; // arrived through the trip card's colour: it settles onto this box
    const id = setInterval(() => {
      boxEl.measureInWindow((x, y, w) => { if (w > 0) { setContainerTransformTarget({ x, y: y + 8, width: w, height: boxH }); clearInterval(id); } });
    }, 40);
    return () => clearInterval(id);
  }, [boxEl, boxH]);
  const [today] = useState(() => todayIso());
  const [nowMin] = useState(() => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); });
  const timed = [...dayList].sort((a, b) => a.start! - b.start!);
  // today: the entry under way, else the next one; any other day: the earliest
  const focusMin = days[day] === today ? (timed.find((i) => i.end! > nowMin)?.start ?? timed[timed.length - 1]?.start ?? nowMin) : (timed[0]?.start ?? 9 * 60);
  const startHour = Math.min(22, Math.max(0, Math.floor(focusMin / 60)));
  const toggleBox = () => { box.toggle(); scroller.current?.scrollTo({ y: box.open ? 0 : Math.max(0, (focusMin / 60 - 0.5) * PX), animated: true }); };
  const phone = (
    <View style={{ flex: 1 }}>
      <RefreshScroll ref={scroller} style={{ flex: 1 }} stickyHeaderIndices={[0]} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <DayHeader color={tone.color} boxRef={setBoxEl} iso={days[day]} wx={wx} unit={unit} open={box.open} e={box.e} x={box.x} width={box.width} toggle={toggleBox} onPrev={day > 0 ? () => setDay(day - 1) : undefined} onNext={day < days.length - 1 ? () => setDay(day + 1) : undefined} />
        {itemsLoading ? <PageSkeleton cards={2} /> : itemsError ? (
          <Card style={{ alignItems: 'center', marginTop: 16 }}>
            <Icon name="empty-offline" size={96} />
            <Text weight={800}>{t('common.loadFailed')}</Text>
            <Button label={t('common.retry')} small onPress={refetchItems} style={{ marginTop: 8 }} />
          </Card>
        ) : <DayWindow e={box.e} x={box.x} width={box.width} open={box.open} toggle={toggleBox} grid={grid} px={PX} startHour={startHour} label={t('plan.unfold')} closedH={closedH} />}
        <DayStrip color={tone.color} days={days} day={day} setDay={setDay} weather={weather.data} unit={unit} />
        <PlanBoxes width={width} />
      </RefreshScroll>
    </View>
  );

  const timeline = (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 16 }}>
        <PlanActions />
        {wide ? null : (
        <View style={{ marginHorizontal: -16 }}>
        <ScrollView ref={dayScroller} horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}
          onLayout={(e) => setDayWidth(e.nativeEvent.layout.width)} onContentSizeChange={(w) => setDayContentWidth(w)}
          onScroll={(e) => setDayOffset(e.nativeEvent.contentOffset.x)} scrollEventThrottle={32}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 }}>
          {days.map((iso, i) => {
            const on = i === day;
            const dw = weather.data?.[iso];
            const d = parseIso(iso);
            return (
              <Pressable
                key={iso}
                onPress={() => setDay(i)}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={{
                  minWidth: 64,
                  paddingVertical: 6,
                  paddingHorizontal: 12,
                  borderRadius: 18,
                  alignItems: 'center',
                  backgroundColor: on ? th.gold : th.card,
                  borderWidth: on ? 4 : 2,
                  borderColor: on ? th.sticker : th.line,
                  boxShadow: on ? `0 2px 6px -1px ${th.shadow}` : undefined,
                }}>
                <Text size={11} weight={800} color={on ? 'onGold' : 'muted'}>
                  {weekdayShort(iso, locale)}
                </Text>
                <Text plain size={16} weight={800} color={on ? 'onGold' : 'text'}>
                  {`${d.getMonth() + 1}/${d.getDate()}`}
                </Text>
                {dw ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 3 }}>
                    <WeatherIcon icon={dw.icon} size={18} />
                    <Text size={11} weight={700} color={on ? 'onGold' : 'muted'}>
                      {tempOut(dw.hi, unit)}°/{tempOut(dw.lo, unit)}°
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>
        {canScrollDays && dayOffset > 1 ? <Pressable accessibilityRole="button" accessibilityLabel={t('plan.previousDates')} onPress={() => dayScroller.current?.scrollTo({ x: Math.max(0, dayOffset - dayWidth * 0.7), animated: true })}
          style={{ position: 'absolute', left: 2, top: '35%', width: 28, height: 36, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: th.card, borderWidth: 2, borderColor: th.line }}><Text plain size={22} weight={800}>‹</Text></Pressable> : null}
        {canScrollDays && dayOffset + dayWidth < dayContentWidth - 1 ? <Pressable accessibilityRole="button" accessibilityLabel={t('plan.nextDates')} onPress={() => dayScroller.current?.scrollTo({ x: dayOffset + dayWidth * 0.7, animated: true })}
          style={{ position: 'absolute', right: 2, top: '35%', width: 28, height: 36, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: th.card, borderWidth: 2, borderColor: th.line }}><Text plain size={22} weight={800}>›</Text></Pressable> : null}
        </View>
        )}

        {!itemsLoading && !itemsError ? stays.map((s) => <StayStrip key={s.id} item={s} />) : null}
      </View>
      <TabBody innerRef={scroller}>
        {itemsLoading ? (
          <PageSkeleton cards={2} />
        ) : itemsError ? (
          <Card style={{ alignItems: 'center', marginTop: 16 }}>
            <Icon name="empty-offline" size={96} />
            <Text weight={800}>{t('common.loadFailed')}</Text>
            <Button label={t('common.retry')} small onPress={refetchItems} style={{ marginTop: 8 }} />
          </Card>
        ) : (
          <>
            <View style={{ marginTop: 14 }}>{grid}</View>
          </>
        )}
      </TabBody>

      <Pressable
        onPress={() => addItem({ origin: 'plan', day, start: 600, end: 660 })}
        accessibilityLabel={t('add.title')}
        style={{
          position: 'absolute',
          right: 16,
          bottom: 16,
          width: 62,
          height: 62,
          borderRadius: 31,
          backgroundColor: th.gold,
          borderWidth: 5,
          borderColor: th.sticker,
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 6px 14px -4px ${th.shadow}`,
        }}>
        <Text plain size={32} weight={800} color="onGold" style={{ lineHeight: 36 }}>
          +
        </Text>
      </Pressable>
    </View>
  );

  if (!wide) return phone;

  // desktop: dates | timeline | map (with the entry's detail underneath once one is opened)
  const dateColumn = (
    <ScrollView style={{ width: 120, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingVertical: 8, paddingLeft: 12 }} showsVerticalScrollIndicator={false}>
      {days.map((iso, i) => {
        const on = i === day;
        const dw = weather.data?.[iso];
        const d = parseIso(iso);
        return (
          <Pressable
            key={iso}
            onPress={() => setDay(i)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={{
              paddingVertical: 8,
              borderRadius: 16,
              alignItems: 'center',
              backgroundColor: on ? th.gold : th.card,
              borderWidth: on ? 4 : 2,
              borderColor: on ? th.sticker : th.line,
              boxShadow: on ? `0 2px 6px -1px ${th.shadow}` : undefined,
            }}>
            <Text size={11} weight={800} color={on ? 'onGold' : 'muted'}>
              {weekdayShort(iso, locale)}
            </Text>
            <Text plain size={20} weight={800} color={on ? 'onGold' : 'text'}>
              {`${d.getMonth() + 1}/${d.getDate()}`}
            </Text>
            {dw ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 3 }}>
                <WeatherIcon icon={dw.icon} size={18} />
                <Text size={11} weight={700} color={on ? 'onGold' : 'muted'}>
                  {tempOut(dw.hi, unit)}°/{tempOut(dw.lo, unit)}°
                </Text>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );

  const frame = { borderRadius: 18, overflow: 'hidden', borderWidth: 2, borderColor: th.line } as const;
  const showRight = mapOpen || !!openItemId;
  return (
    <View style={{ flex: 1, flexDirection: 'row', paddingRight: 16, paddingBottom: 16 }}>
      {dateColumn}
      <View style={{ flex: 1, minWidth: 380, maxWidth: showRight ? 540 : undefined, marginLeft: 12 }}>{timeline}</View>
      <View style={{ width: 28, alignItems: 'center', justifyContent: 'center' }}>
        <Pressable
          onPress={() => setMapOpen((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={mapOpen ? t('map.hide') : t('map.show')}
          // @ts-expect-error web-only tooltip
          title={mapOpen ? t('map.hide') : t('map.show')}
          hitSlop={8}
          style={{ width: 26, height: 56, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: th.card, borderWidth: 2, borderColor: th.line, opacity: mapOpen ? 1 : 0.7 }}>
          <Text plain size={14} weight={800} color="muted">
            {mapOpen ? '▸' : '◂'}
          </Text>
          <Icon name="empty-map" size={18} />
        </Pressable>
      </View>
      {showRight ? (
        <View style={{ flex: 1.2, minWidth: 0, gap: 12 }}>
          {mapOpen ? (
            <View style={{ flex: 1, position: 'relative', ...frame }}>
              <TripMap pins={pins} line={line} center={center} dark={dark} onPin={openItem} height="100%" />
            </View>
          ) : null}
          {openItemId ? (
            <View style={{ flex: mapOpen ? 1.5 : 1, ...frame }}>
              <ItemDetailPanel />
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function StayStrip({ item }: { item: ItemView }) {
  const { t, locale } = useT();
  const th = useTheme();
  const c = useCatColors('stay');
  const { openItem, days } = useTripCtx();
  const label = `${weekdayShort(days[item.stayFrom!], locale)} → ${weekdayShort(days[item.stayTo ?? item.stayFrom!], locale)}`;
  return (
    <Pressable
      onPress={() => openItem(item.id)}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 12,
        padding: 10,
        borderRadius: 10,
        backgroundColor: item.confirmed ? c.tint : th.card,
        borderLeftWidth: 5,
        borderLeftColor: c.c,
        borderWidth: item.confirmed ? 0 : 2,
        borderStyle: item.confirmed ? 'solid' : 'dashed',
        borderColor: c.c,
      }}>
      <CatIcon cat="stay" size={22} />
      <Text weight={800} size={14} style={{ flex: 1 }} numberOfLines={1}>
        {item.title}
      </Text>
      <Meta>
        {item.confirmed ? '' : `${t('st.idea')} · `}
        {label}
      </Meta>
    </Pressable>
  );
}

const SNAP = 15; // minutes

type DragRange = { id: string; start: number; end: number } | null;
const HOLD_MS = 400; // press and hold this long to lift an entry

function Block({ item, col, n, travel, index, drag, setDrag }: { item: ItemView; col: number; n: number; travel?: number; index: number; drag: DragRange; setDrag: (d: DragRange) => void }) {
  const { t } = useT();
  const { fmtMin, fmtRange } = useTimeFmt();
  const th = useTheme();
  const toast = useToast();
  const c = useCatColors(item.cat);
  const { trip, days, items, dogs, openItem, isLeader } = useTripCtx();
  const patch = usePatchItem(trip.id);

  // drag the grip on the right edge to move the entry in time (confirmed entries: leader only)
  const canDrag = !item.confirmed || isLeader;
  const [dragMin, setDragMin] = useState<number | null>(null); // minutes moved while dragging
  const [movedTo, setMovedTo] = useState<number | null>(null); // new start, kept until the saved value arrives
  const dur = item.end! - item.start!;
  const start = dragMin != null ? item.start! + dragMin : (movedTo ?? item.start!);
  const live = useRef({ start: item.start!, dur, dayIdx: item.day });
  const touchedGrip = useRef(false); // a drag (or a long press) must not also open the entry
  const [lifted, setLifted] = useState(false);
  const [lift] = useState(() => new Animated.Value(0)); // 0..1: scale 1.05 and a deeper shadow
  const [ty] = useState(() => new Animated.Value(0)); // finger offset in px while dragging, springs to 0 on release
  const [push] = useState(() => new Animated.Value(0)); // px this entry steps aside for the one being dragged
  useEffect(() => {
    live.current = { start: item.start!, dur, dayIdx: item.day };
  });
  const clamp = (dy: number) => {
    const { start: s0, dur: d0 } = live.current;
    const m = Math.round(((dy / PX) * 60) / SNAP) * SNAP;
    return Math.max(-s0, Math.min(m, 1440 - d0 - s0));
  };
  // long press (400 ms) lifts the entry; then it follows the finger and the others make way; release springs it into place
  const hold = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = useRef(false);
  const origin = useRef({ x: 0, y: 0 });
  const moved = useRef(false);
  const grip = useMemo(
    () =>
      // the handlers read `live` only when a touch happens, never during render
      // eslint-disable-next-line react-hooks/refs
      PanResponder.create({
        // capture phase: the Pressable inside would otherwise take the touch first and the hold would never be seen
        onStartShouldSetPanResponderCapture: () => canDrag,
        onMoveShouldSetPanResponderCapture: () => active.current,
        onPanResponderTerminationRequest: () => !active.current,
        onPanResponderGrant: (e) => {
          origin.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
          active.current = false;
          moved.current = false;
          hold.current = setTimeout(() => {
            active.current = true;
            touchedGrip.current = true;
            setLifted(true);
            setDrag({ id: item.id, start: live.current.start, end: live.current.start + live.current.dur });
            Animated.spring(lift, { toValue: 1, useNativeDriver: false, friction: 7, tension: 160 }).start();
          }, HOLD_MS);
        },
        onPanResponderMove: (e, g) => {
          if (Math.hypot(g.dx, g.dy) > 10) moved.current = true;
          if (!active.current) {
            // moved before the hold finished: this is a scroll, not a drag
            if (hold.current && Math.hypot(e.nativeEvent.pageX - origin.current.x, e.nativeEvent.pageY - origin.current.y) > 10) { clearTimeout(hold.current); hold.current = null; }
            return;
          }
          const m = clamp(g.dy);
          ty.setValue(Math.max(-live.current.start, Math.min(((g.dy / PX) * 60), 1440 - live.current.dur - live.current.start)) * (PX / 60));
          setDragMin(m);
          setDrag({ id: item.id, start: live.current.start + m, end: live.current.start + m + live.current.dur });
        },
        onPanResponderRelease: (_e, g) => {
          if (hold.current) { clearTimeout(hold.current); hold.current = null; }
          if (!active.current) { if (!moved.current) openItem(item.id); return; } // a plain tap opens the entry
          active.current = false;
          const m = clamp(g.dy);
          const rawPx = Math.max(-live.current.start, Math.min(((g.dy / PX) * 60), 1440 - live.current.dur - live.current.start)) * (PX / 60);
          const snapPx = m * (PX / 60);
          setDragMin(null);
          setDrag(null);
          setLifted(false);
          setTimeout(() => (touchedGrip.current = false), 300);
          Animated.spring(lift, { toValue: 0, useNativeDriver: false, friction: 8, tension: 140 }).start();
          ty.setValue(rawPx - snapPx); // the entry now sits at its new time; it settles from where the finger left it
          Animated.spring(ty, { toValue: 0, useNativeDriver: false, friction: 7, tension: 150 }).start();
          if (m === 0) return;
          const s = live.current.start + m;
          setMovedTo(s);
          patch.mutate(
            { id: item.id, patch: timeFields(days, live.current.dayIdx, s, s + live.current.dur) },
            { onError: () => toast(t('common.saveFailed')), onSettled: () => setMovedTo(null) },
          );
        },
        onPanResponderTerminate: () => {
          if (hold.current) { clearTimeout(hold.current); hold.current = null; }
          const was = active.current;
          active.current = false;
          setDragMin(null);
          setDrag(null);
          setLifted(false);
          setTimeout(() => (touchedGrip.current = false), 300);
          if (was) { Animated.spring(lift, { toValue: 0, useNativeDriver: false }).start(); Animated.spring(ty, { toValue: 0, useNativeDriver: false }).start(); }
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [item.id, days, canDrag],
  );

  // while a lifted entry is dragged, the page must not scroll under the finger (web)
  useEffect(() => {
    if (!lifted || Platform.OS !== 'web') return;
    const stop = (e: Event) => e.preventDefault();
    document.addEventListener('touchmove', stop, { passive: false });
    return () => document.removeEventListener('touchmove', stop);
  }, [lifted]);

  // make way: an entry that overlaps the dragged one steps aside (180 ms), and comes back when it moves on
  const myStart = item.start!;
  const myEnd = item.end!;
  const aside = (() => {
    if (!drag || drag.id === item.id || drag.end <= myStart || drag.start >= myEnd) return 0;
    const down = drag.end - myStart; // minutes to clear below
    const up = myEnd - drag.start; // minutes to clear above
    return (down <= up ? down : -up) * (PX / 60);
  })();
  useEffect(() => {
    Animated.timing(push, { toValue: aside, duration: 180, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [aside, push]);

  const top = start * (PX / 60);
  const h = Math.max(dur * (PX / 60) - 4, 28);
  const short = h < 52;
  const hasConflict = conflictsOf(item, items).length > 0;
  const hasAlone = aloneIssues(item, dogs).length > 0;
  const withDog = dogs.some((d) => dogMode(item, d.id) === 'with');

  return (
    <Reveal
      index={index}
      style={{
        position: 'absolute',
        top,
        height: h,
        left: `${(col / n) * 100}%`,
        width: `${100 / n}%`,
        paddingLeft: col ? 3 : 0,
        zIndex: lifted ? 10 : 0,
      }}>
    <Animated.View
      {...grip.panHandlers}
      style={{
        flex: 1,
        transform: [{ translateY: Animated.add(ty, push) }, { scale: lift.interpolate({ inputRange: [0, 1], outputRange: [1, 1.05] }) }],
        boxShadow: lift.interpolate({ inputRange: [0, 1], outputRange: ['0px 0px 0px rgba(60,40,20,0)', '0px 14px 28px rgba(60,40,20,0.35)'] }),
        borderRadius: 12,
        ...({ touchAction: lifted ? 'none' : 'pan-y', userSelect: 'none' } as object),
      } as never}>
    <Pressable
      onPress={() => {
        if (!touchedGrip.current) openItem(item.id);
      }}
      accessibilityRole="button"
      accessibilityLabel={`${item.title} ${fmtRange(item.start!, item.end!)}`}
      style={{ flex: 1 }}>
      <View
        style={{
          flex: 1,
          borderRadius: 12,
          overflow: 'hidden',
          backgroundColor: item.confirmed ? c.tint : th.card,
          borderLeftWidth: 5,
          borderLeftColor: c.c,
          borderWidth: item.confirmed ? 0 : 2,
          borderStyle: item.confirmed ? 'solid' : 'dashed',
          borderColor: c.c,
          paddingLeft: 10,
          paddingRight: 10,
          paddingVertical: short ? 2 : 6,
          flexDirection: short ? 'row' : 'column',
          alignItems: short ? 'center' : 'stretch',
          gap: short ? 8 : 1,
        }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1, paddingRight: n > 1 ? 0 : 44 }}>
          <CatIcon cat={item.cat} size={short ? 20 : 24} />
          {!item.confirmed ? <Icon name="tab-ideas" size={18} /> : null}
          <Text weight={item.confirmed ? 800 : 700} size={15} numberOfLines={short ? 1 : 2} style={{ flexShrink: 1 }}>
            {item.title}
          </Text>
        </View>
        <Text size={13} weight={700} color="muted" numberOfLines={1}>
          {short ? fmtMin(start) : fmtRange(start, start + dur)}
          {travel ? ` · ${t('travel', { n: travel })}` : ''}
        </Text>
        {!short ? <FacePile item={item} size={18} /> : null}
        <View style={{ position: 'absolute', top: 4, right: 4, flexDirection: 'row', gap: 4 }}>
          {withDog ? <Icon name="nav-dogs" size={18} /> : null}
          {hasAlone ? <Icon name="ui-dog-warning" size={18} /> : null}
          {hasConflict ? <Icon name="ui-warning" size={18} /> : null}
        </View>
      </View>
    </Pressable>
    </Animated.View>
    </Reveal>
  );
}
