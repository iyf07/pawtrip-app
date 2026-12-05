import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, View } from 'react-native';

import { useBuddies } from '@/api/buddies';
import { useGroupDogs } from '@/api/dogs';
import { useFamily, type GroupKind } from '@/api/family';
import { Avatar, DogAvatar, faceOverlap } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { Header, Screen } from '@/components/ui/Screen';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { BENTO_GAP, BentoAction, Tile, TileHeader, bentoUnits } from '@/features/circle/Bento';
import { PeopleRow } from '@/features/circle/PeopleRow';
import { AddFriendSheet } from '@/features/buddies/AddFriendSheet';
import { JoinFamilySheet } from '@/features/family/FamilyCodeSheets';
import { FamilyCreateSheet, FamilyInviteSheet } from '@/features/family/FamilySheets';
import { runContainerTransform } from '@/lib/container-transform';
import { TYPE } from '@/constants/type';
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
  const fam = useFamily();
  const buddies = useBuddies();
  const [width, setWidth] = useState(0);
  // adding happens right here, the circle stays on screen
  const [inviting, setInviting] = useState(false);
  const [addMenu, setAddMenu] = useState(false);
  const [creating, setCreating] = useState<GroupKind | null>(null);
  const [addingFriend, setAddingFriend] = useState(false);
  const [squadMenu, setSquadMenu] = useState(false); // the squads plus: create one, or join with a code
  const [joining, setJoining] = useState(false);
  const { wide } = useLayout();
  const familyRef = useRef<ComponentRef<typeof View>>(null);
  const squadsRef = useRef<ComponentRef<typeof View>>(null);
  const friendsRef = useRef<ComponentRef<typeof View>>(null);
  const { col, row: phoneRow } = bentoUnits(width);
  // phone: everything stacked, full width. Wide: the dogs hero on the left, family and friends stacked on the right.
  const half = Math.max(0, (width - BENTO_GAP) / 2);
  const row = wide ? Math.round(((width - 3 * BENTO_GAP) / 4) * 0.9) : phoneRow;
  const sideW = wide ? half : col * 2 + BENTO_GAP;
  const friends = (buddies.data ?? []).filter((b) => b.status === 'accepted');
  const pad = { flex: 1, padding: 18, gap: 6 } as const;
  const openFamily = (id?: string, from: 'family' | 'squads' = 'family') => {
    const src = from === 'squads' ? squadsRef : familyRef;
    const go = () => (from === 'squads' ? router.push('/squads') : router.push(id ? { pathname: '/family', params: { id } } : '/family'));
    if (!src.current) return go();
    // if the measurement never answers (some phones), just go
    let answered = false;
    const fallback = setTimeout(() => { if (!answered) { answered = true; go(); } }, 250);
    src.current.measureInWindow((x, y, w, h) => {
      if (answered) return;
      answered = true;
      clearTimeout(fallback);
      if (!w || !h) return go();
      runContainerTransform({ x, y, width: w, height: h, color: from === 'squads' ? th.squad : th.apricot, radius: 24 }, go, from === 'squads' ? 'squads' : 'family');
    });
  };
  const dogsOf = useGroupDogs();
  const groups = fam.data?.squads ?? [];
  const home = fam.data?.home ?? null;
  const squads = groups.filter((g) => g.kind === 'squad');
  const SQUAD_ROW = 46;
  const MAX = 5; // at most this many people and this many dogs per row, the rest as +N
  // the name column is as wide as the longest squad name (capped by the room), so short names leave no gap before the faces
  const nameW = (n: string) => [...n].reduce((w, ch) => w + (ch.charCodeAt(0) > 0x2e80 ? TYPE.body : TYPE.body * 0.58), 0) + 4;
  const nameCol = Math.max(0, ...squads.map((sq) => nameW(sq.name)));
  const squadH = Math.max(row, 70 + Math.max(1, squads.length) * SQUAD_ROW);
  // one line of a group: up to two overlapping avatars, a "+N" bubble, the name
  const groupRow = (sq: (typeof groups)[number], from: 'family' | 'squads' = 'family', showName = true) => {
    const people = sq.members.filter((m) => m.status === 'accepted');
    const pets = dogsOf(sq);
    const cap = showName ? 2 : MAX; // a squad row is narrow: two faces and a +N, every row the same width so the names line up
    const slot = (n: number) => 30 + n * (30 + faceOverlap(30)); // width of n+1 overlapping faces
    const fixed = showName ? slot(cap) : undefined;
    return (
      <Pressable key={sq.id} onPress={() => openFamily(sq.id, from)} accessibilityRole="button" accessibilityLabel={sq.name} style={{ height: SQUAD_ROW - 4, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {showName ? <Text display weight={800} size={TYPE.body} numberOfLines={1} style={{ width: nameCol, flexShrink: 1, minWidth: 0, color: th.onTint }}>{sq.name}</Text> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', width: fixed }}>
          {people.slice(0, cap).map((m, i) => (
            <View key={m.userId} style={{ marginLeft: i === 0 ? 0 : faceOverlap(30) }}><Avatar id={m.userId} name={m.name} url={m.avatar} size={30} /></View>
          ))}
          {people.length > cap ? (
            <View style={{ marginLeft: faceOverlap(30), minWidth: 30, height: 30, borderRadius: 15, paddingHorizontal: 6, backgroundColor: 'rgba(255,255,255,0.75)', borderWidth: 2, borderColor: th.card, alignItems: 'center', justifyContent: 'center' }}>
              <Text plain weight={800} size={13} style={{ color: th.onTint }}>+{people.length - cap}</Text>
            </View>
          ) : null}
        </View>
        {pets.length > 0 || showName ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', width: fixed }}>
            {pets.slice(0, cap).map((d, i) => (
              <View key={d.id} style={{ marginLeft: i === 0 ? 0 : faceOverlap(30) }}><DogAvatar url={d.photo_url} size={30} border={2} /></View>
            ))}
            {pets.length > cap ? (
              <View style={{ marginLeft: faceOverlap(30), minWidth: 30, height: 30, borderRadius: 15, paddingHorizontal: 6, backgroundColor: 'rgba(255,255,255,0.75)', borderWidth: 2, borderColor: th.card, alignItems: 'center', justifyContent: 'center' }}>
                <Text plain weight={800} size={13} style={{ color: th.onTint }}>+{pets.length - cap}</Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </Pressable>
    );
  };
  const familyTile = (
    <View ref={familyRef} collapsable={false} style={{ width: sideW, height: row }}>
            <Tile index={1} width={sideW} height={row} tone="apricot" onPress={() => (home ? openFamily(home.id) : setCreating('family'))} accessibilityLabel={t('family.household')}>
              <View style={pad}>
                <TileHeader ink={th.onTint} title={home ? `${t('family.household')} · ${home.name}` : t('family.household')} addTone="apricot" addLabel={home ? t('family.addDog') : t('family.createFamily')} onAdd={() => (home ? setAddMenu(true) : setCreating('family'))} />
                {home ? <View style={{ flex: 1, justifyContent: 'center' }}>{groupRow(home, 'family', false)}</View> : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Icon name="nav-family" size={56} /></View>}
              </View>
            </Tile>
    </View>
  );
  const squadsTile = (
    <View ref={squadsRef} collapsable={false} style={{ width: sideW, height: squadH }}>
            <Tile index={2} width={sideW} height={squadH} tone="squad" onPress={() => openFamily(undefined, 'squads')} accessibilityLabel={t('family.tab')}>
              <View style={pad}>
                <TileHeader ink={th.onTint} title={t('family.tab')} addTone="squad" addLabel={t('family.createTitle')} onAdd={() => setSquadMenu(true)} />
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
                <TileHeader ink={th.onTint} title={t('family.friends')} addTone="periwinkle" addLabel={t('bd.addTitle')} onAdd={() => setAddingFriend(true)} />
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
          wide ? (
            <View style={{ flexDirection: 'row', gap: BENTO_GAP, alignItems: 'flex-start' }}>
              <View style={{ gap: BENTO_GAP }}>{familyTile}{squadsTile}</View>
              <View style={{ gap: BENTO_GAP }}>{friendsTile}</View>
            </View>
          ) : <>{familyTile}{squadsTile}<View style={{ flexDirection: 'row', gap: BENTO_GAP }}>{friendsTile}</View></>
        ) : null}
      </View>
      <Sheet visible={addMenu} onClose={() => setAddMenu(false)}>
        <View style={{ flexDirection: 'row', gap: BENTO_GAP }}>
          <BentoAction icon={<Icon name="nav-dogs" size={48} />} label={t('family.addDog')} onPress={() => { setAddMenu(false); router.push({ pathname: '/dogs/[id]', params: { id: 'new' } }); }} />
          {home?.isAdmin ? <BentoAction icon={<Icon name="tab-members" size={48} />} label={t('family.addMember')} onPress={() => { setAddMenu(false); setInviting(true); }} /> : null}
        </View>
      </Sheet>
      <Sheet visible={squadMenu} onClose={() => setSquadMenu(false)}>
        <View style={{ flexDirection: 'row', gap: BENTO_GAP }}>
          <BentoAction icon={<Icon name="nav-circle" size={48} />} label={t('family.createTitle')} onPress={() => { setSquadMenu(false); setCreating('squad'); }} />
          <BentoAction icon={<Icon name="ui-key" size={48} />} label={t('family.joinCode')} onPress={() => { setSquadMenu(false); setJoining(true); }} />
        </View>
      </Sheet>
      <JoinFamilySheet visible={joining} onClose={() => setJoining(false)} />
      <FamilyInviteSheet visible={inviting} onClose={() => setInviting(false)} familyId={home?.id ?? null} />
      <FamilyCreateSheet visible={creating !== null} kind={creating ?? 'squad'} onClose={() => setCreating(null)} />
      <AddFriendSheet visible={addingFriend} onClose={() => setAddingFriend(false)} />
    </Screen>
  );
}
