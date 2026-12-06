import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { byCategory, useFamilyPacking } from '@/api/packing';
import { Icon } from '@/components/ui/Icon';
import { Chip } from '@/components/ui/Chip';
import { BentoCard } from '@/features/circle/Bento';
import { useT } from '@/i18n';

import { TemplateSheet } from './TemplateSheet';

/** The family page's packing-list box: the template's categories (tap to open and edit the template). */
export function PackingCard({ index, familyId }: { index: number; familyId: string }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const list = useFamilyPacking(familyId);
  const groups = byCategory(list.data ?? []);
  return (
    <>
      <BentoCard index={index} tone="lime" title={t('packing.title')}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('packing.title')} onPress={() => setOpen(true)} style={{ minHeight: 64, justifyContent: 'center' }}>
          {groups.length === 0 ? (
            <View style={{ alignItems: 'center' }}><Icon name="mascot-ideas" size={56} /></View>
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {groups.map((g) => <Chip key={g.category} label={`${g.category} ${g.items.length}`} onPress={() => setOpen(true)} />)}
            </View>
          )}
        </Pressable>
      </BentoCard>
      <TemplateSheet visible={open} onClose={() => setOpen(false)} familyId={familyId} />
    </>
  );
}
