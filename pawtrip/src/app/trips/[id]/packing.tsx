import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, View } from 'react-native';

import { useFamily } from '@/api/family';
import { byCategory, useAddTemplate, useFamilyPacking, useMakePackingList, useParsePacking, useRemovePacked, useRenamePacked, useTogglePacked, useTripPacking } from '@/api/packing';
import { Button } from '@/components/ui/Button';
import { Chip, Segmented } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Field } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { BentoCard } from '@/features/circle/Bento';
import { FamilyTag } from '@/features/packing/FamilyTag';
import { PackLabel, PackRow } from '@/features/packing/PackRow';
import { PackIcon } from '@/features/packing/PackIcon';
import { setPackingAdd, usePackingAdd } from '@/features/packing/packingUi';
import { useIdeaEdit } from '@/features/plan/ideaEdit';
import { AiTag } from '@/features/plan/AiTag';
import { TabBody, useTripCtx } from '@/features/trip/TripContext';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';
import { useTransformTarget } from '@/lib/container-transform';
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
  const addOne = useParsePacking(home?.id, trip.id);
  const removeOne = useRemovePacked();
  const toTemplate = useAddTemplate(home?.id);
  const weather = useWeather(trip, days);
  const wxDays = Object.values(weather.data ?? {});
  const rename = useRenamePacked();
  const edit = useIdeaEdit();
  const adding = usePackingAdd();
  const [label, setLabel] = useState('');
  const [scope, setScope] = useState<'once' | 'tpl'>('once');
  const [cardEl, setCardEl] = useState<ComponentRef<typeof View> | null>(null);
  useTransformTarget(cardEl, 'packing'); // the aqua shape settles onto the list card
  useEffect(() => () => setPackingAdd(false), []);
  const tried = useRef(false);
  // every tap re-sorts: open items first, then ticked, then the ones that do not apply (greyed, at the bottom)
  const rank = (i: { checked: boolean; skipped: boolean }) => (i.skipped ? 2 : i.checked ? 1 : 0);
  // the sort follows the change after a beat, so the line first greys and strikes, then glides to its new place
  const [ranks, setRanks] = useState<Record<string, number>>({});
  useEffect(() => {
    const now = Object.fromEntries((list.data ?? []).map((i) => [i.id, rank(i)]));
    const same = Object.keys(now).every((k) => ranks[k] === now[k]) && Object.keys(ranks).length === Object.keys(now).length;
    if (same) return;
    const fresh = Object.keys(now).some((k) => ranks[k] === undefined);
    const id = setTimeout(() => setRanks(now), fresh ? 0 : 700);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list.data]);
  const groups = byCategory(list.data ?? []).map((g) => ({ ...g, items: [...g.items].sort((a, b) => (ranks[a.id] ?? rank(a)) - (ranks[b.id] ?? rank(b))) }));
  const order = new Map(groups.flatMap((g) => g.items).map((i, n) => [i.id, n] as const)); // entrance order, top to bottom
  const live = (list.data ?? []).filter((i) => !i.skipped);
  const totalAll = live.length;
  const doneAll = live.filter((i) => i.checked).length;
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
    if (l) addOne.mutate({ lang, text: l, toTemplate: scope === 'tpl' }, { onSuccess: () => { setLabel(''); setPackingAdd(false); }, onError: failed }); // the AI picks the category
  };
  return (
    <TabBody max={720}>
      <View ref={setCardEl} collapsable={false} style={{ marginTop: 16 }}>
        <BentoCard tone="aqua" style={{ gap: 14 }}>
          {totalAll > 0 ? <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: totalAll, now: doneAll }} style={{ height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.7)', overflow: 'hidden' }}><View style={{ width: `${Math.round((doneAll / totalAll) * 100)}%`, height: 8, borderRadius: 4, backgroundColor: th.gold }} /></View> : null}
          {groups.map((g) => {
            const done = g.items.filter((i) => i.checked).length;
            const total = g.items.filter((i) => !i.skipped).length;
            return (
              <View key={g.category} style={{ gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 }}>
                  <PackIcon category={g.category} size={26} />
                  <Text weight={800} size={16} numberOfLines={1} style={{ flex: 1, color: th.onTint }}>{g.category}</Text>
                  <Text weight={800} size={14} style={{ color: th.onTint }}>{done}/{total}</Text>
                </View>
                {g.items.map((i) => (
                  <PackRow key={i.id} index={order.get(i.id) ?? 0} enabled={!edit} dim={i.checked ? 0.5 : 1} onRight={() => toggle.mutate({ id: i.id, checked: !i.checked })} onLeft={() => toggle.mutate({ id: i.id, skipped: !i.skipped })}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40 }}>
                    {edit ? (
                      <>
                        {i.source === 'template' ? <FamilyTag name={home.name} /> : null}
                        <View style={{ flex: 1 }}>
                          <Field defaultValue={i.label} maxLength={80} accessibilityLabel={i.label} onEndEditing={(e) => { const v = e.nativeEvent.text.trim(); if (v && v !== i.label) rename.mutate({ id: i.id, label: v }, { onError: () => toast(t('common.saveFailed')) }); }} />
                        </View>
                        <Pressable onPress={() => removeOne.mutate(i.id)} accessibilityRole="button" accessibilityLabel={`${t('item.remove')} ${i.label}`} hitSlop={8} style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}>
                          <Text plain weight={800} size={13} color="muted">✕</Text>
                        </Pressable>
                      </>
                    ) : (
                      <>
                        <Pressable onPress={() => toggle.mutate({ id: i.id, checked: !i.checked })} accessibilityRole="checkbox" accessibilityState={{ checked: i.checked }} accessibilityLabel={i.label} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                          {i.source === 'ai' ? <AiTag /> : i.source === 'template' ? <FamilyTag name={home.name} /> : null}
                          <PackLabel label={i.label} struck={i.checked} skipped={i.skipped} />
                        </Pressable>
                        {i.source === 'ai' && !inTemplate.has(`${i.category}|${i.label}`.toLowerCase()) ? <Chip label={t('packing.toTemplate')} onPress={() => toTemplate.mutate({ category: i.category, label: i.label }, { onError: () => toast(t('common.saveFailed')) })} /> : null}
                      </>
                    )}
                  </View>
                  </PackRow>
                ))}
              </View>
            );
          })}
        </BentoCard>
      </View>
      <Button label={t('packing.fill')} block variant="text" loading={make.isPending} disabled={wxDays.length === 0} onPress={fill} style={{ marginTop: 12 }} />
      <Sheet visible={adding} onClose={() => setPackingAdd(false)} footer={<View style={{ paddingHorizontal: 16, paddingBottom: 16 }}><Button label={t('packing.add')} block disabled={!label.trim()} loading={addOne.isPending} onPress={add} /></View>}>
        <View style={{ gap: 14, marginTop: 4 }}>
          <Field value={label} onChangeText={setLabel} placeholder={t('packing.item')} maxLength={80} autoFocus accessibilityLabel={t('packing.item')} onSubmitEditing={add} />
          <Segmented value={scope} onChange={setScope} options={[{ value: 'once', label: t('packing.once') }, { value: 'tpl', label: t('packing.toTpl') }]} />
        </View>
      </Sheet>
      <View style={{ height: 8, backgroundColor: th.bg }} />
    </TabBody>
  );
}
