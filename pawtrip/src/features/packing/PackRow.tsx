import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, PanResponder, Platform, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/hooks/use-theme';

const DAMPING = 0.6; // the row follows the finger at 60 % of the distance
const TRIGGER = 0.4; // pulled past 40 % of the row's width = it counts
const BACK_MS = 300;
const IN_MS = 350;
const IN_STEP = 50;
const IN_RISE = 24;
/** The row's drag offset and width, so the name inside can strike / grey in step with the finger. */
const DragContext = createContext<{ x: Animated.Value; w: number } | null>(null);
const FADE_MS = 600;
const MOVE_MS = 450;

/**
 * One packing line. It enters once (24 px up from below, 350 ms ease-out, 50 ms after the line before it). Swipe right = ticked,
 * swipe left = not applicable to this trip; the row follows the finger at 60 % and springs back in 300 ms (a pull past 40 % of the
 * width counts, and then the list re-sorts). `enabled={false}` is the plain row (edit mode).
 */
export function PackRow({ index, enabled = true, dim = 1, onRight, onLeft, children }: { index: number; enabled?: boolean; /** target opacity of the line (ticked / not applicable fade, slowly) */ dim?: number; onRight: () => void; onLeft: () => void; children: ReactNode }) {
  const [enter] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const a = Animated.timing(enter, { toValue: 1, duration: IN_MS, delay: Math.min(index, 40) * IN_STEP, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
  }, [enter, index]);
  // the line fades slowly to its grey, and when the list re-sorts it glides from its old place to the new one
  const [fade] = useState(() => new Animated.Value(dim));
  useEffect(() => { Animated.timing(fade, { toValue: dim, duration: FADE_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }).start(); }, [fade, dim]);
  const [glide] = useState(() => new Animated.Value(0));
  const last = useRef<number | null>(null);
  const moved = (y: number) => {
    if (last.current !== null && last.current !== y) {
      glide.setValue(last.current - y);
      Animated.timing(glide, { toValue: 0, duration: MOVE_MS, easing: Easing.inOut(Easing.cubic), useNativeDriver: Platform.OS !== 'web' }).start();
    }
    last.current = y;
  };
  const [rowW, setRowW] = useState(0);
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
  const body = <Animated.View style={{ opacity: fade }}>{children}</Animated.View>;
  const glideStyle = { transform: [{ translateY: glide }] };
  if (!enabled) return <Animated.View style={rise}><Animated.View style={glideStyle} onLayout={(e) => moved(e.nativeEvent.layout.y)}>{body}</Animated.View></Animated.View>;
  const measure = (w: number) => { ctl.setW(w); setRowW(w); };
  return (
    <Animated.View style={rise}>
      <Animated.View style={glideStyle} onLayout={(e) => moved(e.nativeEvent.layout.y)}>
      <View onLayout={(e) => measure(e.nativeEvent.layout.width)} style={{ borderRadius: 14, overflow: 'hidden' }}>
        <Animated.View {...ctl.pan.panHandlers} style={[{ transform: [{ translateX: x }] }, Platform.OS === 'web' ? ({ touchAction: 'pan-y' } as object) : null]}><DragContext.Provider value={{ x, w: rowW }}>{body}</DragContext.Provider></Animated.View>
      </View>
      </Animated.View>
    </Animated.View>
  );
}

/** The name of a packing line; when it is ticked or not applicable a line is drawn through it slowly (600 ms). */
export function PackLabel({ label, struck, skipped }: { label: string; struck: boolean; skipped: boolean }) {
  const th = useTheme();
  const drag = useContext(DragContext);
  const [p] = useState(() => new Animated.Value(struck ? 1 : 0));
  const [g] = useState(() => new Animated.Value(skipped ? 1 : 0));
  const [tw, setTw] = useState(0);
  useEffect(() => { Animated.timing(p, { toValue: struck ? 1 : 0, duration: FADE_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: false }).start(); }, [p, struck]);
  useEffect(() => { Animated.timing(g, { toValue: skipped ? 1 : 0, duration: FADE_MS, easing: Easing.inOut(Easing.quad), useNativeDriver: false }).start(); }, [g, skipped]);
  // while the finger drags: right = the line runs left to right, left = the letters turn grey from the right edge inward (both full at the trigger distance)
  const full = Math.max(1, (drag?.w ?? 1) * TRIGGER * DAMPING);
  const run = drag ? drag.x.interpolate({ inputRange: [0, full], outputRange: [0, 1], extrapolate: 'clamp' }) : null;
  const left = drag ? drag.x.interpolate({ inputRange: [-full, 0], outputRange: [1, 0], extrapolate: 'clamp' }) : null;
  const lineW = (run ? Animated.add(p, run) : Animated.add(p, 0)).interpolate({ inputRange: [0, 1, 2], outputRange: ['0%', '100%', '100%'] });
  const greyW = (left ? Animated.add(g, left) : Animated.add(g, 0)).interpolate({ inputRange: [0, 1, 2], outputRange: [0, tw, tw] });
  return (
    <View style={{ flexShrink: 1, justifyContent: 'center' }}>
      <Text weight={700} numberOfLines={2} onLayout={(e) => setTw(e.nativeEvent.layout.width)}>{label}</Text>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: '50%', height: 2, borderRadius: 1, backgroundColor: th.muted, width: lineW }} />
      {/* the same words in grey, shown from the right edge inward; it sits on the card's own colour so only the letters change */}
      <Animated.View pointerEvents="none" style={{ position: 'absolute', right: 0, top: 0, bottom: 0, overflow: 'hidden', backgroundColor: th.aqua, width: greyW }}>
        <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: tw, justifyContent: 'center' }}><Text weight={700} numberOfLines={2} style={{ color: th.muted }}>{label}</Text></View>
      </Animated.View>
    </View>
  );
}
