import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { useClearPlan } from '@/api/items';
import { Button } from '@/components/ui/Button';
import { ConfirmSheet, Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/hooks/use-theme';
import { useToast } from '@/components/ui/Toast';
import { useTripCtx } from '@/features/trip/TripContext';
import { useT } from '@/i18n';

import { PlanAISheet } from './PlanAISheet';
import { isLive } from './model';

/** Trip-wide actions on the plan tab, for the leader: let AI draft the plan, or put the whole plan back into ideas. */
export function PlanActions({ menu }: { menu?: boolean }) {
  const { t } = useT();
  const toast = useToast();
  const { trip, isLeader, items } = useTripCtx();
  const clear = useClearPlan(trip.id);
  const [ask, setAsk] = useState(false);
  const [ai, setAi] = useState(false);
  const [open, setOpen] = useState(false);
  const th = useTheme();
  const planned = items.filter((i) => isLive(i) && i.confirmed).length;
  if (!isLeader) return null;

  return (
    <View style={menu ? { alignItems: 'flex-end' } : { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, paddingTop: 8 }}>
      {menu ? (
        <>
          <Pressable accessibilityRole="button" accessibilityLabel={t('plan.more')} onPress={() => setOpen(true)} hitSlop={6}
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: th.peach, alignItems: 'center', justifyContent: 'center' }}>
            <Text plain size={22} weight={800} style={{ color: th.onTint, lineHeight: 24 }}>⋯</Text>
          </Pressable>
          <Sheet visible={open} onClose={() => setOpen(false)}>
            <View style={{ gap: 10, paddingBottom: 12 }}>
              <Button label={t('plan.ai.title')} icon="tab-plan" block onPress={() => { setOpen(false); setAi(true); }} />
              {planned > 0 ? <Button label={t('plan.clearAll')} icon="tab-ideas" variant="ghost" block onPress={() => { setOpen(false); setAsk(true); }} /> : null}
            </View>
          </Sheet>
        </>
      ) : (
        <>
          <Button label={t('plan.ai.title')} icon="tab-plan" small onPress={() => setAi(true)} />
          {planned > 0 ? <Button label={t('plan.clearAll')} icon="tab-ideas" small variant="ghost" onPress={() => setAsk(true)} /> : null}
        </>
      )}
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

/** Phone: the same two actions behind one "⋯" button (leader only). */
export const PlanMenu = () => <PlanActions menu />;
