import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

const MS = 320;

/**
 * Smooth appearing / disappearing for what an edit button reveals. `height` unfolds the block (height + fade; `gap` is the
 * parent's gap, which collapses with it); `pop` grows a small thing in place (scale + fade). It stays mounted until the exit finishes.
 */
export function Unfold({ show, children, mode = 'height', gap = 0, style }: { show: boolean; children: ReactNode; mode?: 'height' | 'pop'; gap?: number; style?: StyleProp<ViewStyle> }) {
  const [hidden, setHidden] = useState(!show); // true once the exit has finished
  const mounted = show || !hidden;
  const [h, setH] = useState(0);
  const [p] = useState(() => new Animated.Value(show ? 1 : 0));
  useEffect(() => {
    Animated.timing(p, { toValue: show ? 1 : 0, duration: MS, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start(({ finished }) => { if (finished) setHidden(!show); });
  }, [show, p]);
  if (!mounted) return null;
  if (mode === 'pop') {
    return <Animated.View style={[{ opacity: p, transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] }, style]}>{children}</Animated.View>;
  }
  // measured once the content has a height; until then it is laid out freely (and hidden by opacity 0 on the first frame)
  return (
    <Animated.View style={[{ overflow: 'hidden', opacity: p, marginTop: p.interpolate({ inputRange: [0, 1], outputRange: [-gap, 0] }), ...(h ? { height: p.interpolate({ inputRange: [0, 1], outputRange: [0, h] }) } : null) }, style]}>
      <Animated.View onLayout={(e) => { const next = e.nativeEvent.layout.height; if (next && next !== h) setH(next); }} style={h ? { position: 'absolute', left: 0, right: 0, top: 0 } : undefined}>{children}</Animated.View>
    </Animated.View>
  );
}
