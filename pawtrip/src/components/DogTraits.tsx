import { TagRow } from '@/components/TagRow';
import { dogTraitKeys, type DogScale } from '@/constants/options';
import { useT, type Key } from '@/i18n';

export function DogTraits({ dog, lines, ink }: { dog: Partial<Record<DogScale, number | null>>; lines?: number; ink?: string }) {
  const { t } = useT();
  return <TagRow tags={dogTraitKeys(dog).map((key) => t(key as Key))} size={12} ink={ink} bold={!!ink} oneLine={lines === 1} marginTop={4} />;
}
