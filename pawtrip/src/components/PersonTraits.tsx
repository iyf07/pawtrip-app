import { TagRow } from '@/components/TagRow';
import { personTraitKeys, type PersonScale } from '@/constants/options';
import { useT, type Key } from '@/i18n';

/** Titles derived from structured profile answers; each one stays whole (they wrap as a row of tags). No stored display text. */
export function PersonTraits({ profile, size = 11 }: { size?: number; profile?: Partial<Record<PersonScale, number | null>> | null }) {
  const { t } = useT();
  return <TagRow tags={personTraitKeys(profile ?? {}).map((key) => t(key as Key))} size={size} marginTop={3} />;
}
