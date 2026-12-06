import { useEffect, useState, type ComponentRef, type ReactNode } from 'react';
import { Image } from 'expo-image';
import { Animated, Easing, View, useWindowDimensions } from 'react-native';

import { PUSH_MS } from '@/lib/push-transition';

type Rect = { x: number; y: number; width: number; height: number; color: string; radius: number; /** a picture that fills the shape (blurred), the colour shows until it loads */ image?: string };
let listener: ((r: Rect, go: () => void) => void) | null = null;
let active = false;
let target: { x: number; y: number; width: number; height: number } | null = null;
export type TransformKey = 'family' | 'friends' | 'friend' | 'squads' | 'squad' | 'dog' | 'trip' | 'map' | 'ideas' | 'group' | 'packing';
const origins: Partial<Record<TransformKey, Rect>> = {};
const destinations: Partial<Record<TransformKey, Rect>> = {};
let currentKey: TransformKey | undefined;
let generation = 0;
let settleDelay = 120; // how long the shape waits after `go()` before it shrinks

/** True while a container transform runs: the page transition stays still so the two do not fight. */
export const isTransforming = () => active;

/** The page we are going to reports where the block that matches the shape sits, so the shape can settle onto it. */
export function setContainerTransformTarget(r: { x: number; y: number; width: number; height: number }) {
  if (active) {
    target = r;
    if (currentKey && origins[currentKey]) destinations[currentKey] = { ...r, color: origins[currentKey]!.color, radius: origins[currentKey]!.radius, image: origins[currentKey]!.image };
  }
}

/**
 * Container transform: a card that is tapped grows into the next page. Pass the card's window rectangle and colour, and
 * `go` (the navigation). A coloured shape starts exactly on the card and expands to the whole window (420 ms) on its own,
 * with nothing else happening (mounting the next page at the same moment starved the animation of frames, and it jumped to
 * its end). Only then `go` runs, the page mounts behind the shape, and the shape fades away to reveal it.
 */
export function runContainerTransform(rect: Rect, go: () => void, key?: TransformKey, delay = 120) {
  if (!listener) return go();
  if (active) return; // a second tap while one transform runs
  active = true;
  const thisGeneration = ++generation;
  target = null;
  currentKey = key;
  settleDelay = delay;
  if (key) origins[key] = rect;
  // the navigation must happen exactly once, even if the animation never finishes (frames starved, page hidden)
  let gone = false;
  const once = () => {
    if (gone) return;
    gone = true;
    go();
  };
  setTimeout(once, 900);
  setTimeout(() => { if (generation === thisGeneration) active = false; }, 4000);
  listener(rect, once);
}

/** Forget where a card expanded from (the page was reached some other way, so shrinking back onto it would be wrong). */
export function clearContainerOrigin(key: TransformKey) {
  delete origins[key];
  delete destinations[key];
}

/** Reverse the same expansion using the last measured destination and source cards. */
export function runContainerReturn(key: TransformKey, go: () => void) {
  const origin = origins[key];
  const destination = destinations[key];
  if (active) return;
  if (!origin || !destination || !listener) return go();
  // going back: the page we leave stays on screen until the stack's own transition ends, so wait for it, then shrink onto the page behind
  runContainerTransform(destination, go, undefined, PUSH_MS + 80);
  target = origin;
}

export function ContainerTransformHost() {
  const { width, height } = useWindowDimensions();
  const [rect, setRect] = useState<Rect | null>(null);
  const [settle, setSettle] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [p] = useState(() => new Animated.Value(0));
  const [q] = useState(() => new Animated.Value(0));
  const [fade] = useState(() => new Animated.Value(1));
  useEffect(() => {
    const end = () => {
      active = false;
      setSettle(null);
      setRect(null);
    };
    // the page behind is in place: shrink onto its matching block (same colour), or just fade if it never reports one
    const finish = (tries: number) => {
      if (target) {
        q.setValue(0);
        setSettle(target);
        Animated.timing(q, { toValue: 1, duration: 400, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start(() => {
          Animated.timing(fade, { toValue: 0, duration: 140, easing: Easing.out(Easing.quad), useNativeDriver: false }).start(end);
        });
      } else if (tries < 14) {
        setTimeout(() => finish(tries + 1), 40);
      } else {
        Animated.timing(fade, { toValue: 0, duration: 240, easing: Easing.out(Easing.quad), useNativeDriver: false }).start(end);
      }
    };
    listener = (r, go) => {
      p.setValue(0);
      fade.setValue(1);
      setSettle(null);
      setRect(r);
      Animated.timing(p, { toValue: 1, duration: 420, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start(() => {
        go();
        setTimeout(() => finish(0), settleDelay); // the page behind must really be in place (mounted, or the old one gone) before the shape shrinks
      });
    };
    return () => { listener = null; };
  }, [p, q, fade]);
  if (!rect) return null;
  const grow = (a: number, b: number) => p.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  const shrink = (a: number, b: number) => q.interpolate({ inputRange: [0, 1], outputRange: [a, b] });
  const style = settle
    ? { left: shrink(0, settle.x), top: shrink(0, settle.y), width: shrink(width, settle.width), height: shrink(height, settle.height), borderRadius: shrink(0, rect.radius) }
    : { left: grow(rect.x, 0), top: grow(rect.y, 0), width: grow(rect.width, width), height: grow(rect.height, height), borderRadius: grow(rect.radius, 0) };
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', zIndex: 1000, backgroundColor: rect.color, opacity: fade, overflow: 'hidden' }, style]}>
      {rect.image ? <Image source={{ uri: rect.image }} blurRadius={14} contentFit="cover" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} /> : null}
    </Animated.View>
  );
}

/** Wraps a card: `children(open)` gets an `open(go)` that grows the card's colour over the screen, then runs `go`. */
export function TransformBox({ color, image, width, height, tkey, children }: { image?: string; color: string; tkey?: TransformKey; width?: number; height?: number; children: (open: (go: () => void) => void) => ReactNode }) {
  const [el, setEl] = useState<ComponentRef<typeof View> | null>(null);
  const open = (go: () => void) => {
    if (!el) return go();
    let answered = false;
    const fallback = setTimeout(() => { if (!answered) { answered = true; go(); } }, 250);
    el.measureInWindow((x, y, w, h) => {
      if (answered) return;
      answered = true;
      clearTimeout(fallback);
      if (!w || !h) return go();
      runContainerTransform({ x, y, width: w, height: h, color, radius: 24, image }, go, tkey);
    });
  };
  return <View ref={setEl} collapsable={false} style={width ? { width, height } : undefined}>{children(open)}</View>;
}

/**
 * The page we arrived at through a colour expansion reports the block that matches the colour (give it the element; pass `key` so a
 * return from an unrelated visit is forgotten). The shape then settles onto that block, never onto the whole screen.
 */
export function useTransformTarget(el: ComponentRef<typeof View> | null, key?: TransformKey) {
  useEffect(() => {
    if (!isTransforming()) { if (key) clearContainerOrigin(key); return; }
    if (!el) return;
    let tries = 0;
    const id = setInterval(() => {
      tries += 1;
      el.measureInWindow((x, y, w, h) => { if (w > 0 && h > 0) { setContainerTransformTarget({ x, y, width: w, height: h }); clearInterval(id); } });
      if (tries > 10) clearInterval(id);
    }, 50);
    return () => clearInterval(id);
  }, [el, key]);
}
