import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { useMyProfile, useSettings } from '@/api/profile';
import { useCreateItem, useItems } from '@/api/items';
import { useDress } from '@/api/dress';
import { useFamily } from '@/api/family';
import { byCategory, useTripPacking } from '@/api/packing';
import { useRecommendations } from '@/api/recommend';
import { useTrips, type TripListItem } from '@/api/trips';
import { FitBadge } from '@/features/plan/FitBadge';
import { AvatarStack, DogStack } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { Header, Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { AddButton, BENTO_GAP, BentoAction, BentoCard, Tile, TileHeader, bentoUnits } from '@/features/circle/Bento';
import { PackIcon } from '@/features/packing/PackIcon';
import { CatIcon } from '@/features/plan/CatIcon';
import { catEmoji, dayItems, typeOfCat } from '@/features/plan/model';
import type { CatKey } from '@/constants/theme';
import { WeatherIcon } from '@/features/plan/WeatherIcon';
import { useTimeFmt } from '@/hooks/use-prefs';
import { useLayout } from '@/hooks/use-layout';
import { TYPE } from '@/constants/type';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { buildDays, datesLabel, daysBetween, nowMinutesIn, todayIso } from '@/lib/dates';
import { cityState } from '@/lib/place';
import { tempOut, useWeather } from '@/lib/weather';

/** The trip that matters now: the one under way, else the nearest one that has not started. */
function pickTrip(list: TripListItem[], today: string) {
  return list.find((x) => x.start_date <= today && x.end_date >= today) ?? list.filter((x) => x.start_date > today).sort((a, b) => a.start_date.localeCompare(b.start_date))[0] ?? null;
}

/**
 * The app's home, a bento box about today: the trip that matters now (with a countdown), its weather, today's timeline,
 * notifications, and a place kept for recommendations. Cards without data yet keep their place.
 */
export default function Home() {
  const { t, locale, lang } = useT();
  const toast = useToast();
  const th = useTheme();
  const { wide } = useLayout();
  const me = useMyProfile();
  const trips = useTrips();
  const settings = useSettings();
  const { fmtMin } = useTimeFmt();
  const [width, setWidth] = useState(0);
  const today = todayIso();
  const trip = useMemo(() => pickTrip(trips.data ?? [], today), [trips.data, today]);
  const days = useMemo(() => (trip ? buildDays(trip.start_date, trip.end_date) : []), [trip]);
  const dayIdx = trip ? Math.min(Math.max(daysBetween(trip.start_date, today), 0), days.length - 1) : 0;
  const underway = !!trip && trip.start_date <= today;
  const weather = useWeather({ id: trip?.id ?? '', lat: trip?.lat ?? null, lon: trip?.lon ?? null, tz: trip?.tz ?? 'UTC' }, days);
  const items = useItems(trip?.id, days).items;
  const wx = weather.data?.[days[dayIdx] ?? ''];
  const dress = useDress(trip?.id);
  const home = useFamily().data?.home ?? null;
  const packing = useTripPacking(trip?.id, home?.id);
  const packGroups = byCategory(packing.data ?? []);
  const packDone = (packing.data ?? []).filter((i) => i.checked).length;
  const unit = settings.data?.temp_unit === 'C' ? 'C' : 'F';

  const { col, row: phoneRow } = bentoUnits(width);
  const row = wide ? Math.round(((width - 3 * BENTO_GAP) / 4) * 0.9) : phoneRow;
  // one box: half the width on a phone, a quarter of the wide column
  const box = wide ? Math.round((width - 3 * BENTO_GAP) / 4) : col;
  const pad = { flex: 1, padding: 18, gap: 6 } as const;
  const people = (trip?.trip_members ?? []).map((m) => ({ id: m.user_id, name: m.profiles?.display_name, url: m.profiles?.avatar_url }));

  // a slim strip, not a poster: the countdown, the name, who is coming
  const heroH = Math.round(row * 1.1);

  const heroTile = trip ? (
    <Tile index={0} width={width} height={heroH} tone="lavender" onPress={() => router.push({ pathname: '/trips/[id]/plan', params: { id: trip.id } })} accessibilityLabel={trip.name}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 18, padding: 18 }}>
        {underway ? (
          <View style={{ alignItems: 'center', minWidth: 72 }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 3 }}>
              {t('home.dayPre') ? <Text weight={800} size={16} style={{ color: th.onTint, lineHeight: 26, marginBottom: 6 }}>{t('home.dayPre')}</Text> : null}
              <Text weight={800} size={64} style={{ color: th.onTint, lineHeight: 68 }}>{dayIdx + 1}</Text>
              {t('home.daySuf') ? <Text weight={800} size={16} style={{ color: th.onTint, lineHeight: 26, marginBottom: 6 }}>{t('home.daySuf')}</Text> : null}
            </View>
            <Text weight={700} size={TYPE.meta} style={{ color: th.onTint, opacity: 0.7 }}>{t('home.dayTotal', { n: days.length })}</Text>
          </View>
        ) : (
          <View style={{ alignItems: 'center', minWidth: 64 }}>
            <Text weight={800} size={52} style={{ color: th.onTint, lineHeight: 56 }}>{daysBetween(today, trip.start_date)}</Text>
            <Text weight={800} size={11} style={{ color: th.onTint, letterSpacing: 1.3, textTransform: 'uppercase' }}>{t('home.daysTo')}</Text>
          </View>
        )}
        <View style={{ flex: 1, minWidth: 0, gap: 8 }}>
          <View style={{ gap: 2 }}>
            <Text weight={700} size={TYPE.body} numberOfLines={1} style={{ color: th.onTint }}>{datesLabel(trip.start_date, trip.end_date, locale)}</Text>
            {cityState(trip.place) ? <Text weight={700} size={TYPE.body} numberOfLines={2} style={{ color: th.onTint }}>{cityState(trip.place)}</Text> : null}
          </View>
          <Text weight={800} size={TYPE.box} numberOfLines={2} style={{ color: th.onTint, lineHeight: 22 }}>{trip.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <AvatarStack people={people} max={5} size={26} border={th.softLavender} />
            <DogStack dogs={trip.trip_dogs.map((d) => ({ id: d.dog_id, url: d.dogs?.photo_url }))} max={5} size={26} border={th.softLavender} />
          </View>
        </View>
      </View>
    </Tile>
  ) : (
    <Tile index={0} width={width} height={heroH} dashed onPress={() => router.push('/trips/new')} accessibilityLabel={t('trips.new')}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 }}><Icon name="nav-trips" size={48} /><Text weight={800} size={18} color="link">{t('trips.new')}</Text></View>
    </Tile>
  );

  const weatherTile = (
    <Tile index={1} width={box} height={row} tone="tint" onPress={trip ? () => router.push({ pathname: '/trips/[id]/plan', params: { id: trip.id } }) : undefined} accessibilityLabel={t('home.weather')}>
      <View style={pad}>
        <TileHeader ink={th.onTint} title={t('home.weather')} />
        {wx ? (
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <WeatherIcon icon={wx.icon} size={44} />
            <View>
              <Text weight={800} size={30} style={{ color: th.onTint, lineHeight: 34 }}>{tempOut(wx.hi, unit)}°</Text>
              <Text weight={700} size={13} style={{ color: th.onTint, opacity: 0.7 }}>{tempOut(wx.lo, unit)}°</Text>
            </View>
          </View>
        ) : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><WeatherIcon icon="partly" size={48} /></View>}
      </View>
    </Tile>
  );

  // the dress guide for the trip (made on the plan page): people on one line, dogs on the next
  const dressTile = (
    <Tile index={3} width={wide ? 2 * box + BENTO_GAP : width} height={row} tone="lime" onPress={trip ? () => router.push({ pathname: '/trips/[id]/plan', params: { id: trip.id } }) : undefined} accessibilityLabel={t('dress.title')}>
      <View style={pad}>
        <TileHeader ink={th.onTint} title={t('dress.title')} />
        {dress.data ? (
          <View style={{ flex: 1, justifyContent: 'center', gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Icon name="tab-members" size={28} /><Text weight={700} size={TYPE.body} numberOfLines={2} style={{ flex: 1, color: th.onTint }}>{dress.data.people}</Text></View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Icon name="nav-dogs" size={28} /><Text weight={700} size={TYPE.body} numberOfLines={2} style={{ flex: 1, color: th.onTint }}>{dress.data.dogs}</Text></View>
          </View>
        ) : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Icon name="tab-plan" size={44} /></View>}
      </View>
    </Tile>
  );

  // my household's packing list for this trip: done / all, then the categories
  const packingTile = trip && home ? (
    <Tile index={2} width={box} height={row} tone="aqua" accessibilityLabel={t('packing.title')} onPress={() => router.push({ pathname: '/trips/[id]/packing' as '/trips/[id]/plan', params: { id: trip.id } })}>
      <View style={pad}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flex: 1 }}><TileHeader ink={th.onTint} title={t('packing.title')} /></View>
          {packing.data && packing.data.length > 0 ? <Text weight={800} size={TYPE.body} style={{ color: th.onTint }}>{packDone}/{packing.data.length}</Text> : null}
        </View>
        {packGroups.length === 0 ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Icon name="mascot-ideas" size={56} /></View> : (
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'center', gap: 8 }}>
            {packGroups.slice(0, 4).map((g) => {
              const d = g.items.filter((i) => i.checked).length;
              return (
                <View key={g.category} style={{ flexDirection: 'row', gap: 6, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.6)', opacity: d === g.items.length ? 0.55 : 1 }}>
                  <PackIcon category={g.category} size={16} /><Text weight={700} size={TYPE.meta} style={{ color: th.onTint }}>{g.category}</Text>
                  <Text weight={800} size={TYPE.meta} style={{ color: th.onTint }}>{d}/{g.items.length}</Text>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </Tile>
  ) : null;

  // what is on now and what comes next, across the whole trip (before it starts: just the first thing)
  const nowLin = underway ? dayIdx * 1440 + nowMinutesIn(trip?.tz) : -1;
  const timeline = days.flatMap((_, d) => dayItems(items, d)).sort((a, b) => a.day! * 1440 + a.start! - (b.day! * 1440 + b.start!));
  const lin = (it: (typeof timeline)[number], which: 'start' | 'end') => it.day! * 1440 + (which === 'start' ? it.start! : it.end ?? it.start! + 60);
  const currentIt = nowLin >= 0 ? timeline.find((it) => lin(it, 'start') <= nowLin && nowLin < lin(it, 'end')) : undefined;
  const nextIt = timeline.find((it) => lin(it, 'start') > nowLin);
  const shown = [currentIt, nextIt].filter((x): x is (typeof timeline)[number] => !!x);
  const whenOf = (it: (typeof timeline)[number]) => `${it.day !== dayIdx || !underway ? `${datesLabel(days[it.day!], days[it.day!], locale)} ` : ''}${fmtMin(it.start!)}`;
  const scheduleTile = (
    <Tile index={2} width={wide ? 2 * box + BENTO_GAP : width} height={row} tone="butter" onPress={trip ? () => router.push({ pathname: '/trips/[id]/plan', params: { id: trip.id } }) : undefined} accessibilityLabel={t('home.today')}>
      <View style={pad}>
        <TileHeader ink={th.onTint} title={t('home.today')} />
        {shown.length === 0 ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Icon name="mascot-day" size={72} /></View> : (
          <View style={{ flex: 1, justifyContent: 'center', gap: 10 }}>
            {shown.map((it) => (
              <View key={it.id} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, marginTop: 5, backgroundColor: it === currentIt ? th.danger : th.line }} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text weight={800} size={TYPE.meta} numberOfLines={1} style={{ color: th.onTint, opacity: 0.7 }}>{whenOf(it)}</Text>
                  <Text weight={800} size={TYPE.body} numberOfLines={2} style={{ color: th.onTint, lineHeight: 17 }}>{it.title}</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </Tile>
  );

  // Gemini's ideas for the day (cached per trip day on the server); the dashed skeleton shows until they arrive or when the model is unavailable
  const rec = useRecommendations(trip?.id, days[dayIdx], lang === 'en' ? 'en' : 'zh');
  const create = useCreateItem(trip?.id);
  const [added, setAdded] = useState<string[]>([]);
  const ideas = (rec.data?.items ?? []).filter((s) => !!s.place); // an idea without a place is no idea
  async function addIdea(s: { title: string; cat: string; place: string; score?: number; score_note?: string }) {
    if (!trip || added.includes(s.title)) return;
    setAdded((a) => [...a, s.title]);
    try {
      await create.mutateAsync({ trip_id: trip.id, type: typeOfCat(s.cat as CatKey), cat: s.cat, title: s.title.slice(0, 120), addr: s.place, emoji: catEmoji(s.cat), fit_score: s.score ?? null, fit_note: s.score_note ?? null, source: 'ai-plan' });
      toast(t('toast.ideaSaved'));
    } catch {
      setAdded((a) => a.filter((x) => x !== s.title));
      toast(t('common.saveFailed'));
    }
  }
  const recommendTile = ideas.length > 0 ? (
    <BentoCard index={4} title={t('home.recommend')} tone="lime" right={<AddButton label={t('home.recommendRefresh')} glyph="↻" onPress={() => rec.refresh.mutate()} />}>
      {ideas.map((s, i) => (
        <View key={s.title} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderTopWidth: i ? 1.5 : 0, borderStyle: 'dashed', borderColor: th.line, opacity: rec.refresh.isPending ? 0.5 : 1 }}>
          <CatIcon cat={s.cat as CatKey} size={28} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><FitBadge score={s.score} /><Text weight={800} size={TYPE.body} numberOfLines={1} style={{ color: th.onTint, flexShrink: 1 }}>{s.title}</Text></View>
            <Text weight={700} size={TYPE.meta} numberOfLines={1} color="muted">{s.place}</Text>
            <Text size={TYPE.meta} numberOfLines={2} color="muted">{s.why}</Text>
          </View>
          {added.includes(s.title) ? <Text weight={800} size={16} color="muted">✓</Text> : <AddButton label={t('add.newIdea')} onPress={() => addIdea(s)} />}
        </View>
      ))}
    </BentoCard>
  ) : (
    <Tile index={4} width={width} height={Math.round(row * 0.8)} dashed accessibilityLabel={t('home.recommend')}>
      <View style={{ flex: 1, padding: 18, gap: 10 }}>
        <TileHeader title={t('home.recommend')} />
        <View style={{ flex: 1, justifyContent: 'center', gap: 8 }}>
          <View style={{ height: 10, width: '70%', borderRadius: 5, backgroundColor: th.line }} />
          <View style={{ height: 10, width: '45%', borderRadius: 5, backgroundColor: th.line }} />
        </View>
      </View>
    </Tile>
  );

  return (
    <Screen nav size={wide ? 'wide' : 'narrow'} top={<Header title={t('home.title', { name: me.data?.display_name ?? '' })} />}>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ marginTop: 8, gap: BENTO_GAP }}>
        {width > 0 ? (
          <>
            {heroTile}
            {wide ? (
              <>
                <View style={{ flexDirection: 'row', gap: BENTO_GAP, alignItems: 'flex-start' }}>{weatherTile}{packingTile}{scheduleTile}</View>
                <View style={{ flexDirection: 'row', gap: BENTO_GAP, alignItems: 'flex-start' }}>{dressTile}<View style={{ flex: 1, minWidth: 0 }}>{recommendTile}</View></View>
              </>
            ) : (
              <>
                <View style={{ flexDirection: 'row', gap: BENTO_GAP }}>{weatherTile}{packingTile}</View>
                {scheduleTile}
                {dressTile}
                {recommendTile}
              </>
            )}
            {!trip ? <View style={{ flexDirection: 'row' }}><BentoAction index={5} icon={<Icon name="ui-key" size={56} />} label={t('trips.join')} onPress={() => router.push('/join')} /></View> : null}
          </>
        ) : null}
      </View>
    </Screen>
  );
}
