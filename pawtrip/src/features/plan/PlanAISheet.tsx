import { useState } from 'react';
import type { CatKey } from '@/constants/theme';
import { Pressable, View } from 'react-native';

import { useApplyDraft } from '@/api/items';
import { usePlanDraft, type PlanDraft, type PlanError } from '@/api/plan';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { Meta, Text } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { useTripCtx } from '@/features/trip/TripContext';
import { useTimeFmt } from '@/hooks/use-prefs';
import { useT, type Key } from '@/i18n';
import { parseIso, weekdayShort } from '@/lib/dates';
import { keepNear } from '@/lib/near';

import { CatIcon } from './CatIcon';
import { FitBadge } from './FitBadge';
import { SelectDot } from './Multi';
import { DayChips, TimeField } from './TimeFields';

/** The leader describes what they want (optional); Gemini drafts the whole trip from everyone's preferences, the dogs' traits,
 *  the weather and what is already planned. The leader reviews the draft and adds it to the plan in one go. */
export function PlanAISheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t, lang, locale } = useT();
  const toast = useToast();
  const { fmtRange } = useTimeFmt();
  const { trip, setDay, days } = useTripCtx();
  const generate = usePlanDraft(trip.id);
  const apply = useApplyDraft(trip.id);
  const [request, setRequest] = useState('');
  const [from, setFrom] = useState(9 * 60); // daily window the plan must stay inside
  const [to, setTo] = useState(21 * 60);
  const [fromDay, setFromDay] = useState(0); // planning runs from (this day, start time) to (that day, end time)
  const [toDay, setToDay] = useState(Math.max(0, days.length - 1));
  const [draft, setDraft] = useState<PlanDraft | null>(null);
  const [off, setOff] = useState<string[]>([]); // entries the leader unticked (low fits start unticked)
  const keyOf = (i: { day: number; start_min: number }) => `${i.day}-${i.start_min}`;
  const [failed, setFailed] = useState<PlanError | null>(null);

  const [checking, setChecking] = useState(false);
  const close = () => { if (!generate.isPending && !apply.isPending && !checking) onClose(); };
  // every entry must be a real, findable address within 50 miles of the trip's place (the model sometimes drifts to another city)
  const verify = async (d: PlanDraft): Promise<PlanDraft> => (trip.lat == null || trip.lon == null ? d : { ...d, items: await keepNear(d.items, { lat: trip.lat, lon: trip.lon }) });
  const run = () => {
    setFailed(null);
    generate.mutate({ request, lang, from, to, fromDay, toDay }, {
      onSuccess: async (d) => {
        setChecking(true);
        try {
          const ok = await verify(d);
          if (ok.items.length === 0) setFailed('generic'); else { setDraft(ok); setOff(ok.items.filter((i) => i.score <= 2).map(keyOf)); }
        } finally { setChecking(false); }
      },
      onError: (e) => setFailed((e as { kind?: PlanError }).kind ?? 'generic'),
    });
  };
  const add = () => {
    if (!draft) return;
    const chosen = { ...draft, items: draft.items.filter((i) => !off.includes(keyOf(i))) };
    if (chosen.items.length === 0) return;
    apply.mutate(chosen, {
      onSuccess: (n) => { setDay(Math.min(...draft.items.map((i) => i.day))); setDraft(null); setRequest(''); onClose(); toast(t('plan.ai.added', { n })); },
      onError: () => toast(t('common.saveFailed')),
    });
  };

  const byDay = draft ? draft.days.map((iso, day) => ({ iso, day, list: draft.items.filter((i) => i.day === day) })).filter((d) => d.list.length > 0) : [];
  const footer = draft ? (
    <View style={{ gap: 8, paddingHorizontal: 16, paddingBottom: 16 }}>
      <Button label={t('plan.ai.add', { n: draft.items.length - off.length })} block loading={apply.isPending} onPress={add} />
      <Button label={t('plan.ai.again')} variant="text" disabled={apply.isPending} loading={generate.isPending || checking} onPress={run} />
    </View>
  ) : (
    <View style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
      <Button label={t('plan.ai.go')} block loading={generate.isPending || checking} onPress={run} />
    </View>
  );

  return (
    <Sheet visible={visible} tall onClose={close} footer={footer}>
      <Text weight={800} size={22}>{t('plan.ai.title')}</Text>
      {draft ? (
        <View style={{ marginTop: 8 }}>
          {byDay.map((d) => (
            <View key={d.iso} style={{ marginTop: 14 }}>
              <Text weight={800} size={13} color="muted">{`${weekdayShort(d.iso, locale)} ${parseIso(d.iso).getMonth() + 1}/${parseIso(d.iso).getDate()}`}</Text>
              {d.list.map((i) => (
                <Pressable key={keyOf(i)} onPress={() => setOff((o) => (o.includes(keyOf(i)) ? o.filter((x) => x !== keyOf(i)) : [...o, keyOf(i)]))} accessibilityRole="checkbox" accessibilityState={{ checked: !off.includes(keyOf(i)) }} accessibilityLabel={i.title} style={{ flexDirection: 'row', gap: 10, marginTop: 8, opacity: off.includes(keyOf(i)) ? 0.5 : 1 }}>
                  <SelectDot on={!off.includes(keyOf(i))} />
                  <CatIcon cat={i.cat as CatKey} size={22} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><FitBadge score={i.score} /><Text weight={800} style={{ flexShrink: 1 }}>{i.title}</Text></View>
                    <Meta weight={700}>{fmtRange(i.start_min, i.end_min)}{i.where ? ` · ${i.where}` : ''}</Meta>
                    {i.score_note ? <Meta>{i.score_note}</Meta> : i.why ? <Meta>{i.why}</Meta> : null}
                  </View>
                </Pressable>
              ))}
            </View>
          ))}
        </View>
      ) : (
        <View style={{ gap: 14 }}>
          <View style={{ gap: 8 }}>
            <DayChips days={days} value={fromDay} onChange={(i) => { setFromDay(i); if (toDay < i) setToDay(i); }} />
            <TimeField label={t('add.start')} value={from} onChange={setFrom} />
          </View>
          <View style={{ gap: 8 }}>
            <DayChips days={days} value={toDay} onChange={(i) => { setToDay(i); if (fromDay > i) setFromDay(i); }} />
            <TimeField label={t('add.end')} value={to} onChange={setTo} />
          </View>
        <Field
          value={request}
          onChangeText={setRequest}
          placeholder={t('plan.ai.placeholder')}
          multiline
          maxLength={600}
          accessibilityLabel={t('plan.ai.title')}
          style={{ minHeight: 120, textAlignVertical: 'top' }}
          error={failed ? t(`plan.ai.err.${failed}` as Key) : null}
        />
        </View>
      )}
      {draft && failed ? <Text color="muted" style={{ marginTop: 12 }}>{t(`plan.ai.err.${failed}` as Key)}</Text> : null}
    </Sheet>
  );
}
