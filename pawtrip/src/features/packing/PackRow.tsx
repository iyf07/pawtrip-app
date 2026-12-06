import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, PanResponder, Platform, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

const DAMPING = 0.6; // the row follows the finger at 60 % of the distance
const TRIGGER = 0.4; // pulled past 40 % of the row's width = it counts
const BACK_MS = 300;
const IN_MS = 350;
const IN_STEP = 50;
const IN_RISE = 24;

/**
 * One packing line. It enters once (24 px up from below, 350 ms ease-out, 50 ms after the line before it). Swipe right = ticked,
 * swipe left = not applicable to this trip; the row follows the finger at 60 % and springs back in 300 ms (a pull past 40 % of the
 * width counts, and then the list re-sorts). `enabled={false}` is the plain row (edit mode).
 */
export function PackRow({ index, enabled = true, onRight, onLeft, children }: { index: number; enabled?: boolean; onRight: () => void; onLeft: () => void; children: ReactNode }) {
  const th = useTheme();
  const [enter] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const a = Animated.timing(enter, { toValue: 1, duration: IN_MS, delay: Math.min(index, 40) * IN_STEP, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
  }, [enter, index]);
  const [x] = useState(() => new Animated.Value(0));
  const [ctl] = useState(() => {
    const st = { start: 0, cur: 0, w: 0, right: onRight, left: onLeft };
    x.addListener(({ value }) => { st.cur = value; });
    const back = () => Animated.timing(x, { toValue: 0, duration: BACK_MS, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    return {
      setFns: (r: () => void, l: () => void) => { st.right = r; st.left = l; },
      setW: (w: number) => { st.w = w; },
      pan: PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_e, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderGrant: () => { x.stopAnimation(); st.start = st.cur; },
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_e, g) => x.setValue(st.start + g.dx * DAMPING),
        onPanResponderRelease: (_e, g) => {
          if (st.w > 0 && Math.abs(g.dx) > st.w * TRIGGER) (g.dx > 0 ? st.right : st.left)();
          back();
        },
        onPanResponderTerminate: back,
      }),
    };
  });
  useEffect(() => { ctl.setFns(onRight, onLeft); });
  const rise = { opacity: enter, transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [IN_RISE, 0] }) }] };
  if (!enabled) return <Animated.View style={rise}>{children}</Animated.View>;
  const measure = ctl.setW;
  const right = x.interpolate({ inputRange: [0, 80], outputRange: [0, 1], extrapolate: 'clamp' });
  const left = x.interpolate({ inputRange: [-80, 0], outputRange: [1, 0], extrapolate: 'clamp' });
  return (
    <Animated.View style={rise}>
      <View onLayout={(e) => measure(e.nativeEvent.layout.width)} style={{ borderRadius: 14, overflow: 'hidden' }}>
        <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '50%', backgroundColor: th.softMint, opacity: right }} />
        <Animated.View pointerEvents="none" style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: '50%', backgroundColor: th.line, opacity: left }} />
        <Animated.View {...ctl.pan.panHandlers} style={[{ transform: [{ translateX: x }] }, Platform.OS === 'web' ? ({ touchAction: 'pan-y' } as object) : null]}>{children}</Animated.View>
      </View>
    </Animated.View>
  );
}
