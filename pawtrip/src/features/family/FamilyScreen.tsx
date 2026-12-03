import { useState } from 'react';

import { useFamily } from '@/api/family';
import { BackButton, Header, Screen } from '@/components/ui/Screen';
import { RoundButton } from '@/features/circle/Bento';
import { useT } from '@/i18n';

import { FamilyPanel } from './FamilyPanel';
import { goBackTo } from '@/lib/nav';
import { runContainerReturn } from '@/lib/container-transform';

/** /family: my family (members, dogs, invitations). Reached from the circle. The title carries the family's name, the leader's edit button sits to its right. */
export function FamilyScreen() {
  const { t } = useT();
  const fam = useFamily();
  const [editMode, setEditMode] = useState(false); // edit mode: members can be removed, the name can be changed
  const name = fam.data?.family?.name;
  const edit = fam.data?.isAdmin ? <RoundButton glass={false} icon={editMode ? 'ui-save' : 'ui-pencil'} label={editMode ? t('family.done') : t('family.edit')} onPress={() => setEditMode((v) => !v)} /> : null;
  return (
    <Screen nav size="narrow" top={<Header title={name ? `${t('family.title')} · ${name}` : t('family.title')} showLeftInShell left={<BackButton label={t('nav.back')} onPress={() => runContainerReturn('family', () => goBackTo('/circle'))} />} right={edit} />}>
      <FamilyPanel editMode={editMode} />
    </Screen>
  );
}
