import { View } from 'react-native';

import { Text } from '@/components/ui/Text';

/** Small tags in a wrapping row: a tag is never cut or broken across lines, it moves to the next line whole. `oneLine` keeps one line and hides whole tags that do not fit. */
export function TagRow({ tags, size, ink, bold, oneLine, marginTop }: { tags: string[]; size: number; ink?: string; bold?: boolean; oneLine?: boolean; marginTop: number }) {
  if (!tags.length) return null;
  return (
    <View accessibilityLabel={tags.join(' · ')} style={{ flexDirection: 'row', flexWrap: oneLine ? 'nowrap' : 'wrap', columnGap: 6, rowGap: 2, marginTop, overflow: oneLine ? 'hidden' : 'visible', maxHeight: oneLine ? size * 1.5 : undefined }}>
      {tags.map((tag, i) => (
        <Text key={tag} size={size} color={ink ? undefined : 'muted'} numberOfLines={1} style={{ flexShrink: 0, ...(ink ? { color: ink } : null), ...(bold ? { fontWeight: '700' as const } : null), ...({ whiteSpace: 'nowrap' } as object) }}>{i < tags.length - 1 ? `${tag} ·` : tag}</Text>
      ))}
    </View>
  );
}
