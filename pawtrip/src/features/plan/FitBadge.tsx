import { View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/hooks/use-theme';
import { useT, type Key } from '@/i18n';

/** 9-10 almost a must-go, 6-8 must-go with time, 3-5 optional, 0-2 not recommended (a red flag). */
export const fitBand = (n: number) => (n >= 9 ? 'must' : n >= 6 ? 'good' : n >= 3 ? 'maybe' : 'flag');

/** The match score 0-10 as a small pill; the colour says the band. */
export function FitBadge({ score, size = 11, long = false }: { score: number | null | undefined; size?: number; long?: boolean }) {
  const th = useTheme();
  const { t } = useT();
  if (score == null) return null;
  const band = fitBand(score);
  const bg = band === 'must' ? th.ok : band === 'good' ? th.okBg : band === 'maybe' ? th.goldBg : th.dangerBg;
  const fg = band === 'must' ? '#FFFFFF' : band === 'good' ? th.ok : band === 'maybe' ? th.link : th.danger;
  return (
    <View accessibilityLabel={`${score}/10`} style={{ backgroundColor: bg, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1, flexDirection: 'row', gap: 4, alignSelf: 'flex-start' }}>
      <Text plain weight={800} size={size} style={{ color: fg }}>{score}/10</Text>
      {long ? <Text plain weight={800} size={size} style={{ color: fg }}>{t(`fit.${band}` as Key)}</Text> : null}
    </View>
  );
}
