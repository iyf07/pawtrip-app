import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

import { useFamily, type GroupKind } from '@/api/family';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { BackButton, Header, Screen } from '@/components/ui/Screen';
import { Sheet } from '@/components/ui/Sheet';
import { BENTO_GAP, BentoAction, RoundButton } from '@/features/circle/Bento';
import { useT } from '@/i18n';

import { JoinFamilySheet } from './FamilyCodeSheets';
import { FamilyPanel } from './FamilyPanel';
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
  const [editMode, setEditMode] = useState(false); // edit mode: members can be removed, the name can be changed
  const [menu, setMenu] = useState(false);
  const [creating, setCreating] = useState<GroupKind | null>(null);
  const [joining, setJoining] = useState(false);
  const [inviting, setInviting] = useState(false);
  const name = fam.data?.family?.name;
  const squads = (fam.data?.squads ?? []).filter((g) => g.kind === 'squad'); // a family never switches to a squad, nor a squad to the family
  const isFamily = fam.data?.family?.kind === 'family';
  const edit = fam.data?.isAdmin ? <RoundButton icon={editMode ? 'ui-save' : 'ui-pencil'} label={editMode ? t('family.done') : t(isFamily ? 'family.editF' : 'family.edit')} onPress={() => setEditMode((v) => !v)} /> : null;
  const right = fam.data?.family ? <View style={{ flexDirection: 'row', gap: 8 }}>{edit}<RoundButton label={t(isFamily ? 'family.addDog' : 'family.createTitle')} onPress={() => setMenu(true)} /></View> : null;
  return (
    <Screen nav size="narrow" top={<Header title={name ? `${t(isFamily ? 'family.household' : 'family.title')} · ${name}` : fam.isPending ? '' : t(isFamily ? 'family.household' : 'family.title')} sideWidth={!isFamily && squads.length ? 84 : 64} showLeftInShell left={<BackButton label={t('nav.back')} onPress={() => runContainerReturn('family', () => goBackTo('/circle'))} />} right={right} />}>
      {!isFamily && squads.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 8 }}>
          {squads.map((s) => <Chip key={s.id} label={s.name} on={s.id === fam.data?.family?.id} onPress={() => { setEditMode(false); setPicked(s.id); }} />)}
        </ScrollView>
      ) : null}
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
          {fam.data?.home ? null : <BentoAction icon={<Icon name="nav-family" size={48} />} label={t('family.createFamily')} onPress={() => { setMenu(false); setCreating('family'); }} />}
          <BentoAction icon={<Icon name="nav-circle" size={48} />} label={t('family.createTitle')} onPress={() => { setMenu(false); setCreating('squad'); }} />
          <BentoAction icon={<Icon name="ui-key" size={48} />} label={t('family.joinCode')} onPress={() => { setMenu(false); setJoining(true); }} />
        </View>
        )}
      </Sheet>
      <FamilyCreateSheet visible={creating !== null} kind={creating ?? 'squad'} onClose={() => setCreating(null)} onCreated={(id) => { setEditMode(false); setPicked(id); }} />
      <FamilyInviteSheet visible={inviting} onClose={() => setInviting(false)} familyId={fam.data?.family?.id ?? null} />
      <JoinFamilySheet visible={joining} onClose={() => setJoining(false)} />
    </Screen>
  );
}
