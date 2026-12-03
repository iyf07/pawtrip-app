import { useState } from 'react';
import { View } from 'react-native';

import { useClearPlan } from '@/api/items';
import { Button } from '@/components/ui/Button';
import { ConfirmSheet } from '@/components/ui/Sheet';
import { useToast } from '@/components/ui/Toast';
import { useTripCtx } from '@/features/trip/TripContext';
import { useT } from '@/i18n';

import { PlanAISheet } from './PlanAISheet';
import { isLive } from './model';

/** Trip-wide actions on the plan tab, for the leader: let AI draft the plan, or put the whole plan back into ideas. */
export function PlanActions() {
  const { t } = useT();
  const toast = useToast();
  const { trip, isLeader, items } = useTripCtx();
  const clear = useClearPlan(trip.id);
  const [ask, setAsk] = useState(false);
  const [ai, setAi] = useState(false);
  const planned = items.filter((i) => isLive(i) && i.confirmed).length;
  if (!isLeader) return null;

  return (
    <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8, paddingTop: 8 }}>
      <Button label={t('plan.ai.title')} icon="tab-plan" small onPress={() => setAi(true)} />
      {planned > 0 ? <Button label={t('plan.clearAll')} icon="tab-ideas" small variant="ghost" onPress={() => setAsk(true)} /> : null}
      <PlanAISheet visible={ai} onClose={() => setAi(false)} />
      <ConfirmSheet
        visible={ask}
        title={t('plan.clear.title')}
        body={t('plan.clear.body', { n: planned })}
        confirmLabel={t('plan.clear.yes')}
        danger
        busy={clear.isPending}
        onConfirm={() => clear.mutate(undefined, { onSuccess: () => { setAsk(false); toast(t('plan.clear.done')); }, onError: () => toast(t('common.saveFailed')) })}
        onClose={() => setAsk(false)}
      />
    </View>
  );
}
