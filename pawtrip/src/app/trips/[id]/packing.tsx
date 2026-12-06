import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { useFamily } from '@/api/family';
import { byCategory, useAddPacked, useAddTemplate, useFamilyPacking, useMakePackingList, useRemovePacked, useTogglePacked, useTripPacking } from '@/api/packing';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Field } from '@/components/ui/Field';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { BentoCard } from '@/features/circle/Bento';
import { AiTag } from '@/features/plan/AiTag';
import { SelectDot } from '@/features/plan/Multi';
import { TabBody, useTripCtx } from '@/features/trip/TripContext';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { useWeather } from '@/lib/weather';

/** A trip's packing list for my family: the family's template plus what the AI found missing, grouped by category; the whole family ticks things off together. */
export default function Packing() {
  const { t, lang } = useT();
  const th = useTheme();
  const toast = useToast();
  const { trip, days } = useTripCtx();
  const fam = useFamily();
  const home = fam.data?.home ?? null;
  const list = useTripPacking(trip.id, home?.id);
  const template = useFamilyPacking(home?.id);
  const make = useMakePackingList(trip.id, home?.id);
  const toggle = useTogglePacked(trip.id, home?.id);
  const addOne = useAddPacked(trip.id, home?.id);
  const removeOne = useRemovePacked();
  const toTemplate = useAddTemplate(home?.id);
  const weather = useWeather(trip, days);
  const wxDays = Object.values(weather.data ?? {});
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState('');
  const tried = useRef(false);
  const groups = byCategory(list.data ?? []);
  const inTemplate = new Set((template.data ?? []).map((i) => `${i.category}|${i.label}`.toLowerCase()));
  const failed = (e: unknown) => toast((e as { kind?: string }).kind === 'busy' ? t('plan.ai.err.busy') : t('common.saveFailed'));
  const fill = () => { if (!make.isPending && wxDays.length > 0) make.mutate({ lang, days: wxDays }, { onError: failed }); };
  // the first visit makes the list by itself
  useEffect(() => {
    if (!home || !list.isSuccess || list.data.length > 0 || tried.current || make.isPending || wxDays.length === 0) return;
    tried.current = true;
    make.mutate({ lang, days: wxDays }, { onError: failed });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [home?.id, list.isSuccess, list.data?.length, wxDays.length]);

  if (fam.isPending || (home && list.isPending)) return <TabBody max={720}><PageSkeleton cards={2} /></TabBody>;
  if (!home) return <TabBody max={720}><EmptyState icon="nav-family" title={t('family.emptyF')} /></TabBody>;
  const add = () => {
    const l = label.trim();
    if (!l) return;
    addOne.mutate({ category: (category.trim() || groups[0]?.category || t('packing.other')).slice(0, 40), label: l.slice(0, 80) }, { onSuccess: () => setLabel(''), onError: () => toast(t('common.saveFailed')) });
  };
  return (
    <TabBody max={720}>
      <View style={{ marginTop: 16, gap: 12 }}>
        {groups.map((g, gi) => {
          const done = g.items.filter((i) => i.checked).length;
          return (
            <BentoCard key={g.category} index={gi} title={`${g.category} · ${done}/${g.items.length}`}>
              {g.items.map((i) => (
                <View key={i.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40 }}>
                  <Pressable onPress={() => toggle.mutate({ id: i.id, checked: !i.checked })} accessibilityRole="checkbox" accessibilityState={{ checked: i.checked }} accessibilityLabel={i.label} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, opacity: i.checked ? 0.5 : 1 }}>
                    <SelectDot on={i.checked} />
                    {i.source === 'ai' ? <AiTag /> : null}
                    <Text weight={700} numberOfLines={2} style={{ flex: 1, textDecorationLine: i.checked ? 'line-through' : 'none' }}>{i.label}</Text>
                  </Pressable>
                  {i.source === 'ai' && !inTemplate.has(`${i.category}|${i.label}`.toLowerCase()) ? <Chip label={t('packing.toTemplate')} onPress={() => toTemplate.mutate({ category: i.category, label: i.label }, { onError: () => toast(t('common.saveFailed')) })} /> : null}
                  <Pressable onPress={() => removeOne.mutate(i.id)} accessibilityRole="button" accessibilityLabel={`${t('item.remove')} ${i.label}`} hitSlop={8} style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}>
                    <Text plain weight={800} size={13} color="muted">✕</Text>
                  </Pressable>
                </View>
              ))}
            </BentoCard>
          );
        })}
        <BentoCard index={groups.length} title={t('packing.item')}>
          {groups.length > 0 ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{groups.map((g) => <Chip key={g.category} label={g.category} on={category === g.category} onPress={() => setCategory(g.category)} />)}</View> : null}
          <Field value={category} onChangeText={setCategory} placeholder={t('packing.category')} maxLength={40} accessibilityLabel={t('packing.category')} />
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <View style={{ flex: 1 }}><Field value={label} onChangeText={setLabel} placeholder={t('packing.item')} maxLength={80} accessibilityLabel={t('packing.item')} onSubmitEditing={add} /></View>
            <Button label="+" disabled={!label.trim()} loading={addOne.isPending} onPress={add} />
          </View>
        </BentoCard>
        <Button label={t('packing.fill')} block variant="text" loading={make.isPending} disabled={wxDays.length === 0} onPress={fill} />
      </View>
      <View style={{ height: 8, backgroundColor: th.bg }} />
    </TabBody>
  );
}
