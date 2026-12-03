import { Text } from '@/components/ui/Text';
import { dogTraitKeys, type DogScale } from '@/constants/options';
import { useT, type Key } from '@/i18n';

export function DogTraits({ dog, lines, ink }: { dog: Partial<Record<DogScale, number | null>>; lines?: number; ink?: string }) {
  const { t } = useT();
  const tags = dogTraitKeys(dog).map((key) => t(key as Key)).join(' · ');
  return tags ? <Text size={12} color={ink ? undefined : 'muted'} numberOfLines={lines} accessibilityLabel={tags} style={{ marginTop: 4, ...(ink ? { color: ink, fontWeight: '700' as const } : null) }}>{tags}</Text> : null;
}
