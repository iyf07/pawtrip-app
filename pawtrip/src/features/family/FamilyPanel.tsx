import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, View } from 'react-native';

import { router, useLocalSearchParams } from 'expo-router';
import { useDeleteDog, useMyDogs, useSquadDogs } from '@/api/dogs';
import {
  useFamily,
  useDisbandFamily,
  useLeaveFamily,
  useRespondFamilyInvite,
  useRemoveFamilyMember,
  useRenameFamily,
  type FamilyMember,
  type GroupKind,
} from '@/api/family';
import { Unfold } from '@/components/ui/Unfold';
import { JoinFamilySheet } from './FamilyCodeSheets';
import { FamilyCreateSheet, FamilyInviteSheet } from './FamilySheets';
import { Image } from 'expo-image';
import { InterestIcon } from '@/components/InterestIcon';
import { Chip } from '@/components/ui/Chip';
import { ExpandBlock } from '@/components/ExpandCard';
import { normalizeInterests } from '@/constants/options';
import { TransformBox, isTransforming, setContainerTransformTarget } from '@/lib/container-transform';
import { BENTO_GAP, BentoAction, BentoCard, BentoColumns } from '@/features/circle/Bento';
import { dogColor } from '@/features/circle/dogColor';
import { Avatar, DogAvatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/EmptyState';
import { Icon } from '@/components/ui/Icon';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { ConfirmSheet, Sheet } from '@/components/ui/Sheet';
import { Meta, Text } from '@/components/ui/Text';
import { GROUP_NAME_MAX } from '@/constants/type';
import { useToast } from '@/components/ui/Toast';
import { Reveal } from '@/components/ui/Reveal';
import { useAuth } from '@/auth/AuthProvider';
import { useTheme } from '@/hooks/use-theme';
import { useT, type Key } from '@/i18n';

/** The members' interests added together: the ones several people share come first, with how many share them. */
function FamilyInterests({ index, members, family, from }: { from: number; index: number; members: FamilyMember[]; family: boolean }) {
  const { t } = useT();
  const counts = new Map<string, number>();
  for (const m of members.filter((x) => x.status === 'accepted')) for (const i of normalizeInterests(m.interests)) counts.set(i, (counts.get(i) ?? 0) + 1);
  const list = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  return (
    <BentoCard index={index} tone="aqua" title={t(family ? 'family.interestsF' : 'family.interests')}>
      {list.length === 0 ? <Icon name="empty-discover" size={56} style={{ alignSelf: 'center' }} /> : (
        <ExpandBlock id="family-interests" max={3} revealFrom={from} icons={list.map(([i]) => ({ key: i, node: <InterestIcon interest={i} size={52} />, label: t(`interest.${i}` as Key) }))}
          rows={[<View key="all" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{list.map(([i, n]) => <Chip key={i} icon={<InterestIcon interest={i} size={32} />} label={n > 1 ? `${t(`interest.${i}` as Key)} ×${n}` : t(`interest.${i}` as Key)} on={n > 1} />)}</View>]} />
      )}
    </BentoCard>
  );
}

/** The family tab on the friends page: create a family, invite friends, see members, leave. Members share all their dogs. */
export function FamilyPanel({ editMode, familyId, onCreated, onLeft }: { editMode: boolean; familyId: string | null; onCreated?: (id: string) => void; onLeft?: () => void }) {
  const { t } = useT();
  const th = useTheme();
  const toast = useToast();
  const { userId } = useAuth();
  const fam = useFamily(familyId);
  const dogs = useMyDogs();
  const squadDogs = useSquadDogs(fam.data?.family?.kind === 'squad' ? fam.data.family.id : null);
  const cardRef = useRef<ComponentRef<typeof View>>(null);
  // arriving through a container transform: tell it where the name + members block sits so the shape can settle onto it
  useEffect(() => {
    if (!isTransforming()) return;
    let tries = 0;
    const id = setInterval(() => {
      tries += 1;
      if (cardRef.current) cardRef.current.measureInWindow((x, y, w, h) => { if (w > 0) { setContainerTransformTarget({ x, y, width: w, height: h }); clearInterval(id); } });
      if (tries > 8) clearInterval(id);
    }, 60);
    return () => clearInterval(id);
  }, []);
  const rename = useRenameFamily();
  const remove = useRemoveFamilyMember();
  const deleteDog = useDeleteDog();
  const [askDog, setAskDog] = useState<{ id: string; name: string } | null>(null); // a dog the admin is about to delete
  const leave = useLeaveFamily();
  const disband = useDisbandFamily();
  const respond = useRespondFamilyInvite();
  const params = useLocalSearchParams<{ invite?: string; create?: string }>(); // the circle's "+" opens these
  const [creating, setCreating] = useState<GroupKind | null>(params.create === '1' ? 'squad' : null);
  const [joining, setJoining] = useState(false);
  const [inviting, setInviting] = useState(params.invite === '1');
  // pencil edit mode (admin): rename, remove members, disband
  const [editName, setEditName] = useState<string | null>(null); // the rename sheet
  const [askLeave, setAskLeave] = useState(false);
  const [askRemove, setAskRemove] = useState<{ id: string; name: string } | null>(null);

  async function run(fn: () => Promise<unknown>, done?: string) {
    try {
      await fn();
      if (done) toast(done);
    } catch {
      toast(t('common.saveFailed'));
    }
  }

  if (fam.isPending) return <PageSkeleton cards={2} />;
  const state = fam.data;
  const fk = (base: string) => (state?.family?.kind === 'family' ? `${base}F` : base) as Key;
  if (!state?.family) {
    return (
      <View style={{ gap: 12, marginTop: 8 }}>
        <EmptyState icon="nav-family" title={t('family.emptyF')} />
        {(state?.invites ?? []).map((i) => (
          <BentoCard key={i.familyId} index={0}>
            <Text weight={800} size={16}>{t('family.invitesYou', { who: i.inviterName, name: i.familyName })}</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <Button label={t('family.accept')} small loading={respond.isPending} onPress={() => run(() => respond.mutateAsync({ familyId: i.familyId, accept: true }), t('family.joined', { name: i.familyName }))} />
              <Button label={t('bd.decline')} small variant="ghost" onPress={() => run(() => respond.mutateAsync({ familyId: i.familyId, accept: false }), t('bd.declined'))} />
            </View>
          </BentoCard>
        ))}
        <View style={{ flexDirection: 'row', gap: BENTO_GAP }}>
          <BentoAction index={1} icon={<Icon name="nav-family" size={40} />} label={t('family.createFamily')} onPress={() => setCreating('family')} />
          <BentoAction index={2} icon={<Icon name="nav-circle" size={40} />} label={t('family.createTitle')} onPress={() => setCreating('squad')} />
          <BentoAction index={3} icon={<Icon name="ui-key" size={40} />} label={t('family.joinCode')} onPress={() => setJoining(true)} />
        </View>
        <JoinFamilySheet visible={joining} onClose={() => setJoining(false)} />
        <FamilyCreateSheet visible={creating !== null} kind={creating ?? 'squad'} onClose={() => setCreating(null)} onCreated={onCreated} />
      </View>
    );
  }

  // a family shows its own dogs, a squad the dogs added to it; a family adds new ones, a squad only picks from my family's
  const shownDogs = state.family.kind === 'family' ? (dogs.data ?? []).filter((d) => d.family_id === state.family!.id) : (squadDogs.data ?? []);
  return (
    <View style={{ gap: 12, marginTop: 8 }}>
      <BentoColumns
        left={<>
          <View ref={cardRef} collapsable={false}>
          <BentoCard index={0} tone={state.family.kind === 'family' ? 'apricot' : 'squad'} style={{ gap: 22 }}>
            <Unfold show={!!state.isAdmin && editMode} gap={22}>
              <Pressable accessibilityRole="button" accessibilityLabel={t('family.rename')} onPress={() => setEditName(state.family!.name)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <Text weight={800} size={32} numberOfLines={1} style={{ flex: 1, color: th.onTint }}>{state.family.name}</Text>
                <Icon name="ui-pencil" size={28} />
              </Pressable>
            </Unfold>
            <Text weight={800} size={13} color="muted" style={{ marginBottom: -10 }}>{t('group.members')}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
              {state.members.map((m, mi) => (
                <Reveal key={m.userId} index={1 + mi} style={{ width: 88, alignItems: 'center', gap: 6 }}>
                  <View>
                    <Avatar id={m.userId} name={m.name} url={m.avatar} size={76} />
                    {m.role === 'admin' ? <View accessible accessibilityLabel={t('family.adminBadge')} style={{ position: 'absolute', top: -8, right: -6 }}><Icon name="nav-admin" size={30} /></View> : null}
                    <Unfold show={!!state.isAdmin && editMode && m.userId !== userId} mode="pop" style={{ position: 'absolute', top: -6, right: -6 }}>
                      <Pressable accessibilityRole="button" accessibilityLabel={t(fk('family.remove'))} hitSlop={8} onPress={() => setAskRemove({ id: m.userId, name: m.name })} style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: th.danger, borderWidth: 2, borderColor: th.card, alignItems: 'center', justifyContent: 'center' }}>
                        <Text plain weight={800} size={14} style={{ color: '#FFFFFF', lineHeight: 16 }}>✕</Text>
                      </Pressable>
                    </Unfold>
                  </View>
                  <Text weight={700} size={14} numberOfLines={1} style={{ maxWidth: 88, textAlign: 'center' }}>{m.name}</Text>
                  {m.status === 'pending' ? <Meta weight={700} size={11}>{t('family.pending')}</Meta> : null}
                </Reveal>
              ))}
            </View>
            <Unfold show={shownDogs.length > 0} gap={22}>
              <View style={{ gap: 12, paddingTop: 22, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: th.line }}>
              <Text weight={800} size={13} color="muted" style={{ marginBottom: -10 }}>{t('group.dogs')}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>
                {shownDogs.map((d, di) => (
                  <Reveal key={d.id} index={1 + state.members.length + di}><View><TransformBox tkey="dog" color={dogColor(d.id, th)}>{(open) => (
                  <Pressable onPress={() => open(() => router.push({ pathname: '/dogs/[id]', params: { id: d.id } }))} accessibilityRole="button" accessibilityLabel={d.name} style={{ width: 88, alignItems: 'center', gap: 6 }}>
                    <View style={{ width: 76, height: 76, borderRadius: 38, overflow: 'hidden', backgroundColor: dogColor(d.id, th), alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: th.dogRing }}>
                      {d.photo_url ? <Image source={{ uri: d.photo_url }} transition={300} cachePolicy="memory-disk" contentFit="cover" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} /> : <DogAvatar url={null} size={40} border={0} />}
                    </View>
                    <Text weight={700} size={14} numberOfLines={1} style={{ maxWidth: 88, textAlign: 'center' }}>{d.name}</Text>
                  </Pressable>
                  )}</TransformBox>
                  <Unfold show={!!state.isAdmin && editMode && state.family?.kind === 'family'} mode="pop" style={{ position: 'absolute', top: -6, right: 2 }}>
                    <Pressable accessibilityRole="button" accessibilityLabel={t('dog.remove')} hitSlop={8} onPress={() => setAskDog({ id: d.id, name: d.name })} style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: th.danger, borderWidth: 2, borderColor: th.card, alignItems: 'center', justifyContent: 'center' }}>
                      <Text plain weight={800} size={14} style={{ color: '#FFFFFF', lineHeight: 16 }}>✕</Text>
                    </Pressable>
                  </Unfold>
                  </View></Reveal>
                ))}
              </View>
              </View>
            </Unfold>
          </BentoCard>
          </View>
        </>}
        right={<FamilyInterests index={1} from={2} members={state.members} family={state.family.kind === 'family'} />}
      />
      {state.isAdmin ? null : (
        // the last thing on the page
        <View style={{ flexDirection: 'row' }}>
          <BentoAction index={4} danger label={t(fk('family.leave'))} onPress={() => setAskLeave(true)} />
        </View>
      )}

      <FamilyInviteSheet visible={inviting} onClose={() => setInviting(false)} familyId={state.family.id} />

      <Sheet visible={editName !== null} onClose={() => setEditName(null)}>
        <Text weight={800} size={22} style={{ textAlign: 'center' }}>{t(fk('family.edit'))}</Text>
        <Field accessibilityLabel={t('family.namePh')} value={editName ?? ''} onChangeText={setEditName} placeholder={t('family.namePh')} maxLength={GROUP_NAME_MAX} autoFocus />
        <Button label={t('nav.save')} block disabled={!editName?.trim()} loading={rename.isPending} style={{ marginTop: 12 }}
          onPress={() => run(async () => { const n = (editName ?? '').trim(); if (n && n !== state.family!.name) await rename.mutateAsync({ familyId: state.family!.id, name: n }); setEditName(null); }, t('toast.saved'))} />
        <Button label={t(fk('family.disband'))} variant="danger" block style={{ marginTop: 8 }} onPress={() => { setEditName(null); setAskLeave(true); }} />
      </Sheet>
      <ConfirmSheet
        visible={askLeave}
        title={t(fk(state.isAdmin ? 'family.disbandTitle' : 'family.leaveTitle'))}
        body={t(fk(state.isAdmin ? 'family.disbandBody' : 'family.leaveBody'))}
        confirmLabel={t(fk(state.isAdmin ? 'family.disband' : 'family.leave'))}
        danger
        busy={leave.isPending || disband.isPending}
        onConfirm={() => run(async () => { if (state.isAdmin) await disband.mutateAsync(state.family!.id); else await leave.mutateAsync(state.family!.id); setAskLeave(false); onLeft?.(); }, t(fk(state.isAdmin ? 'family.disbanded' : 'family.left')))}
        onClose={() => setAskLeave(false)}
      />
      <ConfirmSheet
        visible={askDog !== null}
        title={t('dog.removeTitle')}
        body={t('dog.removeBody', { name: askDog?.name ?? '' })}
        confirmLabel={t('dog.remove')}
        danger
        busy={deleteDog.isPending}
        onConfirm={() => run(async () => { await deleteDog.mutateAsync(askDog!.id); setAskDog(null); }, t('toast.deleted'))}
        onClose={() => setAskDog(null)}
      />
      <ConfirmSheet
        visible={askRemove !== null}
        title={t(fk('family.removeTitle'), { name: askRemove?.name ?? '' })}
        body={t(fk('family.removeBody'), { name: askRemove?.name ?? '' })}
        confirmLabel={t(fk('family.remove'))}
        danger
        busy={remove.isPending}
        onConfirm={() => run(async () => { await remove.mutateAsync({ familyId: state.family!.id, userId: askRemove!.id }); setAskRemove(null); })}
        onClose={() => setAskRemove(null)}
      />
    </View>
  );
}
