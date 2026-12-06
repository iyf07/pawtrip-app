import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { TYPE } from '@/constants/type';
import { PanResponder, Pressable, ScrollView, View } from 'react-native';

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
import { aloneIssues, conflictsOf, dogMode, layoutDay, realId, timeFields, type ItemView } from '@/features/plan/model';
import { ItemDetailPanel } from '@/features/plan/ItemDetailSheet';
import { CatIcon } from '@/features/plan/CatIcon';
import { useDayMap } from '@/features/plan/useDayMap';
import { TabBody, useTripCtx } from '@/features/trip/TripContext';
import { useT } from '@/i18n';
import { parseIso, todayIso, weekdayShort } from '@/lib/dates';
import { tempOut, useWeather } from '@/lib/weather';
import { Reveal } from '@/components/ui/Reveal';
import { MultiBar, SelectDot, useMulti } from '@/features/plan/Multi';
import { FitBadge } from '@/features/plan/FitBadge';
import { AiTag } from '@/features/plan/AiTag';
import { PlanActions } from '@/features/plan/PlanActions';
import { DayHeader, DayStrip, DayWindow, useDayBox } from '@/features/plan/DayBox';
import { PlanBoxes } from '@/features/plan/PlanBoxes';
import { BENTO_GAP, bentoUnits } from '@/features/circle/Bento';
import { useTripTone } from '@/features/trip/tone';
import { isTransforming, setContainerTransformTarget } from '@/lib/container-transform';
import { RefreshScroll } from '@/components/ui/RefreshScroll';

const PX = 96; // pixels per hour that has something in it
const EMPTY_PX = 40; // an hour with nothing in it is squeezed to this (room for its label and weather)

/** The day's vertical scale: busy hours (an entry starts, runs or ends in them) are PX tall, the rest EMPTY_PX. */
function hourScale(list: { start?: number | null; end?: number | null }[]) {
  const busy = Array.from({ length: 24 }, () => false);
  for (const it of list) {
    if (it.start == null) continue;
    const end = it.end ?? it.start + 60;
    for (let h = Math.floor(it.start / 60); h <= Math.min(23, Math.ceil(end / 60) - 1); h++) busy[h] = true;
  }
  const hh = busy.map((b) => (b ? PX : EMPTY_PX));
  const cum = [0];
  for (let h = 0; h < 24; h++) cum.push(cum[h] + hh[h]);
  const yOf = (min: number) => { const h = Math.min(23, Math.max(0, Math.floor(min / 60))); return min >= 1440 ? cum[24] : cum[h] + ((min - h * 60) / 60) * hh[h]; };
  const minOf = (y: number) => { let h = 0; while (h < 23 && y >= cum[h + 1]) h++; return h * 60 + ((y - cum[h]) / hh[h]) * 60; };
  return { yOf, minOf, total: cum[24] };
}
const GUTTER = 46;

export default function Plan() {
  const { t, locale } = useT();
  const { wide, width } = useLayout();
  const dark = useColorScheme() === 'dark';
  const { fmtMin, fmtRange, hourLabel } = useTimeFmt();
  const th = useTheme();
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
  const sc = hourScale(dayList);

  // weather + sun for the selected day
  const settings = useSettings();
  const unit = settings.data?.temp_unit === 'C' ? 'C' : 'F';
  const weather = useWeather(trip, days);
  const wx = weather.data?.[days[day]];

  // open scrolled to the first item of the day (or 7 AM)
  const firstStart = dayList.length ? Math.min(...dayList.map((i) => i.start!)) : 9 * 60;
  // the timeline opens at an hour that suits when the day starts: before 7 → 5; 7-9 → 7; 9-12 → 9; 12-14 → 12; after 14 → 15
  const anchorHour = firstStart < 7 * 60 ? 5 : firstStart < 9 * 60 ? 7 : firstStart < 12 * 60 ? 9 : firstStart < 14 * 60 ? 12 : 15;
  const firstY = sc.yOf(anchorHour * 60) + PX / 2;

  const grid = (
      <View style={{ height: sc.total + 10 }}>
        {Array.from({ length: 25 }, (_, h) => (
          <View key={h} pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: sc.yOf(h * 60), height: 0, borderTopWidth: 1, borderColor: th.line }}>
            <Text size={12} weight={800} color="muted" style={{ position: 'absolute', top: -10, left: 0, width: 42, backgroundColor: th.card, lineHeight: 20 }}>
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
              y = rect && Number.isFinite(cy) ? (cy as number) - rect.top : sc.yOf(10 * 60);
            }
            const raw = Math.floor(sc.minOf(y as number) / 30) * 30;
            const start = Math.max(0, Math.min(Number.isFinite(raw) ? raw : 600, 23 * 60));
            addItem({ origin: 'plan', day, start, end: Math.min(start + 60, 1440) });
          }}
          style={{ position: 'absolute', left: GUTTER, right: 0, top: 0, bottom: 0 }}
        />
        {wx?.rise != null && wx?.set != null ? (
          <>
            <View pointerEvents="none" style={{ position: 'absolute', left: GUTTER, right: 0, top: 0, height: sc.yOf(wx.rise), backgroundColor: th.night, borderRadius: 6 }} />
            <View pointerEvents="none" style={{ position: 'absolute', left: GUTTER, right: 0, top: sc.yOf(wx.set), bottom: 0, backgroundColor: th.night, borderRadius: 6 }} />
            {([['rise', wx.rise, th.sun], ['set', wx.set, th.sunset]] as const).map(([k, m, color]) => (
              <View key={k} pointerEvents="none" style={{ position: 'absolute', left: GUTTER, right: 0, top: sc.yOf(m), height: 0, borderTopWidth: 1.5, borderColor: color }}>
                <View style={{ position: 'absolute', left: 6, top: -10, paddingHorizontal: 8, height: 20, justifyContent: 'center', borderRadius: 10, backgroundColor: th.card, borderWidth: 1.5, borderColor: color }}>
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
            <Block key={it.id} y0={sc.yOf(it.start!)} index={bi} item={it} col={layout[it.id].col} n={layout[it.id].n} travel={travelTo[it.id]} />
          ))}
        </View>
      </View>
  );

  // phone: the day is one box (weather + one hour of the timeline, tap to open the whole day), the rest sits below as 1×1 boxes
  const box = useDayBox(day);
  // folded: the page stays at the top, so the to-do list shows from its first line on every date; open: the first entry, glided to after the first placement
  const placed = useRef(false);
  const wasOpen = useRef(box.open);
  useEffect(() => {
    if (itemsLoading) return;
    const toggled = wasOpen.current !== box.open; // the box squashes flat and opens out first; the page scrolls once it is opening
    wasOpen.current = box.open;
    const id = setTimeout(() => { scroller.current?.scrollTo({ y: box.open ? Math.max(0, firstY - PX / 2) : 0, animated: placed.current }); placed.current = true; }, toggled ? 700 : 50);
    return () => clearTimeout(id);
  }, [day, firstY, itemsLoading, box.open]);
  const tone = useTripTone(trip.status);
  // the timeline box is 2 wide × 3 tall of the same bento unit; its header and the day strip take what they need, the window gets the rest
  const boxH = 3 * bentoUnits(width - 32).row + 2 * BENTO_GAP;
  const closedMax = Math.max(PX / 2, boxH - 70 - 96);
  const closedH = closedMax; // the folded box keeps one height on every date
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
  const toggleBox = () => { box.toggle(); };
  const doneBy = (it: ItemView) => days[day] < today || (days[day] === today && (it.end ?? it.start!) <= nowMin); // finished: the day is past, or its time is
  const multi = useMulti();
  const todo = (
    <ScrollView key={day} nestedScrollEnabled showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingBottom: 8 }}>
      <MultiBar m={multi} count={timed.length} />
      {timed.length === 0 ? <View style={{ alignItems: 'center', paddingTop: 24 }}><Icon name="mascot-day" size={96} /></View> : null}
      {timed.map((it, ti) => {
        const done = doneBy(it);
        const now = days[day] === today && it.start! <= nowMin && nowMin < (it.end ?? it.start! + 60);
        return (
          // a plain to-do line: when, and what; finished ones are struck through. A tap opens the whole-day timeline.
          <Reveal key={`${days[day]}:${it.id}`} index={ti}>
          <Pressable onPress={multi.on ? () => multi.flip(realId(it.id)) : toggleBox} accessibilityRole="button" accessibilityLabel={it.title} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, opacity: done ? 0.5 : 1 }}>
            {multi.on ? <SelectDot on={multi.sel.includes(realId(it.id))} /> : null}
            <View style={{ width: 8, height: 8, borderRadius: 4, marginTop: 7, backgroundColor: now ? th.danger : th.line }} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text weight={800} size={TYPE.meta} color="muted" numberOfLines={1} style={{ textDecorationLine: done ? 'line-through' : 'none' }}>{fmtRange(it.start!, it.end ?? it.start! + 60)}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                {it.ai ? <AiTag /> : null}
                <FitBadge score={it.fitScore} />
                <Text weight={800} size={TYPE.body} numberOfLines={2} style={{ flex: 1, textDecorationLine: done ? 'line-through' : 'none' }}>{it.title}</Text>
              </View>
            </View>
          </Pressable>
          </Reveal>
        );
      })}
    </ScrollView>
  );
  const phone = (
    <View style={{ flex: 1 }}>
      <RefreshScroll ref={scroller} style={{ flex: 1 }} stickyHeaderIndices={[0]} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <DayHeader color={tone.color} boxRef={setBoxEl} iso={days[day]} wx={wx} unit={unit} open={box.open} e={box.e} x={box.x} width={box.width} toggle={toggleBox} onPrev={day > 0 ? () => setDay(day - 1) : undefined} onNext={day < days.length - 1 ? () => setDay(day + 1) : undefined} />
        {itemsLoading ? <PageSkeleton cards={2} /> : itemsError ? (
          <Card style={{ alignItems: 'center', marginTop: 16 }}>
            <Icon name="mascot-offline" size={96} />
            <Text weight={800}>{t('common.loadFailed')}</Text>
            <Button label={t('common.retry')} small onPress={refetchItems} style={{ marginTop: 8 }} />
          </Card>
        ) : <DayWindow e={box.e} x={box.x} width={box.width} open={box.open} toggle={toggleBox} grid={grid} list={todo} px={sc.total} label={t('plan.unfold')} closedH={closedH} />}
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
            <Icon name="mascot-offline" size={96} />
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

function Block({ item, col, n, travel, index, y0 }: { y0: number; item: ItemView; col: number; n: number; travel?: number; index: number }) {
  const { t } = useT();
  const { fmtRange } = useTimeFmt();
  const th = useTheme();
  const toast = useToast();
  const c = useCatColors(item.cat);
  const { trip, days, items, dogs, openItem } = useTripCtx();
  const patch = usePatchItem(trip.id);

  // drag the grip on the right edge to move the entry in time (confirmed entries: leader only)
  const canDrag = !item.id.includes('#'); // check-in / check-out blocks are set in the stay's own sheet
  const [dragMin, setDragMin] = useState<number | null>(null); // minutes moved while dragging
  const [movedTo, setMovedTo] = useState<number | null>(null); // new start, kept until the saved value arrives
  const dur = item.end! - item.start!;
  const start = dragMin != null ? item.start! + dragMin : (movedTo ?? item.start!);
  const live = useRef({ start: item.start!, dur, dayIdx: item.day });
  const touchedGrip = useRef(false); // a drag (or a tap on the grip) must not also open the entry
  useEffect(() => {
    live.current = { start: item.start!, dur, dayIdx: item.day };
  });
  const clamp = (dy: number) => {
    const { start: s0, dur: d0 } = live.current;
    const m = Math.round(((dy / PX) * 60) / SNAP) * SNAP;
    return Math.max(-s0, Math.min(m, 1440 - d0 - s0));
  };
  const grip = useMemo(
    () =>
      // the handlers read `live` only when a touch happens, never during render
      // eslint-disable-next-line react-hooks/refs
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          touchedGrip.current = true;
        },
        onPanResponderMove: (_e, g) => setDragMin(clamp(g.dy)),
        onPanResponderRelease: (_e, g) => {
          const m = clamp(g.dy);
          setDragMin(null);
          setTimeout(() => (touchedGrip.current = false), 300);
          if (m === 0) return;
          const s = live.current.start + m;
          setMovedTo(s);
          patch.mutate(
            { id: item.id, patch: timeFields(days, live.current.dayIdx, s, s + live.current.dur) },
            { onError: () => toast(t('common.saveFailed')), onSettled: () => setMovedTo(null) },
          );
        },
        onPanResponderTerminate: () => {
          setDragMin(null);
          setTimeout(() => (touchedGrip.current = false), 300);
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [item.id, days],
  );

  const top = y0 + (start - item.start!) * (PX / 60); // its busy hours are PX tall, so a drag still moves it by minutes × PX/60
  const h = Math.max(dur * (PX / 60) - 4, 28);
  const short = h < 52;
  const hasConflict = !item.id.includes('#') && conflictsOf(item, items).length > 0;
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
        zIndex: dragMin != null ? 10 : 0,
        opacity: dragMin != null ? 0.9 : 1,
      }}>
    <Pressable
      onPress={() => {
        if (!touchedGrip.current) openItem(realId(item.id));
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
          paddingLeft: canDrag ? 24 : 10,
          paddingRight: 10,
          paddingVertical: short ? 2 : 6,
          flexDirection: short ? 'row' : 'column',
          alignItems: short ? 'center' : 'stretch',
          gap: short ? 8 : 1,
        }}>
        {/* the name; below it the category icon, AI tag and score; then the drive time; then everyone going (a short block keeps one row) */}
        {short ? <CatIcon cat={item.cat} size={18} /> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1, paddingRight: n > 1 ? 0 : 44 }}>
          {short && item.ai ? <AiTag /> : null}
          {short ? <FitBadge score={item.fitScore} /> : null}
          <Text weight={item.confirmed ? 800 : 700} size={15} numberOfLines={short ? 1 : 2} style={{ flexShrink: 1 }}>
            {item.title}
          </Text>
        </View>
        {!short ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <CatIcon cat={item.cat} size={20} />
            {item.ai ? <AiTag /> : null}
            <FitBadge score={item.fitScore} />
            {travel ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}><Icon name="ui-car" size={20} /><Text size={13} weight={700} color="muted" numberOfLines={1}>{t('travel.min', { n: travel })}</Text></View> : null}
          </View>
        ) : null}
        {!short ? <FacePile item={item} size={18} /> : null}
        <View style={{ position: 'absolute', top: 4, right: 4, flexDirection: 'row', gap: 4 }}>
          {withDog ? <Icon name="nav-dogs" size={18} /> : null}
          {hasAlone ? <Icon name="ui-dog-warning" size={18} /> : null}
          {hasConflict ? <Icon name="ui-warning" size={18} /> : null}
        </View>
        {canDrag ? (
          <View
            {...grip.panHandlers}
            accessibilityLabel={t('plan.drag')}
            style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 26, alignItems: 'center', justifyContent: 'center', touchAction: 'none', cursor: 'grab' } as never}>
            <Text size={16} weight={800} color="muted" style={{ lineHeight: 18 }}>
              ⠿
            </Text>
          </View>
        ) : null}
      </View>
    </Pressable>
    </Reveal>
  );
}
