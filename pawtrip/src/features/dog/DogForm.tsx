import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { View } from 'react-native';

import { useAuth } from '@/auth/AuthProvider';
import { DOG_SCALES, useDeleteDog, useSaveDog, type DogScale } from '@/api/dogs';
import type { Dog } from '@/api/types';
import { DogInterests } from '@/components/DogInterests';
import { normalizeDogInterests } from '@/constants/dog-interests';
import { DogTraits } from '@/components/DogTraits';
import { DogInterestsBlock, ScaleBlock } from '@/components/TraitBlocks';
import { ExpandGroup } from '@/components/ExpandCard';
import { AvatarEditor } from '@/components/AvatarEditor';
import { ScaleInput, scaleStem } from '@/components/ScaleInput';
import { Button } from '@/components/ui/Button';
import { DogAvatar } from '@/components/ui/Avatar';
import { Segmented } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { Field } from '@/components/ui/Field';
import { ConfirmSheet, Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { useTheme } from '@/hooks/use-theme';
import { useT, type Key } from '@/i18n';
import { deletePhotoByUrl } from '@/lib/photos';
import { dogScales } from '@/constants/options';
import { PressScale } from '@/components/ui/PressScale';
import { BENTO_GAP, BentoCard, BentoColumns, Hero } from '@/features/circle/Bento';
import { dogColor } from '@/features/circle/dogColor';
import { dogWeightLabel } from '@/lib/dog-weight';
import { clearContainerOrigin, isTransforming, setContainerTransformTarget } from '@/lib/container-transform';

const LB_PER_KG = 2.20462;
const round1 = (x: number) => Math.round(x * 10) / 10;

/**
 * A dog's page: read-only bento cards. Everything is edited in one sheet ("编辑狗狗"), like the family page; the caller
 * chooses the frame (a page or a popup).
 */
export function DogForm({ dog, onClose, children }: { dog: Dog; onClose: () => void; children: (parts: { body: ReactNode; footer: ReactNode }) => ReactNode }) {
  const { t } = useT();
  const th = useTheme();
  const [editing, setEditing] = useState(false);
  const heroRef = useRef<ComponentRef<typeof View>>(null);
  // arriving through a container transform: tell it where the photo card sits so the shape settles onto it
  useEffect(() => {
    if (!isTransforming()) { clearContainerOrigin('dog'); return; } // reached another way: going back must not shrink onto the circle
    let tries = 0;
    const id = setInterval(() => {
      tries += 1;
      if (heroRef.current) heroRef.current.measureInWindow((x, y, w, h) => { if (w > 0) { setContainerTransformTarget({ x, y, width: w, height: h }); clearInterval(id); } });
      if (tries > 8) clearInterval(id);
    }, 60);
    return () => clearInterval(id);
  }, []);
  const scales = dogScales(dog);
  const weight = dogWeightLabel(dog);

  const body = (
    <View style={{ gap: BENTO_GAP, marginTop: 8 }}>
      <View ref={heroRef} collapsable={false}><Hero index={0} minHeight={260} color={dogColor(dog.id, th)} photoUrl={dog.photo_url} avatar={<DogAvatar url={null} size={92} />} title={dog.name} subtitle={weight ?? undefined}
        right={<PressScale onPress={() => setEditing(true)} accessibilityRole="button" accessibilityLabel={t('dog.edit')} hitSlop={6} style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' }}><Icon name="ui-pencil" size={22} /></PressScale>}>
        <DogTraits dog={scales} ink={dog.photo_url ? '#FFFFFF' : undefined} />
      </Hero></View>
      <ExpandGroup><BentoColumns
        left={
          <BentoCard index={1} tone="aqua" title={t('dog.preferences', { name: dog.name })}>
            <ScaleBlock id="scales" fields={DOG_SCALES} values={scales} describe={(f, v) => t(`scale.${scaleStem(f)}.${v}.description` as Key)} />
          </BentoCard>
        }
        right={
          <BentoCard index={2} tone="aqua" title={t('dog.interests', { name: dog.name })}>
            <DogInterestsBlock id="interests" values={dog.interests} />
          </BentoCard>
        }
      /></ExpandGroup>
      <Sheet visible={editing} tall onClose={() => setEditing(false)}>
        <EditForm dog={dog} onClose={() => setEditing(false)} onRemoved={onClose} />
      </Sheet>
    </View>
  );
  return <>{children({ body, footer: null })}</>;
}

// mounted fresh each time the sheet opens, so the drafts always start from the saved dog
function EditForm({ dog, onClose, onRemoved }: { dog: Dog; onClose: () => void; onRemoved: () => void }) {
  const { t } = useT();
  const toast = useToast();
  const save = useSaveDog();
  const del = useDeleteDog();
  const { userId } = useAuth();
  const [photo, setPhoto] = useState<string | null>(dog.photo_url ?? null);
  const [name, setName] = useState(dog.name ?? '');
  const [unit, setUnit] = useState<'lb' | 'kg'>((dog.weight_unit as 'lb' | 'kg') ?? 'lb');
  const [weight, setWeight] = useState(dog.weight_lb != null ? String(dog.weight_unit === 'kg' ? round1(Number(dog.weight_lb) / LB_PER_KG) : Number(dog.weight_lb)) : '');
  const [scales, setScales] = useState<Record<DogScale, number | null>>(() => dogScales(dog));
  const [interests, setInterests] = useState<string[]>(() => normalizeDogInterests(dog.interests));
  const [errs, setErrs] = useState<{ name?: string; weight?: string }>({});
  const [askDelete, setAskDelete] = useState(false);

  async function submit() {
    const w = Number(weight);
    const e: typeof errs = {};
    if (!name.trim()) e.name = t('dog.errName');
    if (!weight.trim() || !Number.isFinite(w) || w <= 0) e.weight = t('dog.errWeight');
    setErrs(e);
    if (e.name || e.weight) return;
    try {
      await save.mutateAsync({ id: dog.id, name: name.trim(), photo_url: photo, weight_unit: unit, weight_lb: round1(unit === 'kg' ? w * LB_PER_KG : w), ...scales, interests });
      if (dog.photo_url && dog.photo_url !== photo) await deletePhotoByUrl(dog.photo_url);
      toast(t('toast.saved'));
      onClose();
    } catch {
      toast(t('common.saveFailed'));
    }
  }
  async function remove() {
    try {
      await del.mutateAsync(dog.id);
      setAskDelete(false);
      onClose();
      onRemoved();
    } catch {
      toast(t('common.saveFailed'));
    }
  }
  const label = (text: string) => <Text weight={800} size={12} color="muted" style={{ letterSpacing: 1.4, textTransform: 'uppercase', marginTop: 20, marginBottom: 6 }}>{text}</Text>;

  return (
    <View>
      <Text weight={800} size={22} style={{ textAlign: 'center' }}>{t('dog.edit')}</Text>
      <View style={{ alignItems: 'center', marginTop: 14 }}><AvatarEditor kind="dog" name={name} url={photo} size={96} onChange={setPhoto} /></View>
      <Field label={t('dog.name')} value={name} onChangeText={setName} placeholder={t('dog.namePh')} error={errs.name} maxLength={40} />
      <Field label={t('dog.weight')} value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="0" error={errs.weight} />
      <View style={{ marginTop: 8 }}><Segmented value={unit} onChange={setUnit} options={[{ value: 'lb', label: 'lb' }, { value: 'kg', label: 'kg' }]} /></View>
      {label(t('dog.preferences', { name: dog.name }))}
      {DOG_SCALES.map((f) => (
        <ScaleInput key={f} iconSize={28} field={f} value={scales[f]} description={t(`scale.${scaleStem(f)}.${scales[f]}.description` as Key)} onChange={(v) => setScales((cur) => ({ ...cur, [f]: v }))} />
      ))}
      {label(t('dog.interests', { name: dog.name }))}
      <DogInterests values={interests} onChange={setInterests} />
      <Button label={t('nav.save')} block loading={save.isPending} onPress={submit} style={{ marginTop: 22 }} />
      {!dog.owner_id || dog.owner_id === userId ? <Button label={t('dog.remove')} variant="danger" block onPress={() => setAskDelete(true)} style={{ marginTop: 8 }} /> : null}
      <ConfirmSheet visible={askDelete} title={t('dog.removeTitle')} body={t('dog.removeBody', { name: dog.name })} confirmLabel={t('dog.remove')} danger busy={del.isPending} onConfirm={remove} onClose={() => setAskDelete(false)} />
    </View>
  );
}
