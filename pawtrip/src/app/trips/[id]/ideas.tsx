import { useEffect, useMemo, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';

import { Chip } from '@/components/ui/Chip';
import type { CatKey } from '@/constants/theme';

import { useSetDeleted } from '@/api/items';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { Card } from '@/components/ui/Card';
import { Sheet } from '@/components/ui/Sheet';
import { BentoAction, BentoCard, RoundButton } from '@/features/circle/Bento';
import { useTripTone } from '@/features/trip/tone';
import { useTransformTarget } from '@/lib/container-transform';
import { Meta, Text } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { useTimeFmt } from '@/hooks/use-prefs';
import { useCatColors, useTheme } from '@/hooks/use-theme';
import { FacePile } from '@/features/plan/FacePile';
import { hasTime, isIdea, isLive, type ItemView } from '@/features/plan/model';
import { TabBody, useTripCtx } from '@/features/trip/TripContext';
import { TYPE } from '@/constants/type';
import { useT, type Key } from '@/i18n';
import { weekdayShort } from '@/lib/dates';
import { relTime } from '@/lib/format';
import { useScoreItems } from '@/api/ideas';
import { AiIdeasSheet } from '@/features/plan/AiIdeasSheet';
import { setIdeaEdit, useIdeaEdit } from '@/features/plan/ideaEdit';
import { SelectDot, useMulti } from '@/features/plan/Multi';
import { FitBadge } from '@/features/plan/FitBadge';
import { AiTag } from '@/features/plan/AiTag';
import { CatIcon } from '@/features/plan/CatIcon';

/** Ideas the group is still deciding on. The leader puts them in the plan from the item detail. */
export default function Ideas() {
  const { t } = useT();
  const th = useTheme();
  const toast = useToast();
  const { trip, items, itemsLoading, itemsError, refetchItems, addItem } = useTripCtx();
  const setDeleted = useSetDeleted(trip.id);
  const [deletedOpen, setDeletedOpen] = useState(false);
  const tone = useTripTone(trip.status);
  const [cardEl, setCardEl] = useState<ComponentRef<typeof View> | null>(null);
  useTransformTarget(cardEl, 'ideas'); // the trip-coloured shape settles onto the ideas card

  const multi = useMulti();
  const edit = useIdeaEdit();
  useEffect(() => { if (!edit) multi.stop(); }, [edit]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => setIdeaEdit(false), []);
  const [aiOpen, setAiOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { lang } = useT();
  const score = useScoreItems(trip.id);
  // the menu stays open with a spinner on the action while the audit runs, then closes with the result
  const checkFit = () => { if (!score.isPending) score.mutate(lang, { onSuccess: (n) => { setMenuOpen(false); toast(t('fit.checked', { n })); }, onError: () => { setMenuOpen(false); toast(t('common.saveFailed')); } }); };
  const all = items.filter((i) => isLive(i) && isIdea(i));
  // filter by category and by score, and optionally sort by score (best first)
  const [cat, setCat] = useState<CatKey | null>(null);
  const [min, setMin] = useState(0);
  const [sort, setSort] = useState<'new' | 'score' | 'name'>('new');
  const cats = useMemo(() => [...new Set(all.map((i) => i.cat))], [all]);
  const ideas = all.filter((i) => (!cat || i.cat === cat) && (min === 0 || (i.fitScore ?? 0) >= min)).sort((a, b) => (sort === 'score' ? (b.fitScore ?? -1) - (a.fitScore ?? -1) : sort === 'name' ? a.title.localeCompare(b.title, lang === 'zh' ? 'zh' : 'en') : 0));
  const scored = all.some((i) => i.fitScore != null);
  const deleted = items.filter((i) => !isLive(i)).sort((a, b) => (b.deletedAt ?? 0) - (a.deletedAt ?? 0));

  async function restore(i: ItemView) {
    try {
      await setDeleted.mutateAsync({ id: i.id, deleted: false });
      toast(t('toast.restored', { name: i.title }));
    } catch {
      toast(t('common.saveFailed'));
    }
  }

  return (
    <TabBody max={1100}>
      {!itemsLoading && !itemsError && ideas.length > 0 ? (
        <View ref={setCardEl} collapsable={false} style={{ marginTop: 16 }}>
          {all.length > 3 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12, alignItems: 'center' }}>
              <Chip label={t('fit.all')} on={!cat && min === 0 && sort === 'new'} onPress={() => { setCat(null); setMin(0); setSort('new'); }} />
              {cats.length > 1 ? cats.map((c) => <Chip key={c} icon={<CatIcon cat={c} size={18} />} label="" on={cat === c} onPress={() => setCat(cat === c ? null : c)} />) : null}
              {scored ? [6, 9].map((m) => <Chip key={m} label={t(m === 6 ? 'fit.6' : 'fit.9')} on={min === m} onPress={() => setMin(min === m ? 0 : m)} />) : null}
              {scored ? <Chip icon={<Icon name="tab-members" size={18} />} label={t('ideas.sortFit')} on={sort === 'score'} onPress={() => setSort(sort === 'score' ? 'new' : 'score')} /> : null}
              <Chip label={t('ideas.sortName')} on={sort === 'name'} onPress={() => setSort(sort === 'name' ? 'new' : 'name')} />
            </ScrollView>
          ) : null}
          <BentoCard tone={tone.tone}>
            {ideas.length === 0 ? <View style={{ alignItems: 'center', paddingVertical: 20, gap: 10 }}><Icon name="mascot-ideas" size={72} /><Button label={t('fit.all')} small variant="text" onPress={() => { setCat(null); setMin(0); setSort('new'); }} /></View> : null}
            {ideas.map((i, n) => <IdeaRow key={i.id} item={i} first={n === 0} selecting={edit} selected={multi.sel.includes(i.id)} onToggle={() => multi.flip(i.id)} />)}
          </BentoCard>
          {edit && multi.sel.length > 0 ? <View style={{ flexDirection: 'row', marginTop: 12 }}><BentoAction danger label={`${t('item.removeIdea')} (${multi.sel.length})`} onPress={multi.remove} /></View> : null}
        </View>
      ) : null}
      {itemsLoading ? (
        <PageSkeleton cards={2} />
      ) : itemsError ? (
        <Card style={{ alignItems: 'center', marginTop: 16 }}>
          <Icon name="mascot-offline" size={96} />
          <Text weight={800}>{t('common.loadFailed')}</Text>
          <Button label={t('common.retry')} small onPress={refetchItems} style={{ marginTop: 8 }} />
        </Card>
      ) : ideas.length === 0 ? (
        <View style={{ alignItems: 'center', paddingTop: 32 }}>
          <Icon name="mascot-ideas" size={140} />
          <Text weight={800} size={20} style={{ marginTop: 18 }}>
            {t('ideas.empty.title')}
          </Text>
          <View style={{ marginTop: 18 }}><RoundButton tone={tone.tone} label={t('add.newIdea')} onPress={() => addItem({ origin: 'idea' })} /></View>
        </View>
      ) : (
        null
      )}

      {!itemsLoading && !itemsError ? <View style={{ flexDirection: 'row', marginTop: 16 }}><BentoAction icon={<Icon name="tab-plan" size={40} />} label={t('ai.assistant')} onPress={() => setMenuOpen(true)} /></View> : null}
      <Sheet visible={menuOpen} onClose={() => setMenuOpen(false)}>
        <Text weight={800} size={22} style={{ marginBottom: 12 }}>{t('ai.assistant')}</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <BentoAction icon={<Icon name="tab-plan" size={36} />} label={t('ideas.ai.title')} onPress={() => { setMenuOpen(false); setAiOpen(true); }} />
          <BentoAction icon={score.isPending ? <ActivityIndicator color={th.onTint} /> : <Icon name="tab-members" size={36} />} label={score.isPending ? t('fit.checking') : t('fit.check')} onPress={checkFit} />
        </View>
      </Sheet>
      <AiIdeasSheet visible={aiOpen} onClose={() => setAiOpen(false)} />

      {deleted.length > 0 ? (
        <View style={{ marginTop: 24 }}>
          <Pressable onPress={() => setDeletedOpen((v) => !v)} accessibilityRole="button" accessibilityState={{ expanded: deletedOpen }} style={{ flexDirection: 'row', justifyContent: 'space-between', minHeight: 44, alignItems: 'center' }}>
            <Text weight={800} color="muted">
              {t('ideas.deleted', { n: deleted.length })}
            </Text>
            <Text weight={800} color="muted">
              {deletedOpen ? '⌃' : '⌄'}
            </Text>
          </Pressable>
          {deletedOpen
            ? deleted.map((i) => (
                <View key={i.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderBottomWidth: 1.5, borderStyle: 'dashed', borderColor: th.line }}>
                  <View style={{ flex: 1 }}>
                    <Text weight={800}>{i.title}</Text>
                    <Meta>
                      {t('ideas.removedAgo', { ago: relTime(i.deletedAt ?? 0, t) })}
                    </Meta>
                  </View>
                  <Button label={t('ideas.restore')} variant="text" small onPress={() => restore(i)} />
                </View>
              ))
            : null}
        </View>
      ) : null}
    </TabBody>
  );
}

/** One idea: a row in the shared list (dashed rule between rows), like the friends list. */
function IdeaRow({ item, first, selecting, selected, onToggle }: { item: ItemView; first: boolean; selecting: boolean; selected: boolean; onToggle: () => void }) {
  const { t, locale } = useT();
  const th = useTheme();
  const { fmtMin } = useTimeFmt();
  const c = useCatColors(item.cat);
  const { days, openItem } = useTripCtx();
  const when = !hasTime(item)
    ? t('item.noTime')
    : item.type === 'stay'
      ? `${weekdayShort(days[item.stayFrom!], locale)} →`
      : `${weekdayShort(days[item.day!], locale)} ${fmtMin(item.start!)}`;
  return (
    <Pressable onPress={selecting ? onToggle : () => openItem(item.id)} accessibilityRole="button" accessibilityLabel={item.title} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: first ? 0 : 1.5, borderStyle: 'dashed', borderColor: th.line }}>
      {selecting ? <SelectDot on={selected} /> : null}
      <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: c.tint, alignItems: 'center', justifyContent: 'center' }}>
        <CatIcon cat={item.cat} size={30} />
      </View>
      <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {item.ai ? <AiTag /> : null}
          <FitBadge score={item.fitScore} />
          <Text weight={800} size={TYPE.body} numberOfLines={2} style={{ flexShrink: 1 }}>{item.title}</Text>
        </View>
        <Meta numberOfLines={1}>{t(`cat.${item.cat}` as Key)} · {when}</Meta>
        <FacePile item={item} size={22} />
      </View>
      <Text plain color="muted" size={22} weight={800}>›</Text>
    </Pressable>
  );
}
