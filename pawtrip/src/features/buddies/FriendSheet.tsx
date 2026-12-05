import { useEffect, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';

import { RELATIONS, useRespondBuddyRelation, useSetBuddyRelation, useWithdrawBuddyRelation, type Buddy, type FriendDog } from '@/api/buddies';
import { ExpandGroup } from '@/components/ExpandCard';
import { DietBlock, DogInterestsBlock, InterestsBlock, ScaleBlock } from '@/components/TraitBlocks';
import { PersonTraits } from '@/components/PersonTraits';
import { DogTraits } from '@/components/DogTraits';
import { scaleStem } from '@/components/ScaleInput';
import { Avatar, DogAvatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { ConfirmSheet } from '@/components/ui/Sheet';
import { Meta, Text } from '@/components/ui/Text';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { useSettings } from '@/api/profile';
import { weightIn } from '@/lib/dog-weight';
import { useTheme } from '@/hooks/use-theme';
import { DOG_SCALES, dogScales, PERSON_SCALES } from '@/constants/options';
import { useT, type Key } from '@/i18n';
import { BENTO_GAP, BentoAction, BentoCard, BentoColumns, PersonHeader } from '@/features/circle/Bento';

/** Folds its children away: the height and opacity follow `open`. */
function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  const [h, setH] = useState(0);
  const [p] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(p, { toValue: open ? 1 : 0, duration: 300, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start();
  }, [open, p]);
  return (
    <Animated.View style={{ overflow: 'hidden', height: p.interpolate({ inputRange: [0, 1], outputRange: [0, h] }), opacity: p }}>
      <View onLayout={(e) => setH(e.nativeEvent.layout.height)} style={{ position: 'absolute', left: 0, right: 0, top: 0, gap: 10 }}>{children}</View>
    </Animated.View>
  );
}

function DogCard({ dog, index }: { dog: FriendDog; index: number }) {
  const { t } = useT();
  const unit = useSettings().data?.weight_unit === 'kg' ? 'kg' : 'lb';
  const scales = dogScales(dog);
  const weight = weightIn(dog.weight_lb, unit);
  const [open, setOpen] = useState(false); // name, weight and tags first; a tap opens the preferences, another folds them
  return (
    <BentoCard index={index} tone="butter" title={dog.name}>
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={dog.name} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <DogAvatar url={dog.photo_url} size={60} />
        <View style={{ flex: 1, minWidth: 0 }}>{weight ? <Meta>{weight}</Meta> : null}<DogTraits dog={dog} /></View>
        <Text plain color="muted" size={18} weight={800}>{open ? '⌃' : '⌄'}</Text>
      </Pressable>
      <Fold open={open}>
        <ScaleBlock id={`${dog.id}-scales`} fields={DOG_SCALES} values={scales} describe={(f, v) => t(`scale.${scaleStem(f)}.${v}.description` as Key)} />
        <DogInterestsBlock id={`${dog.id}-interests`} values={dog.interests} />
      </Fold>
    </BentoCard>
  );
}

export function FriendSheet({ buddy, onClose, onRemove, headerRef }: { buddy: Buddy | null; onClose: () => void; onRemove?: (b: Buddy) => void; headerRef?: (el: ComponentRef<typeof View> | null) => void }) {
  const { t, locale } = useT();
  const th = useTheme();
  const setRelation = useSetBuddyRelation();
  const respondRelation = useRespondBuddyRelation();
  const withdrawRelation = useWithdrawBuddyRelation();
  const [now] = useState(() => Date.now());
  const [confirm, setConfirm] = useState(false);
  if (!buddy) return null;
  const days = Math.max(0, Math.floor((now - new Date(buddy.since).getTime()) / 86400000));
  const dogCount = buddy.dogs.length;
  return (
    <ExpandGroup><View style={{ gap: BENTO_GAP, marginTop: 8 }}>
      <View ref={headerRef} collapsable={false}>
      <PersonHeader index={0} color={th.periwinkle} avatar={<Avatar id={buddy.userId} name={buddy.name} url={buddy.avatar} size={84} />} title={buddy.name} subtitle={`@${buddy.handle}`}>
        <PersonTraits size={12} profile={buddy.traits} />
      </PersonHeader>
      </View>
      <BentoColumns
        left={<>
      {buddy.dogs.map((dog, i) => <DogCard key={dog.id} dog={dog} index={1 + i} />)}
      <BentoCard index={1 + dogCount} tone="aqua" title={t('profile.travelStyle')}>
        <ScaleBlock id="scales" fields={PERSON_SCALES} values={buddy.traits} describe={(f, v) => t(`scale.${f}.${v}.description` as Key)} />
      </BentoCard>
        </>}
        right={<>
      <BentoCard index={2 + dogCount} tone="aqua" title={t('profile.interests')}>
        <InterestsBlock id="interests" value={buddy.interests} empty={t('friend.emptyInterests')} />
      </BentoCard>
      <BentoCard index={3 + dogCount} tone="aqua" title={t('profile.diet')}>
        <DietBlock id="diet" value={buddy.diet} empty={t('friend.emptyDiet')} />
      </BentoCard>
      <BentoCard index={4 + dogCount} tone="periwinkle" title={t('friend.relationship')}>
        {buddy.status === 'accepted' ? <View style={{ alignItems: 'center', gap: 6 }}>
          <Icon name="tab-members" size={56} />
          <Text weight={800} size={18} style={{ textAlign: 'center' }}>{t('friend.since', { date: new Date(buddy.since).toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' }) })}</Text>
          <Meta weight={700}>{days > 0 ? t('friend.days', { n: days }) : t('friend.daysToday')}</Meta>
        </View> : <Meta style={{ textAlign: 'center' }}>{t('bd.pending')}</Meta>}
        {buddy.status === 'accepted' ? <View style={{ alignItems: 'center', gap: 12 }}>
          {buddy.relation ? <Text weight={800} size={18}>{t('friend.relNow', { rel: t(`rel.${buddy.relation}` as Key) })}</Text> : null}
          {buddy.relationProposed && !buddy.relationProposedByMe ? <View style={{ alignItems: 'center', gap: 8 }}>
            <Text weight={700} style={{ textAlign: 'center' }}>{t('friend.relAsks', { name: buddy.name, rel: t(`rel.${buddy.relationProposed}` as Key) })}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button label={t('bd.accept')} small onPress={() => respondRelation.mutate({ other: buddy.userId, accept: true })} />
              <Button label={t('bd.decline')} small variant="ghost" onPress={() => respondRelation.mutate({ other: buddy.userId, accept: false })} />
            </View>
          </View> : null}
          {buddy.relationProposed && buddy.relationProposedByMe ? <View style={{ alignItems: 'center', gap: 4 }}>
            <Meta weight={700} style={{ textAlign: 'center' }}>{t('friend.relProposedMe', { rel: t(`rel.${buddy.relationProposed}` as Key) })}</Meta>
            <Button label={t('friend.relWithdraw')} small variant="text" onPress={() => withdrawRelation.mutate(buddy.userId)} style={{ alignSelf: 'center' }} />
          </View> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {RELATIONS.map((r) => <Chip key={r} label={t(`rel.${r}` as Key)} on={buddy.relation === r || (buddy.relationProposedByMe && buddy.relationProposed === r)} onPress={() => setRelation.mutate({ other: buddy.userId, relation: buddy.relation === r ? null : r })} />)}
          </View>
        </View> : null}
      </BentoCard>
      {onRemove ? <View style={{ flexDirection: 'row' }}><BentoAction index={5 + dogCount} danger label={t('bd.removeFriend')} onPress={() => setConfirm(true)} /></View> : null}
        </>}
      />
      <ConfirmSheet visible={confirm} title={t('friend.removeConfirm')} body={t('friend.removeBody', { name: buddy.name })} confirmLabel={t('bd.removeFriend')} danger onConfirm={() => { setConfirm(false); onRemove?.(buddy); onClose(); }} onClose={() => setConfirm(false)} />
    </View></ExpandGroup>
  );
}
