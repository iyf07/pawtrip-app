import { useState } from 'react';
import { Pressable, TextInput, View, type StyleProp, type TextStyle } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text, displayStyle, fontStyle } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { useT } from '@/i18n';

/**
 * A name that is edited where it stands (no popup): when `editable` it shows a small pencil; a tap turns the text into an input
 * on the same line, Enter or leaving the field saves, an empty or unchanged value just goes back. `validate` returns an error text to refuse a value.
 */
export function InlineName({ value, onSave, editable = true, size = 18, color, maxLength = 40, prefix, normalize, validate, display = true, letterSpacing, textStyle, accessibilityLabel }: {
  value: string; onSave: (next: string) => Promise<unknown>; editable?: boolean; size?: number; color?: string; maxLength?: number; prefix?: string;
  normalize?: (v: string) => string; validate?: (v: string) => string | null; display?: boolean; letterSpacing?: number; textStyle?: StyleProp<TextStyle>; accessibilityLabel?: string;
}) {
  const { t } = useT();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [busy, setBusy] = useState(false);
  const face = display ? displayStyle() : fontStyle(800);
  const ink = color ?? undefined;

  async function commit() {
    if (busy) return;
    const next = (normalize ? normalize(draft) : draft).trim();
    if (!next || next === value) return setEditing(false);
    const bad = validate?.(next);
    if (bad) { toast(bad); return; }
    setBusy(true);
    try {
      await onSave(next);
      setEditing(false);
    } catch (e) {
      toast((e as { code?: string })?.code === '23505' ? t('pf.handle.taken') : t('common.saveFailed'));
    } finally {
      setBusy(false);
    }
  }

  if (!editable) return <Text weight={800} size={size} numberOfLines={1} display={display} style={[{ color: ink }, textStyle]}>{prefix}{value}</Text>;
  if (!editing) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? value} onPress={() => { setDraft(value); setEditing(true); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start', maxWidth: '100%' }}>
        <Text weight={800} size={size} numberOfLines={1} display={display} style={[{ color: ink, flexShrink: 1 }, textStyle]}>{prefix}{value}</Text>
        <Icon name="ui-pencil" size={Math.max(18, Math.round(size * 0.7))} />
      </Pressable>
    );
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      {prefix ? <Text weight={800} size={size} display={display} style={[{ color: ink }, textStyle]}>{prefix}</Text> : null}
      <TextInput
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={commit}
        onBlur={commit}
        autoFocus
        maxLength={maxLength}
        returnKeyType="done"
        autoCapitalize="none"
        accessibilityLabel={accessibilityLabel ?? value}
        style={[{ flex: 1, minWidth: 0, fontSize: size, color: ink, paddingVertical: 0, borderBottomWidth: 2, borderColor: ink ?? '#888', outlineStyle: 'none', ...face, letterSpacing: letterSpacing ?? (display ? -0.2 : undefined) } as object, textStyle]}
      />
    </View>
  );
}
