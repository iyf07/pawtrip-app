import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, type StyleProp, type ViewStyle } from 'react-native';

import { slideWait } from '@/lib/nav';
import { PUSH_MS } from '@/lib/push-transition';

export const REVEAL_STEP = 90;
export const REVEAL_MS = 560;
const RISE = 90; // px: boxes come up from below and stack into place

/** Inside a sheet everything is already there when it opens: no staggered entrance for what it contains. */
export const NoRevealContext = createContext(false);

/** Bumped each time the page comes back into view (a tab switch re-shows an existing page): every box on it rises again. */
export const RevealEpochContext = createContext(0);

/**
 * Entrance: each box rises from below and stacks into place (a small settle at the end), 90 ms after the one before it
 * (left, right, left, right … in reading order). Wrap every list row/card as `<Reveal index={i}>`. Runs once, when the row first mounts.
 */
export function Reveal({ index, children, style }: { index: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const off = useContext(NoRevealContext);
  const epoch = useContext(RevealEpochContext);
  const [v] = useState(() => new Animated.Value(off ? 1 : 0));
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (off) return;
    if (epoch > 0) v.setValue(0);
    const a = Animated.timing(v, { toValue: 1, duration: REVEAL_MS, delay: slideWait(PUSH_MS) + index * REVEAL_STEP, easing: Easing.out(Easing.back(1.15)), useNativeDriver: Platform.OS !== 'web' });
    a.start(({ finished }) => { if (finished) setDone(true); });
    return () => a.stop();
  }, [v, index, off, epoch]);
  // web: give the moving card its own layer while it animates (shadows repainting under a fade look like flicker), then let go
  const hint = Platform.OS === 'web' && !off && !done ? ({ willChange: 'opacity, transform' } as object) : null;
  return <Animated.View style={[style, hint, { opacity: v.interpolate({ inputRange: [0, 0.35], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [RISE, 0] }) }] }]}>{children}</Animated.View>;
}
