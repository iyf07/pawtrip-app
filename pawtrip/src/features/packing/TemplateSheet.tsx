import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { byCategory, useAddTemplate, useFamilyPacking, useParsePacking, useRemoveTemplate } from '@/api/packing';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Field } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { useTheme } from '@/hooks/use-theme';
import { useT } from '@/i18n';

import { pickChecklistFile } from './pickFile';

/** A family's packing template: read in an uploaded or pasted checklist (the AI sorts it into categories), look it over, add or remove things. */
export function TemplateSheet({ visible, onClose, familyId }: { visible: boolean; onClose: () => void; familyId: string }) {
  const { t, lang } = useT();
  const th = useTheme();
  const toast = useToast();
  const list = useFamilyPacking(familyId);
  const parse = useParsePacking(familyId);
  const add = useAddTemplate(familyId);
  const remove = useRemoveTemplate();
  const [text, setText] = useState('');
  const [label, setLabel] = useState('');
  const [category, setCategory] = useState('');
  const groups = byCategory(list.data ?? []);
  const done = (n: number) => toast(t('packing.parsed', { n }));
  const failed = (e: unknown) => toast((e as { kind?: string }).kind === 'busy' ? t('plan.ai.err.busy') : t('common.saveFailed'));
  const read = () => parse.mutate({ lang, text }, { onSuccess: (n) => { setText(''); done(n); }, onError: failed });
  const upload = async () => {
    const file = await pickChecklistFile();
    if (file) parse.mutate({ lang, file }, { onSuccess: done, onError: failed });
  };
  const addOne = () => {
    const l = label.trim();
    const c = (category.trim() || groups[0]?.category || t('packing.other')).slice(0, 40);
    if (!l) return;
    add.mutate({ category: c, label: l.slice(0, 80) }, { onSuccess: () => setLabel(''), onError: () => toast(t('common.saveFailed')) });
  };
  return (
    <Sheet visible={visible} tall onClose={() => { if (!parse.isPending) onClose(); }}>
      <Text weight={800} size={22}>{t('packing.title')}</Text>
      <View style={{ marginTop: 12, gap: 10 }}>
        <Field value={text} onChangeText={setText} placeholder={t('packing.paste')} multiline maxLength={12000} accessibilityLabel={t('packing.paste')} style={{ minHeight: 90, textAlignVertical: 'top' }} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Button label={t('packing.read')} block disabled={!text.trim()} loading={parse.isPending} onPress={read} /></View>
          <View style={{ flex: 1 }}><Button label={t('packing.upload')} block variant="text" disabled={parse.isPending} onPress={upload} /></View>
        </View>
      </View>
      {groups.map((g) => (
        <View key={g.category} style={{ marginTop: 18, gap: 4 }}>
          <Text weight={800} size={16}>{g.category} · {g.items.length}</Text>
          {g.items.map((i) => (
            <View key={i.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 }}>
              <Text weight={600} style={{ flex: 1 }} numberOfLines={2}>{i.label}</Text>
              <Pressable onPress={() => remove.mutate(i.id)} accessibilityRole="button" accessibilityLabel={`${t('item.remove')} ${i.label}`} hitSlop={8} style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: th.card, borderWidth: 1.5, borderColor: th.line, alignItems: 'center', justifyContent: 'center' }}>
                <Text plain weight={800} size={14} color="muted">✕</Text>
              </Pressable>
            </View>
          ))}
        </View>
      ))}
      <View style={{ marginTop: 20, gap: 10 }}>
        {groups.length > 0 ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{groups.map((g) => <Chip key={g.category} label={g.category} on={category === g.category} onPress={() => setCategory(g.category)} />)}</View> : null}
        <Field value={category} onChangeText={setCategory} placeholder={t('packing.category')} maxLength={40} accessibilityLabel={t('packing.category')} />
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <View style={{ flex: 1 }}><Field value={label} onChangeText={setLabel} placeholder={t('packing.item')} maxLength={80} accessibilityLabel={t('packing.item')} onSubmitEditing={addOne} /></View>
          <Button label="+" disabled={!label.trim()} loading={add.isPending} onPress={addOne} />
        </View>
      </View>
      {list.data && list.data.length === 0 ? <View style={{ alignItems: 'center', paddingVertical: 16 }}><Icon name="mascot-ideas" size={72} /></View> : null}
    </Sheet>
  );
}
