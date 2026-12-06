import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { useBuddies, useRespondBuddy, useRespondBuddyRelation, type Buddy } from '@/api/buddies';
import { useDismissNotification, useNotifications, type AppNotification } from '@/api/notifications';
import { useMyDogs } from '@/api/dogs';
import { useFamily, useRespondFamilyInvite } from '@/api/family';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { hasIcon, Icon } from '@/components/ui/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { Meta, Text } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { useTheme } from '@/hooks/use-theme';
import { useT, type Key } from '@/i18n';

/** Notifications above settings in the nav. For now: friend requests waiting for my answer. */
export type NotificationPreview = { key: string; id: string; name: string; avatar: string | null; text: string };

function RelationIcon({ relation }: { relation: string | null }) {
  const name = `rel-${relation}`;
  return hasIcon(name) ? <Icon name={name} size={28} /> : null;
}

export function NotificationBell({ size, box, radius, renderTrigger }: { size: number; box: number; radius: number; /** draw your own opener (a bento tile) instead of the bell: the total, a way to open the full list, and a preview of the newest items */ renderTrigger?: (info: { count: number; open: () => void; items: NotificationPreview[] }) => ReactNode }) {
  const { t } = useT();
  const th = useTheme();
  const toast = useToast();
  const buddies = useBuddies();
  const respond = useRespondBuddy();
  const respondRelation = useRespondBuddyRelation();
  const family = useFamily();
  const respondFamily = useRespondFamilyInvite();
  const myDogs = useMyDogs();
  const home = family.data?.home ?? null;
  // accepting a family invite leaves my current family: alone with dogs they come along, otherwise they stay
  const joinNote = (i: { familyId: string; kind: string }) => {
    if (i.kind !== 'family' || !home || home.id === i.familyId) return null;
    const alone = home.members.filter((m) => m.status === 'accepted').length <= 1;
    if (alone && !(myDogs.data ?? []).some((d) => d.family_id === home.id)) return null;
    return t(alone ? 'family.joinMoves' : 'family.joinLeaves');
  };
  const notifications = useNotifications();
  const dismiss = useDismissNotification();
  const answers = notifications.data ?? [];
  const [open, setOpen] = useState(false);
  const requests = (buddies.data ?? []).filter((b) => b.status === 'pending' && b.incoming);
  const invites = family.data?.invites ?? [];
  const relationAsks = (buddies.data ?? []).filter((b) => b.status === 'accepted' && b.relationProposed && !b.relationProposedByMe);
  const count = requests.length + invites.length + relationAsks.length + answers.length;

  async function answer(b: Buddy, accept: boolean) {
    try {
      await respond.mutateAsync({ from: b.userId, accept });
      toast(accept ? t('bd.joined', { name: b.name }) : t('bd.declined'));
    } catch {
      toast(t('common.saveFailed'));
    }
  }

  const answerText = (n: AppNotification) => t(`notif.${n.kind}` as Key, { name: n.actorName, rel: n.relation ? t(`rel.${n.relation}` as Key) : '', family: n.subject ?? '' });

  const items: NotificationPreview[] = [
    ...invites.map((i) => ({ key: `fam-${i.familyId}`, id: i.familyId, name: i.inviterName, avatar: null, text: t('family.invitesYou', { who: i.inviterName, name: i.familyName }) })),
    ...answers.map((n) => ({ key: `n-${n.id}`, id: n.actorId ?? n.id, name: n.actorName ?? '', avatar: n.actorAvatar ?? null, text: answerText(n) })),
    ...relationAsks.map((b) => ({ key: `rel-${b.userId}`, id: b.userId, name: b.name, avatar: b.avatar ?? null, text: t('friend.relAsks', { name: b.name, rel: t(`rel.${b.relationProposed}` as Key) }) })),
    ...requests.map((b) => ({ key: `req-${b.userId}`, id: b.userId, name: b.name, avatar: b.avatar ?? null, text: t('bd.wants', { who: b.name }) })),
  ];


  async function answerRelation(b: Buddy, accept: boolean) {
    try {
      await respondRelation.mutateAsync({ other: b.userId, accept });
      toast(accept ? t('friend.relNow', { rel: t(`rel.${b.relationProposed}` as Key) }) : t('bd.declined'));
    } catch {
      toast(t('common.saveFailed'));
    }
  }

  async function answerFamily(familyId: string, name: string, accept: boolean) {
    try {
      await respondFamily.mutateAsync({ familyId, accept });
      toast(accept ? t('family.joined', { name }) : t('bd.declined'));
    } catch {
      toast(t('common.saveFailed'));
    }
  }

  return (
    <>
      {renderTrigger ? renderTrigger({ count, open: () => setOpen(true), items }) : <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={t('notif.title')}
        hitSlop={4}
        style={{ width: box, height: box, borderRadius: radius, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="nav-notifications" size={size} />
        {count > 0 ? (
          <View style={{ position: 'absolute', top: 0, right: 0, minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4, backgroundColor: th.danger, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: th.card }}>
            <Text plain weight={800} size={11} style={{ color: '#FFFFFF' }}>{count}</Text>
          </View>
        ) : null}
      </Pressable>}
      <Sheet visible={open} onClose={() => setOpen(false)}>
        <Text weight={800} size={22} style={{ textAlign: 'center' }}>{t('notif.title')}</Text>
        <View style={{ marginTop: 12 }}>
          {count === 0 ? (
            <Text color="muted" weight={700} style={{ textAlign: 'center' }}>{t('notif.empty')}</Text>
          ) : (
            <>
            {invites.map((i) => (
              <View key={i.familyId} style={{ gap: 8, paddingVertical: 12, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: th.line }}>
                <Text weight={800} size={16}>{t('family.invitesYou', { who: i.inviterName, name: i.familyName })}</Text>
                {joinNote(i) ? <Text color="muted">{joinNote(i)}</Text> : null}
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Button label={t('family.accept')} small loading={respondFamily.isPending} onPress={() => answerFamily(i.familyId, i.familyName, true)} />
                  <Button label={t('bd.decline')} small variant="ghost" onPress={() => answerFamily(i.familyId, i.familyName, false)} />
                </View>
              </View>
            ))}
            {answers.map((n) => (
              <View key={n.id} style={{ gap: 8, paddingVertical: 12, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: th.line }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Avatar id={n.actorId ?? n.id} name={n.actorName} url={n.actorAvatar} size={44} />
                  <Text weight={800} size={16} style={{ flex: 1 }}>{answerText(n)}</Text>
                </View>
                <View style={{ flexDirection: 'row', paddingLeft: 56 }}>
                  <Button label={t('notif.dismiss')} small variant="ghost" onPress={() => dismiss.mutate(n.id)} />
                </View>
              </View>
            ))}
            {relationAsks.map((b) => (
              <View key={`rel-${b.userId}`} style={{ gap: 8, paddingVertical: 12, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: th.line }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Avatar id={b.userId} name={b.name} url={b.avatar} size={44} />
                  <RelationIcon relation={b.relationProposed} />
                  <Text weight={800} size={16} style={{ flex: 1 }}>{t('friend.relAsks', { name: b.name, rel: t(`rel.${b.relationProposed}` as Key) })}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 8, paddingLeft: 56 }}>
                  <Button label={t('bd.accept')} small onPress={() => answerRelation(b, true)} />
                  <Button label={t('bd.decline')} small variant="ghost" onPress={() => answerRelation(b, false)} />
                </View>
              </View>
            ))}
            {requests.map((b) => (
              <View key={b.userId} style={{ gap: 8, paddingVertical: 12, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: th.line }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Avatar id={b.userId} name={b.name} url={b.avatar} size={44} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text weight={800} size={16}>{t('bd.wants', { who: b.name })}</Text>
                    <Meta size={12} numberOfLines={1}>@{b.handle}</Meta>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 8, paddingLeft: 56 }}>
                  <Button label={t('bd.accept')} small onPress={() => answer(b, true)} loading={respond.isPending} />
                  <Button label={t('bd.decline')} small variant="ghost" onPress={() => answer(b, false)} />
                </View>
              </View>
            ))}
            </>
          )}
        </View>
      </Sheet>
    </>
  );
}
