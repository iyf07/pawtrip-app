import { useRef, useState } from 'react';
import type { CatKey } from '@/constants/theme';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { useAiIdeas, useSaveIdeas, type IdeaDraft, type IdeaError } from '@/api/ideas';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import { Meta, Text } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { useTripCtx } from '@/features/trip/TripContext';
import { useTheme } from '@/hooks/use-theme';
import { useT, type Key } from '@/i18n';
import { keepNear } from '@/lib/near';

import { Chip } from '@/components/ui/Chip';
import { AiTag } from './AiTag';
import { FitBadge } from './FitBadge';
import { SelectDot } from './Multi';
import { CatIcon } from './CatIcon';

/** Gemini searches a pool of new ideas (never ones the trip already has or was shown before); the member ticks the ones they like. */
export function AiIdeasSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { t, lang } = useT();
  const toast = useToast();
  const th = useTheme();
  const { trip } = useTripCtx();
  const search = useAiIdeas(trip.id);
  const save = useSaveIdeas(trip.id);
  const [request, setRequest] = useState('');
  const [list, setList] = useState<IdeaDraft[] | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
    const [failed, setFailed] = useState<IdeaError | null>(null);
  const [min, setMin] = useState(0); // the member filters by score; nothing is hidden for them
  const shown = (list ?? []).map((i, n) => (i.score >= min ? n : -1)).filter((n) => n >= 0); // what the filter shows; select-all works on these
  const allOn = shown.length > 0 && shown.every((n) => picked.includes(n));
  const [running, setRunning] = useState(false);
  const runId = useRef(0); // a stopped search is ignored when its answer arrives
  const busy = running || save.isPending;
  const stop = () => { runId.current += 1; setRunning(false); };

  const run = () => {
    setFailed(null);
    const id = ++runId.current;
    setRunning(true);
    if (!list || list.length === 0) { setList([]); setPicked([]); setMin(0); }
    search.mutate({
      request, lang, stopped: () => runId.current !== id,
      onBatch: async (items) => {
        const ok = trip.lat != null && trip.lon != null ? await keepNear(items, { lat: trip.lat, lon: trip.lon }) : items;
        if (runId.current !== id) return 0;
        setList((l) => [...(l ?? []), ...ok]); // each batch shows as soon as it is placed
        return ok.length;
      },
    }, {
      onSuccess: (n) => { if (runId.current !== id) return; setRunning(false); if (n === 0 && !(list && list.length)) { setFailed('generic'); setList(null); } },
      onError: (e) => { if (runId.current !== id) return; setRunning(false); if (!(list && list.length)) setList(null); setFailed((e as { kind?: IdeaError }).kind ?? 'generic'); },
    });
  };
  const flip = (n: number) => setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : [...p, n]));
  const add = () => {
    if (!list) return;
    save.mutate(picked.map((n) => list[n]), {
      onSuccess: (n) => { setList(null); setPicked([]); onClose(); toast(t('plan.ai.added', { n })); },
      onError: () => toast(t('common.saveFailed')),
    });
  };

  const footer = list ? (
    <View style={{ gap: 8, paddingHorizontal: 16, paddingBottom: 16 }}>
      <Button label={t('ideas.ai.add', { n: picked.length })} block disabled={picked.length === 0} loading={save.isPending} onPress={add} />
      {running ? <Button label={t('ideas.ai.stop')} variant="text" onPress={stop} /> : (
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
          <Button label={t('ideas.ai.more')} variant="text" disabled={save.isPending} onPress={run} />
          <Button label={t('ideas.ai.retype')} variant="text" disabled={save.isPending} onPress={() => { setList(null); setPicked([]); }} />
        </View>
      )}
    </View>
  ) : (
    <View style={{ paddingHorizontal: 16, paddingBottom: 16 }}>
      {running ? <Button label={t('ideas.ai.stop')} block variant="text" onPress={stop} /> : <Button label={t('ideas.ai.go')} block loading={save.isPending} onPress={run} />}
    </View>
  );

  return (
    <Sheet visible={visible} tall onClose={() => { if (!busy) onClose(); }} footer={footer}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Text weight={800} size={22}>{t('ideas.ai.title')}</Text>{running ? <ActivityIndicator color={th.gold} /> : null}</View>
      {running ? <Text weight={700} color="muted" style={{ marginTop: 6 }}>{t('ideas.ai.searching')}</Text> : null}
      {list ? (
        <View style={{ marginTop: 8 }}>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
            {[0, 6, 9].map((m) => <Chip key={m} label={t(m === 0 ? 'fit.all' : m === 6 ? 'fit.6' : 'fit.9')} on={min === m} onPress={() => setMin(m)} />)}
            <View style={{ flex: 1 }} />
            <Chip label={t(allOn ? 'multi.none' : 'multi.all')} on={allOn} onPress={() => setPicked(allOn ? picked.filter((n) => !shown.includes(n)) : [...new Set([...picked, ...shown])])} />
          </View>
          {list.map((i, n) => ({ i, n })).filter(({ i }) => i.score >= min).map(({ i, n }) => (
            <Pressable key={`${i.title}-${n}`} onPress={() => flip(n)} accessibilityRole="checkbox" accessibilityState={{ checked: picked.includes(n) }} accessibilityLabel={i.title} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingVertical: 10 }}>
              <SelectDot on={picked.includes(n)} />
              <CatIcon cat={i.cat as CatKey} size={20} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}><AiTag /><FitBadge score={i.score} /><Text weight={800} style={{ flexShrink: 1 }}>{i.title}</Text></View>
                {i.time_note ? <Meta weight={700}>{i.time_note}</Meta> : null}
                <Meta numberOfLines={1}>{i.where}</Meta>
                {i.score_note ? <Meta>{i.score_note}</Meta> : i.why ? <Meta>{i.why}</Meta> : null}
              </View>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={{ marginTop: 12 }}>
          <Field value={request} onChangeText={setRequest} placeholder={t('plan.ai.placeholder')} multiline maxLength={600} accessibilityLabel={t('ideas.ai.title')} style={{ minHeight: 120, textAlignVertical: 'top' }} error={failed ? t(`plan.ai.err.${failed}` as Key) : null} />
        </View>
      )}
      {list && failed ? <Text color="muted" style={{ marginTop: 12 }}>{t(`plan.ai.err.${failed}` as Key)}</Text> : null}
    </Sheet>
  );
}
