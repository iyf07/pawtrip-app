import { View } from 'react-native';

import { useMyDogs, useSetSquadDog, useSquadDogs } from '@/api/dogs';
import { useFamily } from '@/api/family';
import { Chip } from '@/components/ui/Chip';
import { DogAvatar } from '@/components/ui/Avatar';
import { Sheet } from '@/components/ui/Sheet';
import { Text } from '@/components/ui/Text';
import { useToast } from '@/components/ui/Toast';
import { useT } from '@/i18n';

/** Choose which of my family's dogs go along with this squad (a squad only lists dogs, it never makes them). */
export function SquadDogsSheet({ visible, onClose, squadId }: { visible: boolean; onClose: () => void; squadId: string }) {
  const { t } = useT();
  const toast = useToast();
  const fam = useFamily();
  const dogs = useMyDogs();
  const inSquad = useSquadDogs(squadId);
  const set = useSetSquadDog();
  const homeId = fam.data?.home?.id;
  const mine = (dogs.data ?? []).filter((d) => !!homeId && d.family_id === homeId);
  const on = new Set((inSquad.data ?? []).map((d) => d.id));
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Text weight={800} size={22} style={{ textAlign: 'center' }}>{t('family.addMyDogs')}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 12 }}>
        {mine.map((d) => (
          <Chip key={d.id} icon={<DogAvatar url={d.photo_url} size={26} border={2} />} label={d.name} on={on.has(d.id)}
            onPress={() => set.mutate({ squadId, dogId: d.id, on: !on.has(d.id) }, { onError: () => toast(t('common.saveFailed')) })} />
        ))}
      </View>
    </Sheet>
  );
}
