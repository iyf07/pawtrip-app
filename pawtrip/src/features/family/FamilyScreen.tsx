import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { useFamily, type GroupKind } from '@/api/family';
import { Icon } from '@/components/ui/Icon';
import { BackButton, Header, Screen } from '@/components/ui/Screen';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { TYPE } from '@/constants/type';
import { BENTO_GAP, BentoAction, RoundButton } from '@/features/circle/Bento';
import { useT } from '@/i18n';

import { JoinFamilySheet } from './FamilyCodeSheets';
import { FamilyPanel } from './FamilyPanel';
import { SquadDogsSheet } from './SquadDogsSheet';
import { FamilyCreateSheet, FamilyInviteSheet } from './FamilySheets';
import { goBackTo } from '@/lib/nav';
import { runContainerReturn } from '@/lib/container-transform';

/**
 * /family: my squads (a person can be in several). The title carries the shown squad's name, the leader's edit button sits
 * to its right; a row of squad chips switches between squads and a plus makes a new one or joins with a code.
 */
export function FamilyScreen() {
  const { t } = useT();
  const params = useLocalSearchParams<{ id?: string }>();
  const [picked, setPicked] = useState<string | null>(params.id ?? null);
  const fam = useFamily(picked);
  const [pickDogs, setPickDogs] = useState(false);
  const [editMode, setEditMode] = useState(false); // edit mode: members can be removed, the name can be changed
  const [menu, setMenu] = useState(false);
  const [creating, setCreating] = useState<GroupKind | null>(null);
  const [joining, setJoining] = useState(false);
  const [inviting, setInviting] = useState(false);
  const name = fam.data?.family?.name;
  const isFamily = fam.data?.family?.kind === 'family';
  const edit = fam.data?.isAdmin ? <RoundButton icon={editMode ? 'ui-save' : 'ui-pencil'} label={editMode ? t('family.done') : t(isFamily ? 'family.editF' : 'family.edit')} onPress={() => setEditMode((v) => !v)} /> : null;
  const right = fam.data?.family ? <View style={{ flexDirection: 'row', gap: 8 }}>{edit}<RoundButton tone={isFamily ? 'apricot' : 'squad'} label={t(isFamily ? 'family.addDog' : 'family.addMember')} onPress={() => setMenu(true)} /></View> : null;
  return (
    <Screen nav size="narrow" top={<Header title={fam.isPending && !name ? '' : t(isFamily ? 'family.household' : 'family.title')} subtitleNode={name ? <Text weight={800} size={TYPE.body} numberOfLines={1}>{name}</Text> : undefined} sideWidth={64} showLeftInShell left={<BackButton label={t('nav.back')} onPress={() => runContainerReturn(isFamily ? 'family' : 'squad', () => goBackTo(isFamily ? '/circle' : '/squads'))} />} right={right} />}>
      <FamilyPanel editMode={editMode} familyId={picked} onCreated={(id) => { setEditMode(false); setPicked(id); }} onLeft={() => { setEditMode(false); setPicked(null); }} />
      <Sheet visible={menu} onClose={() => setMenu(false)}>
        {isFamily ? (
          // a family's plus: its own things, never "create a squad"
          <View style={{ flexDirection: 'row', gap: BENTO_GAP }}>
            <BentoAction icon={<Icon name="nav-dogs" size={48} />} label={t('family.addDog')} onPress={() => { setMenu(false); router.push({ pathname: '/dogs/[id]', params: { id: 'new' } }); }} />
            {fam.data?.isAdmin ? <BentoAction icon={<Icon name="tab-members" size={48} />} label={t('family.addMember')} onPress={() => { setMenu(false); setInviting(true); }} /> : null}
            <BentoAction icon={<Icon name="ui-key" size={48} />} label={t('family.joinCode')} onPress={() => { setMenu(false); setJoining(true); }} />
          </View>
        ) : (
        <View style={{ flexDirection: 'row', gap: BENTO_GAP }}>
          {fam.data?.isAdmin ? <BentoAction icon={<Icon name="tab-members" size={48} />} label={t('family.addMember')} onPress={() => { setMenu(false); setInviting(true); }} /> : null}
          {fam.data?.home ? <BentoAction icon={<Icon name="nav-dogs" size={48} />} label={t('family.addMyDogs')} onPress={() => { setMenu(false); setPickDogs(true); }} /> : null}
          {fam.data?.home ? null : <BentoAction icon={<Icon name="nav-family" size={48} />} label={t('family.createFamily')} onPress={() => { setMenu(false); setCreating('family'); }} />}
          <BentoAction icon={<Icon name="ui-key" size={48} />} label={t('family.joinCode')} onPress={() => { setMenu(false); setJoining(true); }} />
        </View>
        )}
      </Sheet>
      {fam.data?.family && !isFamily ? <SquadDogsSheet visible={pickDogs} onClose={() => setPickDogs(false)} squadId={fam.data.family.id} /> : null}
      <FamilyCreateSheet visible={creating !== null} kind={creating ?? 'squad'} onClose={() => setCreating(null)} onCreated={(id) => { setEditMode(false); setPicked(id); }} />
      <FamilyInviteSheet visible={inviting} onClose={() => setInviting(false)} familyId={fam.data?.family?.id ?? null} />
      <JoinFamilySheet visible={joining} onClose={() => setJoining(false)} />
    </Screen>
  );
}
