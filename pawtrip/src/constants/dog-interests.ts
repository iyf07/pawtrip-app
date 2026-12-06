/** Ordered dog activities; interest does not imply recall ability. */
export const DOG_INTERESTS = [
  { value: 'dog_park', icon: 'dog-int-dog-park' },
  { value: 'trails', icon: 'dog-int-trails' },
  { value: 'camping', icon: 'dog-int-camping' },
  { value: 'swimming', icon: 'dog-int-swimming' },
  { value: 'paddling', icon: 'dog-int-paddling' },
  { value: 'snow', icon: 'dog-int-snow' },
  { value: 'sand', icon: 'dog-int-sand' },
  { value: 'sunbathing', icon: 'dog-int-sunbathing' },
  { value: 'sniffing', icon: 'dog-int-sniffing' },
  { value: 'fetch', icon: 'dog-int-fetch' },
  { value: 'treats', icon: 'dog-int-treats' },
  { value: 'sleeping', icon: 'dog-int-sleeping' },
  { value: 'off_leash', icon: 'dog-int-off-leash' },
] as const;
export type DogInterest = (typeof DOG_INTERESTS)[number]['value'];
export function normalizeDogInterests(values?: readonly string[] | null): DogInterest[] {
  return DOG_INTERESTS.filter(({ value }) => values?.includes(value)).map(({ value }) => value);
}
