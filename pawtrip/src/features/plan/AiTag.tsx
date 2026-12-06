import { View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/hooks/use-theme';

/** A small "AI" mark for anything the planner drafted. */
export function AiTag({ size = 11 }: { size?: number }) {
  const th = useTheme();
  return (
    <View accessibilityLabel="AI" style={{ backgroundColor: th.gold, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 }}>
      <Text plain weight={800} size={size} style={{ color: th.onGold, letterSpacing: 0.5 }}>AI</Text>
    </View>
  );
}
