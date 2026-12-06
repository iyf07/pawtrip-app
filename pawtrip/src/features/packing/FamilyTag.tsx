import { View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/hooks/use-theme';

/** The family's name as a small tag in front of an item that came from its template (same look as the AI tag). */
export function FamilyTag({ name, size = 11 }: { name: string; size?: number }) {
  const th = useTheme();
  return (
    <View accessibilityLabel={name} style={{ backgroundColor: th.gold, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1, maxWidth: 96 }}>
      <Text plain weight={800} size={size} numberOfLines={1} style={{ color: th.onGold, letterSpacing: 0.3 }}>{name}</Text>
    </View>
  );
}
