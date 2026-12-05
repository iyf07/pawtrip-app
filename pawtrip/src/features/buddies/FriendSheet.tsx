import { useEffect, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';

import { type Buddy, type FriendDog } from '@/api/buddies';
import { ExpandGroup } from '@/components/ExpandCard';
import { DietBlock, DogInterestsBlock, InterestsBlock, ScaleBlock } from '@/components/TraitBlocks';
import { PersonTraits } from '@/components/PersonTraits';
import { DogTraits } from '@/components/DogTraits';
import { scaleStem } from '@/components/ScaleInput';
import { Avatar, DogAvatar } from '@/components/ui/Avatar';
import { ConfirmSheet } from '@/components/ui/Sheet';
import { Meta, Text } from '@/components/ui/Text';
import { TYPE } from '@/constants/type';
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

function DogRow({ dog, first }: { dog: FriendDog; first: boolean }) {
  const { t } = useT();
  const th = useTheme();
  const unit = useSettings().data?.weight_unit === 'kg' ? 'kg' : 'lb';
  const scales = dogScales(dog);
  const weight = weightIn(dog.weight_lb, unit);
  const [open, setOpen] = useState(false); // name, weight and tags first; a tap opens the preferences, another folds them
  const head = (text: string) => <Text weight={800} size={13} color="muted" style={{ marginTop: 12, marginBottom: 4 }}>{text}</Text>;
  return (
    <View style={{ paddingVertical: 10, borderTopWidth: first ? 0 : 1.5, borderStyle: 'dashed', borderColor: th.line }}>
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={dog.name} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <DogAvatar url={dog.photo_url} size={60} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text display weight={800} size={TYPE.body} numberOfLines={1}>{dog.name}</Text>
          {weight ? <Meta>{weight}</Meta> : null}
          <DogTraits dog={dog} />
        </View>
        <Text plain color="muted" size={18} weight={800}>{open ? '⌃' : '⌄'}</Text>
      </Pressable>
      <Fold open={open}>
        {head(t('dog.preferences', { name: dog.name }))}
        <ScaleBlock id={`${dog.id}-scales`} fields={DOG_SCALES} values={scales} describe={(f, v) => t(`scale.${scaleStem(f)}.${v}.description` as Key)} />
        {head(t('dog.interests', { name: dog.name }))}
        <DogInterestsBlock id={`${dog.id}-interests`} values={dog.interests} />
      </Fold>
    </View>
  );
}

export function FriendSheet({ buddy, onClose, onRemove, headerRef }: { buddy: Buddy | null; onClose: () => void; onRemove?: (b: Buddy) => void; headerRef?: (el: ComponentRef<typeof View> | null) => void }) {
  const { t } = useT();
  const th = useTheme();
  const [confirm, setConfirm] = useState(false);
  if (!buddy) return null;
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
      {dogCount > 0 ? (
        <BentoCard index={1} tone="butter" title={t('friend.namedDogs', { name: buddy.name })}>
          {buddy.dogs.map((dog, i) => <DogRow key={dog.id} dog={dog} first={i === 0} />)}
        </BentoCard>
      ) : null}
      <BentoCard index={1 + (dogCount > 0 ? 1 : 0)} tone="aqua" title={t('friend.travelStyle', { name: buddy.name })}>
        <ScaleBlock id="scales" fields={PERSON_SCALES} values={buddy.traits} describe={(f, v) => t(`scale.${f}.${v}.description` as Key)} />
      </BentoCard>
        </>}
        right={<>
      <BentoCard index={2 + (dogCount > 0 ? 1 : 0)} tone="aqua" title={t('friend.interestsOf', { name: buddy.name })}>
        <InterestsBlock id="interests" value={buddy.interests} empty={t('friend.emptyInterests')} />
      </BentoCard>
      <BentoCard index={3 + (dogCount > 0 ? 1 : 0)} tone="aqua" title={t('friend.dietOf', { name: buddy.name })}>
        <DietBlock id="diet" value={buddy.diet} empty={t('friend.emptyDiet')} />
      </BentoCard>
      {onRemove ? <View style={{ flexDirection: 'row' }}><BentoAction index={4 + (dogCount > 0 ? 1 : 0)} danger label={t('bd.removeFriend')} onPress={() => setConfirm(true)} /></View> : null}
        </>}
      />
      <ConfirmSheet visible={confirm} title={t('friend.removeConfirm')} body={t('friend.removeBody', { name: buddy.name })} confirmLabel={t('bd.removeFriend')} danger onConfirm={() => { setConfirm(false); onRemove?.(buddy); onClose(); }} onClose={() => setConfirm(false)} />
    </View></ExpandGroup>
  );
}
