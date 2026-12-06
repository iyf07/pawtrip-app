import { Image } from 'expo-image';
import { View } from 'react-native';

import { AVATAR_COLORS } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Text } from './Text';
import { Icon } from './Icon';

const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

type PersonProps = { id: string; name?: string | null; url?: string | null; size?: number; border?: number };

/** Round person avatar: photo, or the first letter on a colour derived from the id. */
export function Avatar({ id, name, url, size = 32, border = 3 }: PersonProps) {
  const t = useTheme();
  const bg = AVATAR_COLORS[hash(id) % AVATAR_COLORS.length];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        borderWidth: border > 0 ? Math.max(border, Math.round(size * 0.045)) : 0,
        borderColor: t.gold,
        boxShadow: border > 0 ? `0 0 0 ${Math.max(2, Math.round(size * 0.025))}px ${t.sticker}` : undefined,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}>
      {url ? (
        <Image source={{ uri: url }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={350} cachePolicy="memory-disk" />
      ) : (
        <Text weight={800} size={Math.round(size * 0.42)} style={{ color: '#4A3628' }}>
          {(name?.trim()[0] ?? '?').toUpperCase()}
        </Text>
      )}
    </View>
  );
}

/** How far each avatar tucks under the next in a row of faces: the same everywhere (the trip page's rule). */
export const faceOverlap = (size: number) => -Math.round(size * 0.28);

export function AvatarStack({ people, max = 4, size = 32, border }: { people: { id: string; name?: string | null; url?: string | null }[]; max?: number; size?: number; border?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {people.slice(0, max).map((p, i) => (
        <View key={p.id} style={{ marginLeft: i === 0 ? 0 : faceOverlap(size) }}>
          <Avatar id={p.id} name={p.name} url={p.url} size={size} />
        </View>
      ))}
      {people.length > max ? <MoreBubble n={people.length - max} size={size} border={border ?? '#FFFFFF'} /> : null}
    </View>
  );
}

/** The dogs of a trip as overlapping faces, the rest as "+N". */
export function DogStack({ dogs, max = 5, size = 28, border }: { dogs: { id: string; url?: string | null }[]; max?: number; size?: number; border?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {dogs.slice(0, max).map((d, i) => (
        <View key={d.id} style={{ marginLeft: i === 0 ? 0 : faceOverlap(size) }}>
          <DogAvatar url={d.url ?? null} size={size} border={2} />
        </View>
      ))}
      {dogs.length > max ? <MoreBubble n={dogs.length - max} size={size} border={border ?? '#FFFFFF'} /> : null}
    </View>
  );
}

/** Dog avatar: photo or the shared paw dog sticker. */
export function DogAvatar({ url, size = 44, border = 3 }: { url?: string | null; size?: number; border?: number }) {
  const t = useTheme();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2, // everyone is a circle; people have a gold border, dogs a blue one
        backgroundColor: t.softButter,
        borderWidth: border > 0 ? Math.max(border, Math.round(size * 0.045)) : 0,
        borderColor: t.dogRing, // every dog has a light-yellow ring, every person a gold one
        boxShadow: border > 0 ? `0 0 0 ${Math.max(2, Math.round(size * 0.025))}px ${t.sticker}` : undefined,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}>
      {url ? (
        <Image source={{ uri: url }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={350} cachePolicy="memory-disk" />
      ) : (
        <Icon name="nav-dogs" size={Math.round(size * 0.8)} />
      )}
    </View>
  );
}

/** The "+N" bubble that ends a row of faces. */
export function MoreBubble({ n, size, border }: { n: number; size: number; border: string }) {
  return (
    <View style={{ marginLeft: faceOverlap(size), minWidth: size, height: size, borderRadius: size / 2, paddingHorizontal: 5, backgroundColor: 'rgba(255,255,255,0.75)', borderWidth: 2, borderColor: border, alignItems: 'center', justifyContent: 'center' }}>
      <Text plain weight={800} size={Math.max(11, Math.round(size * 0.44))} style={{ color: '#2B2118' }}>+{n}</Text>
    </View>
  );
}
