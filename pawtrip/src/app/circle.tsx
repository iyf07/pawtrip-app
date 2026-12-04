import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, View } from 'react-native';

import { useBuddies } from '@/api/buddies';
import { useMyDogs } from '@/api/dogs';
import { useFamily, type GroupKind } from '@/api/family';
import { Avatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { PressScale } from '@/components/ui/PressScale';
import { Header, Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { BENTO_GAP, Tile, TileHeader, bentoUnits } from '@/features/circle/Bento';
import { DogAccordion } from '@/features/circle/DogAccordion';
import { PeopleRow } from '@/features/circle/PeopleRow';
import { AddFriendSheet } from '@/features/buddies/AddFriendSheet';
import { FamilyCreateSheet, FamilyInviteSheet } from '@/features/family/FamilySheets';
import { runContainerTransform } from '@/lib/container-transform';
import { useLayout } from '@/hooks/use-layout';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';

/**
 * Circle tab, a bento box with one hero and a rhythm of tones: dogs are the hero (full-bleed accordion, big names),
 * the family is the one solid accent card, friends a pale tint. Big numerals and big names against small spaced labels;
 * no outlines, soft shadows, 18 px of air inside every card. Each card opens its page one level down.
 */
export default function Circle() {
  const { t } = useT();
  const th = useTheme();
  const dogs = useMyDogs();
  const fam = useFamily();
  const buddies = useBuddies();
  const [width, setWidth] = useState(0);
  // adding happens right here, the circle stays on screen
  const [inviting, setInviting] = useState(false);
  const [creating, setCreating] = useState<GroupKind | null>(null);
  const [addingFriend, setAddingFriend] = useState(false);
  const { wide } = useLayout();
  const familyRef = useRef<ComponentRef<typeof View>>(null);
  const squadsRef = useRef<ComponentRef<typeof View>>(null);
  const friendsRef = useRef<ComponentRef<typeof View>>(null);
  const dogsRef = useRef<ComponentRef<typeof View>>(null);
  const { col, row: phoneRow } = bentoUnits(width);
  // phone: everything stacked, full width. Wide: the dogs hero on the left, family and friends stacked on the right.
  const half = Math.max(0, (width - BENTO_GAP) / 2);
  const row = wide ? Math.round(((width - 3 * BENTO_GAP) / 4) * 0.9) : phoneRow;
  const sideW = wide ? half : col * 2 + BENTO_GAP;
  const heroW = sideW;
  const heroH = row * 2 + BENTO_GAP;
  const list = dogs.data ?? [];
  const friends = (buddies.data ?? []).filter((b) => b.status === 'accepted');
  const family = fam.data?.family ?? null;
  const pad = { flex: 1, padding: 18, gap: 6 } as const;
  const plus = (onPress: () => void, label: string) => (
    <PressScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' }}>
      <Text plain size={20} weight={800} style={{ color: th.onGold, lineHeight: 22 }}>+</Text>
    </PressScale>
  );

  // a dog's page opens like the family page: the tile's colour grows over the screen, then settles onto the page's photo card
  const openDog = (id: string) => {
    const go = () => router.push({ pathname: '/dogs/[id]', params: { id } });
    if (!dogsRef.current) return go();
    let answered = false;
    const fallback = setTimeout(() => { if (!answered) { answered = true; go(); } }, 250);
    dogsRef.current.measureInWindow((x, y, w, h) => {
      if (answered) return;
      answered = true;
      clearTimeout(fallback);
      if (!w || !h) return go();
      runContainerTransform({ x, y, width: w, height: h, color: th.softButter, radius: 24 }, go, 'dog');
    });
  };
  const heroTile = (
    <View ref={dogsRef} collapsable={false} style={{ width: heroW, height: heroH }}>
            <Tile index={0} width={heroW} height={heroH}>
              {list.length === 0 ? (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: th.softButter }}><Icon name="nav-dogs" size={96} /></View>
              ) : (
                <DogAccordion dogs={list} onOpenDog={openDog} />
              )}
              <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 }}>
                  <Text weight={800} size={12} style={{ color: th.onTint, letterSpacing: 1.4, textTransform: 'uppercase' }}>{t('shell.dogs')}{list.length ? ` · ${list.length}` : ''}</Text>
                </View>
                {plus(() => router.push('/dogs/new'), t('profile.addDog'))}
              </View>
            </Tile>
    </View>
  );
  const openFamily = (id?: string, from: 'family' | 'squads' = 'family') => {
    const src = from === 'squads' ? squadsRef : familyRef;
    const go = () => router.push(id ? { pathname: '/family', params: { id } } : '/family');
    if (!src.current) return go();
    // if the measurement never answers (some phones), just go
    let answered = false;
    const fallback = setTimeout(() => { if (!answered) { answered = true; go(); } }, 250);
    src.current.measureInWindow((x, y, w, h) => {
      if (answered) return;
      answered = true;
      clearTimeout(fallback);
      if (!w || !h) return go();
      runContainerTransform({ x, y, width: w, height: h, color: th.apricot, radius: 24 }, go, 'family');
    });
  };
  const groups = fam.data?.squads ?? [];
  const home = fam.data?.home ?? null;
  const squads = groups.filter((g) => g.kind === 'squad');
  const SQUAD_ROW = 46;
  const squadH = Math.max(row, 70 + Math.max(1, squads.length) * SQUAD_ROW);
  // one line of a group: up to two overlapping avatars, a "+N" bubble, the name
  const groupRow = (sq: (typeof groups)[number], from: 'family' | 'squads' = 'family') => {
    const people = sq.members.filter((m) => m.status === 'accepted');
    return (
      <Pressable key={sq.id} onPress={() => openFamily(sq.id, from)} accessibilityRole="button" accessibilityLabel={sq.name} style={{ height: SQUAD_ROW - 4, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          {people.slice(0, 2).map((m, i) => (
            <View key={m.userId} style={{ marginLeft: i === 0 ? 0 : -12 }}><Avatar id={m.userId} name={m.name} url={m.avatar} size={34} /></View>
          ))}
          {people.length > 2 ? (
            <View style={{ marginLeft: -12, minWidth: 34, height: 34, borderRadius: 17, paddingHorizontal: 6, backgroundColor: 'rgba(255,255,255,0.75)', borderWidth: 2, borderColor: th.card, alignItems: 'center', justifyContent: 'center' }}>
              <Text plain weight={800} size={13} style={{ color: th.onTint }}>+{people.length - 2}</Text>
            </View>
          ) : null}
        </View>
        <Text weight={800} size={16} numberOfLines={1} style={{ flex: 1, color: th.onTint }}>{sq.name}</Text>
      </Pressable>
    );
  };
  const familyTile = (
    <View ref={familyRef} collapsable={false} style={{ width: sideW, height: row }}>
            <Tile index={1} width={sideW} height={row} tone="apricot" onPress={() => (home ? openFamily(home.id) : setCreating('family'))} accessibilityLabel={t('family.household')}>
              <View style={pad}>
                <TileHeader ink={th.onTint} title={t('family.household')} addLabel={t('family.createFamily')} onAdd={home ? undefined : () => setCreating('family')} />
                {home ? <View style={{ flex: 1, justifyContent: 'center' }}>{groupRow(home)}</View> : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Icon name="nav-family" size={56} /></View>}
              </View>
            </Tile>
    </View>
  );
  const squadsTile = (
    <View ref={squadsRef} collapsable={false} style={{ width: sideW, height: squadH }}>
            <Tile index={2} width={sideW} height={squadH} tone="aqua" onPress={() => openFamily(squads[0]?.id, 'squads')} accessibilityLabel={t('family.tab')}>
              <View style={pad}>
                <TileHeader ink={th.onTint} title={t('family.tab')} addLabel={t('family.createTitle')} onAdd={() => setCreating('squad')} />
                {squads.length > 0 ? <View style={{ flex: 1, gap: 4 }}>{squads.map((sq) => groupRow(sq, 'squads'))}</View> : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Icon name="nav-circle" size={56} /></View>}
              </View>
            </Tile>
    </View>
  );

  const openFriends = () => {
    if (!friendsRef.current) return router.push('/friends');
    let answered = false;
    const fallback = setTimeout(() => { if (!answered) { answered = true; router.push('/friends'); } }, 250);
    friendsRef.current.measureInWindow((x, y, w, h) => {
      if (answered) return;
      answered = true;
      clearTimeout(fallback);
      if (!w || !h) return router.push('/friends');
      runContainerTransform({ x, y, width: w, height: h, color: th.periwinkle, radius: 24 }, () => router.push('/friends'), 'friends');
    });
  };
  const friendsTile = (
    <View ref={friendsRef} collapsable={false} style={{ width: sideW, height: row }}>
            <Tile index={3} width={sideW} height={row} tone="periwinkle" onPress={openFriends} accessibilityLabel={t('family.friends')}>
              <View style={pad}>
                <TileHeader ink={th.onTint} title={t('family.friends')} addLabel={t('bd.addTitle')} onAdd={() => setAddingFriend(true)} />
                {friends.length === 0 ? <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Icon name="tab-members" size={56} /></View> : (
                  <View style={{ flex: 1, justifyContent: 'center' }}>
                    <View style={{ flex: 1 }}>
                      <PeopleRow ink={th.onTint} groups={[friends.map((b) => ({ key: b.userId, name: b.name, avatar: <Avatar id={b.userId} name={b.name} url={b.avatar} size={34} /> }))]} />
                    </View>
                  </View>
                )}
              </View>
            </Tile>
    </View>
  );

  return (
    <Screen nav size={wide ? "wide" : "narrow"} top={<Header title={t('circle.title')} />}>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ marginTop: 8, gap: BENTO_GAP }}>
        {width > 0 ? (
          <>
            {wide ? (
              <View style={{ flexDirection: 'row', gap: BENTO_GAP, alignItems: 'flex-start' }}>
                {heroTile}
                <View style={{ gap: BENTO_GAP }}>{familyTile}{squadsTile}<View style={{ flexDirection: 'row', gap: BENTO_GAP }}>{friendsTile}</View></View>
              </View>
            ) : <>{heroTile}{familyTile}{squadsTile}<View style={{ flexDirection: 'row', gap: BENTO_GAP }}>{friendsTile}</View></>}
          </>
        ) : null}
      </View>
      <FamilyInviteSheet visible={inviting} onClose={() => setInviting(false)} familyId={family?.id ?? null} />
      <FamilyCreateSheet visible={creating !== null} kind={creating ?? 'squad'} onClose={() => setCreating(null)} />
      <AddFriendSheet visible={addingFriend} onClose={() => setAddingFriend(false)} />
    </Screen>
  );
}
