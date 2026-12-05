import { useState } from 'react';
import { View } from 'react-native';

import { useBuddies } from '@/api/buddies';
import { useCreateFamily, useFamily, useInviteToFamily, type GroupKind } from '@/api/family';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Field } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { GROUP_NAME_MAX } from '@/constants/type';
import { useToast } from '@/components/ui/Toast';
import { useT } from '@/i18n';
import { FamilyCodeSheet } from './FamilyCodeSheets';

/** Pick friends and invite them to my family. Used on the family page and straight from the circle. */
export function FamilyInviteSheet({ visible, onClose, familyId }: { visible: boolean; onClose: () => void; familyId: string | null }) {
  const { t } = useT();
  const toast = useToast();
  const fam = useFamily(familyId);
  const buddies = useBuddies();
  const invite = useInviteToFamily();
  const [picked, setPicked] = useState<string[]>([]);
  const [codeOpen, setCodeOpen] = useState(false);
  const memberIds = new Set((fam.data?.members ?? []).map((m) => m.userId));
  const invitable = (buddies.data ?? []).filter((b) => b.status === 'accepted' && !memberIds.has(b.userId));

  async function send() {
    const failed: string[] = [];
    let sent = 0;
    for (const id of picked) {
      const name = (buddies.data ?? []).find((b) => b.userId === id)?.name ?? '';
      try {
        await invite.mutateAsync({ familyId: familyId ?? '', userId: id });
        sent += 1;
      } catch (e) {
        const msg = e instanceof Error ? e.message : String((e as { message?: string })?.message ?? '');
        failed.push(msg.includes('already_in_family') ? t('family.errInOther', { name }) : msg.includes('not_a_friend') ? t('family.errNotFriend', { name }) : msg.includes('only the family admin') ? t('family.errOnlyAdmin') : t('common.saveFailed'));
      }
    }
    setPicked([]);
    if (failed.length) toast(failed[0]);
    else toast(t('family.invited'));
    if (sent > 0 || !failed.length) onClose();
  }

  return (
    <>
      <Sheet visible={visible} onClose={() => { onClose(); setPicked([]); }}>
        <Text weight={800} size={22} style={{ textAlign: 'center' }}>{t(fam.data?.family?.kind === 'family' ? 'family.inviteTitleF' : 'family.inviteTitle')}</Text>
        {invitable.length > 0 ? (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14, justifyContent: 'center' }}>
              {invitable.map((b) => (
                <Chip
                  key={b.userId}
                  icon={<Avatar id={b.userId} name={b.name} url={b.avatar} size={26} border={2} />}
                  label={b.name}
                  on={picked.includes(b.userId)}
                  onPress={() => setPicked((cur) => (cur.includes(b.userId) ? cur.filter((x) => x !== b.userId) : [...cur, b.userId]))}
                />
              ))}
            </View>
            <Button label={t('family.inviteBtn')} block disabled={picked.length === 0} loading={invite.isPending} onPress={send} style={{ marginTop: 12 }} />
          </>
        ) : null}
        {/* the second way in: a one-hour code anyone can type; whoever joins with it becomes the admin's friend */}
        <Button label={t('family.inviteCode')} icon="ui-key" variant="ghost" block onPress={() => { onClose(); setPicked([]); setCodeOpen(true); }} style={{ marginTop: invitable.length > 0 ? 8 : 16 }} />
      </Sheet>
      <FamilyCodeSheet visible={codeOpen} onClose={() => setCodeOpen(false)} familyId={familyId} familyName={fam.data?.family?.name ?? ''} kind={fam.data?.family?.kind} />
    </>
  );
}

/** Name a new family and create it. */
export function FamilyCreateSheet({ visible, onClose, onCreated, kind: wanted = 'squad' }: { visible: boolean; onClose: () => void; onCreated?: (id: string) => void; kind?: GroupKind }) {
  const { t } = useT();
  const toast = useToast();
  const create = useCreateFamily();
  const [name, setName] = useState('');
  // keep the kind while the sheet fades out (the parent resets its own value the moment it closes)
  const [kind, setKind] = useState(wanted);
  if (visible && kind !== wanted) setKind(wanted);
  async function submit() {
    try {
      const id = await create.mutateAsync({ name: name.trim(), kind });
      setName('');
      onClose();
      onCreated?.(id);
    } catch {
      toast(t('common.saveFailed'));
    }
  }
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Text weight={800} size={22} style={{ textAlign: 'center' }}>{t(kind === 'family' ? 'family.createFamily' : 'family.createTitle')}</Text>
      <Field value={name} onChangeText={setName} placeholder={t(kind === 'family' ? 'family.familyNamePh' : 'family.namePh')} maxLength={GROUP_NAME_MAX} autoFocus />
      <Button label={t('family.create')} block disabled={name.trim().length === 0} loading={create.isPending} onPress={submit} style={{ marginTop: 12 }} />
    </Sheet>
  );
}
