import { router } from 'expo-router';
import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';

import { useDress, useMakeDress } from '@/api/dress';
import { useFamily } from '@/api/family';
import { byCategory, useTripPacking } from '@/api/packing';
import { useRemoveAi } from '@/api/items';
import { useScoreItems } from '@/api/ideas';
import { TripMap } from '@/components/TripMap';
import { AvatarStack, DogStack } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { ConfirmSheet, Sheet } from '@/components/ui/Sheet';
import { useToast } from '@/components/ui/Toast';
import { BENTO_GAP, BENTO_RADIUS, BentoAction, RoundButton, bentoUnits, Tile, TileHeader } from '@/features/circle/Bento';
import { useTripCtx } from '@/features/trip/TripContext';
import { useTripTone } from '@/features/trip/tone';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useTheme } from '@/hooks/use-theme';
import { TYPE } from '@/constants/type';
import { useT } from '@/i18n';
import { useWeather } from '@/lib/weather';
import { PackIcon } from '@/features/packing/PackIcon';
import { TransformBox } from '@/lib/container-transform';

import { PlanAISheet } from './PlanAISheet';
import { useDayMap } from './useDayMap';
import { isIdea, isLive } from './model';

/** The bottom of the phone plan page: ideas (2×1), the map and the members (1×1 each), the AI assistant (2×1). Every box title sits top left, in the circle's box-title size. */
export function PlanBoxes({ width }: { width: number }) {
  const { t, lang } = useT();
  const th = useTheme();
  const dark = useColorScheme() === 'dark';
  const toast = useToast();
  const { trip, items } = useTripCtx();
  const clear = useRemoveAi(trip.id);
  const score = useScoreItems(trip.id);
  const { pins, line, center } = useDayMap();
  const { days } = useTripCtx();
  const weather = useWeather(trip, days);
  const dress = useDress(trip.id);
  const home = useFamily().data?.home ?? null;
  const packing = useTripPacking(trip.id, home?.id);
  const packGroups = byCategory(packing.data ?? []);
  const packDone = (packing.data ?? []).filter((i) => i.checked).length;
  const makeDress = useMakeDress(trip.id);
  const wxDays = Object.values(weather.data ?? {});
  const tried = useRef(false); // an automatic try happens once per visit, so a failure never loops
  const makeGuide = () => { if (makeDress.isPending || wxDays.length === 0) return; makeDress.mutate({ lang, days: wxDays }, { onError: (e) => toast((e as { context?: { status?: number } }).context?.status === 429 ? t('plan.ai.err.busy') : t('common.saveFailed')) }); };
  const [ai, setAi] = useState(false);
  const [menu, setMenu] = useState(false);
  const [ask, setAsk] = useState(false);
  const planned = items.filter((i) => isLive(i) && i.ai).length; // what the AI drafted, plan entries and ideas
  const ideas = items.filter((i) => isLive(i) && isIdea(i)); // still waiting to go in the plan
  const go = (name: 'map' | 'ideas' | 'group') => router.navigate({ pathname: `/trips/[id]/${name}`, params: { id: trip.id } });
  const mine = useTripTone(trip.status); // the ideas box wears the trip's colour (like the timeline's header)
  const canCheck = items.some((i) => isLive(i) && i.type !== 'stay' && i.type !== 'transit');
  const { col: w, row: h } = bentoUnits(width - 32); // the same 1×1 as the circle and home pages
  const pad = { flex: 1, padding: 18, gap: 6 } as const;
  const people = trip.trip_members.map((m) => ({ id: m.user_id, name: m.profiles?.display_name, url: m.profiles?.avatar_url }));
  const dogs = trip.trip_dogs.flatMap((d) => (d.dogs ? [{ id: d.dog_id, url: d.dogs.photo_url }] : []));
  // made by itself when there is none, and again when the last one is more than a day old (a manual redo restarts that day)
  const [now] = useState(() => Date.now());
  const stale = dress.isSuccess && (!dress.data || now - new Date(dress.data.updated_at).getTime() > 86_400_000);
  useEffect(() => {
    if (!stale || tried.current || makeDress.isPending || wxDays.length === 0) return;
    tried.current = true;
    makeDress.mutate({ lang, days: wxDays });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stale, wxDays.length]);
  const hasMap = pins.some((p) => p.kind !== 'idea');
  // the colour shape of the map's open animation is this city, blurred (loaded ahead so it never flashes the plain colour)
  const token = process.env.EXPO_PUBLIC_MAPBOX_TOKEN;
  const blur = token && trip.lat != null && trip.lon != null ? `https://api.mapbox.com/styles/v1/mapbox/${dark ? 'dark-v11' : 'outdoors-v12'}/static/${trip.lon},${trip.lat},9,0/500x500@2x?access_token=${token}` : undefined;
  useEffect(() => { if (blur) Image.prefetch(blur); }, [blur]);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: BENTO_GAP, marginTop: 20 }}>
      {/* ideas: 2×1, every idea as a plain line (its name only) */}
      <TransformBox tkey="ideas" color={mine.color} width={2 * w + BENTO_GAP} height={h}>
        {(open) => (
          <Tile index={0} width={2 * w + BENTO_GAP} height={h} tone={mine.tone} accessibilityLabel={t('tab.ideas')} onPress={() => open(() => go('ideas'))}>
            <View style={pad}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1 }}><TileHeader ink={th.onTint} title={t('tab.ideas')} /></View>
                {ideas.length > 0 ? <Text weight={800} size={TYPE.body} style={{ color: th.onTint }}>{ideas.length}</Text> : null}
              </View>
              {ideas.length === 0 ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Icon name="mascot-ideas" size={Math.min(72, h - 80)} /></View> : <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ gap: 6 }}>
                {ideas.map((i) => (
                  <View key={i.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Icon name="tab-ideas" size={18} />
                    <Text weight={800} size={TYPE.body} numberOfLines={1} style={{ flex: 1, color: th.onTint }}>{i.title}</Text>
                  </View>
                ))}
              </ScrollView>}
            </View>
          </Tile>
        )}
      </TransformBox>
      {/* map: 1×1, a small still map, far zoomed out, when there is something to show */}
      <TransformBox tkey="map" image={blur} color={th.softMint} width={w} height={h}>
        {(open) => (
          <Tile index={1} width={w} height={h} tone="mint" accessibilityLabel={t('tab.map')} onPress={() => open(() => go('map'))}>
            {hasMap ? (
              <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', borderRadius: BENTO_RADIUS }}>
                <TripMap mini pins={pins.filter((p) => p.kind !== 'idea')} line={line} center={center} dark={dark} onPin={() => {}} height="100%" />
              </View>
            ) : <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}><Icon name="pin-stop" size={44} /></View>}
            <View style={{ padding: 14 }}>
              <View style={{ alignSelf: 'flex-start', maxWidth: '100%', borderRadius: 12, paddingHorizontal: 10, backgroundColor: hasMap ? th.card : 'transparent' }}>
                <TileHeader ink={th.onTint} title={t('tab.map')} />
              </View>
            </View>
          </Tile>
        )}
      </TransformBox>
      {/* members: 1×1, people on the first row, dogs on the second (at most five each, the rest a number) */}
      <TransformBox tkey="group" color={th.squad} width={w} height={h}>
        {(open) => (
          <Tile index={2} width={w} height={h} tone="squad" accessibilityLabel={t('tab.group')} onPress={() => open(() => go('group'))}>
            <View style={pad}>
              <TileHeader ink={th.onTint} title={t('tab.group')} />
              <View style={{ flex: 1, justifyContent: 'center', gap: 8 }}>
                <AvatarStack people={people} max={5} size={24} border={th.squad} />
                <DogStack dogs={dogs} max={5} size={24} border={th.squad} />
              </View>
            </View>
          </Tile>
        )}
      </TransformBox>
      {/* packing list: 2×1, my family's list for this trip (done / all, then the categories) */}
      {home ? (
        <TransformBox tkey="packing" color={th.aqua} width={2 * w + BENTO_GAP} height={h}>{(open) => (
        <Tile index={3} width={2 * w + BENTO_GAP} height={h} tone="aqua" accessibilityLabel={t('packing.title')} onPress={() => open(() => router.navigate({ pathname: '/trips/[id]/packing' as '/trips/[id]/plan', params: { id: trip.id } }))}>
          <View style={pad}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}><TileHeader ink={th.onTint} title={t('packing.title')} /></View>
              {packing.data && packing.data.length > 0 ? <Text weight={800} size={TYPE.body} style={{ color: th.onTint }}>{packDone}/{packing.data.length}</Text> : null}
            </View>
            {packGroups.length === 0 ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Icon name="mascot-ideas" size={56} /></View> : (
              <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'center', gap: 8 }}>
                {packGroups.slice(0, 6).map((g) => {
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
        )}</TransformBox>
      ) : null}
      {/* dress guide: 2×1, what the people (row one) and the dogs (row two) should wear and bring for the forecast; tap to make it */}
      <Tile index={4} width={2 * w + BENTO_GAP} height={h} tone="lime" accessibilityLabel={t('dress.title')} onPress={dress.data ? undefined : makeGuide}>
        <View style={pad}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}><TileHeader ink={th.onTint} title={t('dress.title')} /></View>
            {dress.data && !makeDress.isPending ? <RoundButton glass glyph="↻" label={t('dress.refresh')} onPress={makeGuide} /> : null}
          </View>
          {makeDress.isPending ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={th.onTint} /></View> : dress.data ? (
            <View style={{ flex: 1, justifyContent: 'center', gap: 10 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Icon name="tab-members" size={28} /><Text weight={700} size={TYPE.body} numberOfLines={2} style={{ flex: 1, color: th.onTint }}>{dress.data.people}</Text></View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Icon name="nav-dogs" size={28} /><Text weight={700} size={TYPE.body} numberOfLines={2} style={{ flex: 1, color: th.onTint }}>{dress.data.dogs}</Text></View>
            </View>
          ) : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Icon name="tab-plan" size={44} /></View>}
        </View>
      </Tile>
      {/* AI assistant: 2×1, opens the three AI actions */}
      <Tile index={5} width={2 * w + BENTO_GAP} height={h} tone="peach" accessibilityLabel={t('ai.assistant')} onPress={() => setMenu(true)}>
        <View style={pad}>
          <TileHeader ink={th.onTint} title={t('ai.assistant')} />
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Icon name="tab-plan" size={44} /></View>
        </View>
      </Tile>
      <Sheet visible={menu} onClose={() => setMenu(false)}>
        <Text weight={800} size={22} style={{ marginBottom: 12 }}>{t('ai.assistant')}</Text>
        <View style={{ gap: 10 }}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <BentoAction icon={<Icon name="tab-plan" size={36} />} label={t('plan.ai.title')} onPress={() => { setMenu(false); setAi(true); }} />
            {canCheck ? <BentoAction icon={score.isPending ? <ActivityIndicator color={th.onTint} /> : <Icon name="tab-members" size={36} />} label={score.isPending ? t('fit.checking') : t('fit.check')} onPress={() => { if (!score.isPending) score.mutate(lang, { onSuccess: (n) => { setMenu(false); toast(t('fit.checked', { n })); }, onError: () => { setMenu(false); toast(t('common.saveFailed')); } }); }} /> : null}
          </View>
          {planned > 0 ? <View style={{ flexDirection: 'row' }}><BentoAction danger icon={<Icon name="tab-ideas" size={36} />} label={t('plan.clearAll')} onPress={() => { setMenu(false); setAsk(true); }} /></View> : null}
        </View>
      </Sheet>
      <PlanAISheet visible={ai} onClose={() => setAi(false)} />
      <ConfirmSheet visible={ask} title={t('plan.clear.title')} body={t('plan.clear.body', { n: planned })} confirmLabel={t('plan.clear.yes')} danger busy={clear.isPending}
        onConfirm={() => clear.mutate(undefined, { onSuccess: () => { setAsk(false); toast(t('plan.clear.done')); }, onError: () => toast(t('common.saveFailed')) })}
        onClose={() => setAsk(false)} />
    </View>
  );
}
