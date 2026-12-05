import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';

import { useGroupDogs } from '@/api/dogs';
import { useFamily } from '@/api/family';
import { Avatar, DogAvatar, MoreBubble, faceOverlap } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { BackButton, Header, Screen } from '@/components/ui/Screen';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { BENTO_GAP, BentoAction, BentoCard, RoundButton } from '@/features/circle/Bento';
import { Icon } from '@/components/ui/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { TYPE } from '@/constants/type';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { TransformBox, isTransforming, runContainerReturn, setContainerTransformTarget } from '@/lib/container-transform';
import { goBackTo } from '@/lib/nav';

import { JoinFamilySheet } from './FamilyCodeSheets';
import { FamilyCreateSheet } from './FamilySheets';

const MAX = 10; // faces per row (people, dogs); the rest as +N
const FACE = 28;

/** /squads: my squads, one row each (like the friends list). A row grows into that squad's page. */
export function SquadsScreen() {
  const { t } = useT();
  const th = useTheme();
  const fam = useFamily();
  const dogsOf = useGroupDogs();
  const squads = (fam.data?.squads ?? []).filter((g) => g.kind === 'squad');
  const [menu, setMenu] = useState(false);
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);
  const listRef = useRef<ComponentRef<typeof View>>(null);

  // arrived through the circle's colour: settle onto the list
  useEffect(() => {
    if (fam.isPending || !isTransforming()) return;
    let tries = 0;
    const id = setInterval(() => {
      tries += 1;
      listRef.current?.measureInWindow((x, y, width, height) => {
        if (width > 0 && height > 0) { setContainerTransformTarget({ x, y, width, height }); clearInterval(id); }
      });
      if (tries > 8) clearInterval(id);
    }, 60);
    return () => clearInterval(id);
  }, [fam.isPending]);

  return (
    <Screen nav size="narrow" top={<Header title={t('family.tab')} showLeftInShell left={<BackButton label={t('nav.back')} onPress={() => runContainerReturn('squads', () => goBackTo('/circle'))} />} right={<RoundButton tone="squad" label={t('family.createTitle')} onPress={() => setMenu(true)} />} />}>
      {fam.isPending ? <PageSkeleton cards={3} /> : (
        <View ref={listRef} collapsable={false} style={{ gap: BENTO_GAP, marginTop: 8 }}>
          {squads.length === 0 ? <EmptyState icon="mascot-friends" size={132} title={t('squads.emptyTitle')} /> : null}
          {squads.length > 0 ? (
            <BentoCard tone="squad">
              {squads.map((sq, n) => {
                const people = sq.members.filter((m) => m.status === 'accepted');
                const pets = dogsOf(sq);
                return (
                  <TransformBox key={sq.id} tkey="squad" color={th.squad}>
                    {(open) => (
                      <Pressable onPress={() => open(() => router.push({ pathname: '/family', params: { id: sq.id } }))} accessibilityRole="button" accessibilityLabel={sq.name} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: n ? 1.5 : 0, borderStyle: 'dashed', borderColor: th.line }}>
                        <View style={{ flex: 1, minWidth: 0, gap: 8 }}>
                          <Text display weight={800} size={TYPE.body} numberOfLines={1} style={{ color: th.onTint }}>{sq.name}</Text>
                          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 10, rowGap: 6 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                              {people.slice(0, MAX).map((m, i) => <View key={m.userId} style={{ marginLeft: i ? faceOverlap(FACE) : 0 }}><Avatar id={m.userId} name={m.name} url={m.avatar} size={FACE} /></View>)}
                              {people.length > MAX ? <MoreBubble n={people.length - MAX} size={FACE} border={th.squad} /> : null}
                            </View>
                            {pets.length > 0 ? (
                              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                {pets.slice(0, MAX).map((d, i) => <View key={d.id} style={{ marginLeft: i ? faceOverlap(FACE) : 0 }}><DogAvatar url={d.photo_url} size={FACE} border={2} /></View>)}
                                {pets.length > MAX ? <MoreBubble n={pets.length - MAX} size={FACE} border={th.squad} /> : null}
                              </View>
                            ) : null}
                          </View>
                        </View>
                        <Text plain color="muted" size={22} weight={800}>›</Text>
                      </Pressable>
                    )}
                  </TransformBox>
                );
              })}
            </BentoCard>
          ) : null}
        </View>
      )}
      <Sheet visible={menu} onClose={() => setMenu(false)}>
        <View style={{ flexDirection: 'row', gap: BENTO_GAP }}>
          <BentoAction icon={<Icon name="nav-circle" size={48} />} label={t('family.createTitle')} onPress={() => { setMenu(false); setCreating(true); }} />
          <BentoAction icon={<Icon name="ui-key" size={48} />} label={t('family.joinCode')} onPress={() => { setMenu(false); setJoining(true); }} />
        </View>
      </Sheet>
      <FamilyCreateSheet visible={creating} kind="squad" onClose={() => setCreating(false)} />
      <JoinFamilySheet visible={joining} onClose={() => setJoining(false)} />
    </Screen>
  );
}
