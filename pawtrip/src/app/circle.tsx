import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { View } from 'react-native';

import { useBuddies } from '@/api/buddies';
import { useMyDogs } from '@/api/dogs';
import { useFamily } from '@/api/family';
import { Avatar, DogAvatar } from '@/components/ui/Avatar';
import { Icon } from '@/components/ui/Icon';
import { PressScale } from '@/components/ui/PressScale';
import { Header, Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { BENTO_GAP, Tile, TileHeader, bentoUnits } from '@/features/circle/Bento';
import { DogAccordion } from '@/features/circle/DogAccordion';
import { NotificationTile } from '@/features/circle/NotificationTile';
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
  const [creating, setCreating] = useState(false);
  const [addingFriend, setAddingFriend] = useState(false);
  const { wide } = useLayout();
  const familyRef = useRef<ComponentRef<typeof View>>(null);
  const friendsRef = useRef<ComponentRef<typeof View>>(null);
  const dogsRef = useRef<ComponentRef<typeof View>>(null);
  const { col, row: phoneRow } = bentoUnits(width);
  // phone: everything stacked, full width. Wide: the dogs hero on the left, family and friends stacked on the right.
  const half = Math.max(0, (width - BENTO_GAP) / 2);
  const row = wide ? Math.round(((width - 3 * BENTO_GAP) / 4) * 0.9) : phoneRow;
  const sideW = wide ? half : col * 2 + BENTO_GAP;
  const heroW = sideW;
  const heroH = row * 2 + BENTO_GAP;
  const small = Math.max(0, (sideW - BENTO_GAP) / 2); // a 1×1 card
  const list = dogs.data ?? [];
  const friends = (buddies.data ?? []).filter((b) => b.status === 'accepted');
  const family = fam.data?.family ?? null;
  const members = fam.data?.members ?? [];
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
  const openFamily = () => {
    if (!familyRef.current) return router.push('/family');
    // if the measurement never answers (some phones), just go
    let answered = false;
    const fallback = setTimeout(() => { if (!answered) { answered = true; router.push('/family'); } }, 250);
    familyRef.current.measureInWindow((x, y, w, h) => {
      if (answered) return;
      answered = true;
      clearTimeout(fallback);
      if (!w || !h) return router.push('/family');
      runContainerTransform({ x, y, width: w, height: h, color: th.apricot, radius: 24 }, () => router.push('/family'), 'family');
    });
  };
  const familyTile = (
    <View ref={familyRef} collapsable={false} style={{ width: sideW, height: row }}>
            <Tile index={1} width={sideW} height={row} tone="apricot" onPress={openFamily} accessibilityLabel={t('family.tab')}>
              <View style={pad}>
                <TileHeader ink={th.onTint} title={family ? `${t('family.tab')} · ${family.name}` : t('family.tab')} addLabel={family ? t('family.invite') : t('family.createTitle')} onAdd={() => (family ? setInviting(true) : setCreating(true))} />
                {family ? (
                  <View style={{ flex: 1, justifyContent: 'center' }}>
                    <View style={{ flex: 1 }}>
                      <PeopleRow ink={th.onTint} groups={[
                        members.map((m) => ({ key: m.userId, name: m.name, avatar: <Avatar id={m.userId} name={m.name} url={m.avatar} size={34} /> })),
                        list.map((d) => ({ key: d.id, name: d.name, avatar: <DogAvatar url={d.photo_url} size={34} /> })),
                      ]} />
                    </View>
                  </View>
                ) : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Icon name="nav-family" size={56} /></View>}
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
    <View ref={friendsRef} collapsable={false} style={{ width: small, height: row }}>
            <Tile index={2} width={small} height={row} tone="periwinkle" onPress={openFriends} accessibilityLabel={t('family.friends')}>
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

  const notifyTile = <NotificationTile index={3} width={small} height={row} />;

  return (
    <Screen nav size={wide ? "wide" : "narrow"} top={<Header title={t('circle.title')} />}>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ marginTop: 8, gap: BENTO_GAP }}>
        {width > 0 ? (
          <>
            {wide ? (
              <View style={{ flexDirection: 'row', gap: BENTO_GAP, alignItems: 'flex-start' }}>
                {heroTile}
                <View style={{ gap: BENTO_GAP }}>{familyTile}<View style={{ flexDirection: 'row', gap: BENTO_GAP }}>{friendsTile}{notifyTile}</View></View>
              </View>
            ) : <>{heroTile}{familyTile}<View style={{ flexDirection: 'row', gap: BENTO_GAP }}>{friendsTile}{notifyTile}</View></>}
          </>
        ) : null}
      </View>
      <FamilyInviteSheet visible={inviting} onClose={() => setInviting(false)} />
      <FamilyCreateSheet visible={creating} onClose={() => setCreating(false)} />
      <AddFriendSheet visible={addingFriend} onClose={() => setAddingFriend(false)} />
    </Screen>
  );
}
