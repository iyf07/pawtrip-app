import { Animated, Easing } from 'react-native';
import { isTransforming } from '@/lib/container-transform';
import { isTabSwitch, markSlide, slideDirection } from '@/lib/nav';
import type { StackCardInterpolationProps, StackCardInterpolatedStyle } from 'expo-router/js-stack';

export const PUSH_MS = 380; // the new page slides in
export const PUSH_BACK_PX = 90; // the old page moves this far left meanwhile
export const PUSH_DIM = 0.25; // and is pressed down (dimmed) by this much

/**
 * Page push. The new page slides in from the right; the page under it moves 90 px to the left and dims by 25 % over the
 * same 350 ms. Going back plays the same motion in reverse (the stack drives `progress` back to 0).
 */
export function pushInterpolator({ current, next, layouts }: StackCardInterpolationProps): StackCardInterpolatedStyle {
  if (isTransforming()) return { cardStyle: {}, overlayStyle: { opacity: 0 } }; // a container transform is doing the motion
  markSlide();
  const dir = slideDirection();
  if (isTabSwitch()) {
    // tabs: a short slide with a crossfade, no dimming and no half-screen travel, so it reads as one smooth move
    const w = layouts.screen.width;
    const enterX = current.progress.interpolate({ inputRange: [0, 1], outputRange: [w * 0.2 * dir, 0], extrapolate: 'clamp' });
    const enterO = current.progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });
    const leaveX = next ? next.progress.interpolate({ inputRange: [0, 1], outputRange: [0, -w * 0.08 * dir], extrapolate: 'clamp' }) : 0;
    const leaveO = next ? next.progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0], extrapolate: 'clamp' }) : 1;
    return { cardStyle: { opacity: Animated.multiply(enterO, leaveO), transform: [{ translateX: Animated.add(enterX, leaveX) }] }, overlayStyle: { opacity: 0 } };
  }
  const enter = current.progress.interpolate({ inputRange: [0, 1], outputRange: [layouts.screen.width * dir, 0], extrapolate: 'clamp' });
  const away = next ? next.progress.interpolate({ inputRange: [0, 1], outputRange: [0, -PUSH_BACK_PX * dir], extrapolate: 'clamp' }) : 0;
  return {
    cardStyle: { transform: [{ translateX: Animated.add(enter, away) }] },
    // the dim layer rides along with the card: left static it kept dimming the strip the card leaves behind on the right (a dark flash)
    overlayStyle: { transform: [{ translateX: away }], opacity: next ? next.progress.interpolate({ inputRange: [0, 1], outputRange: [0, PUSH_DIM], extrapolate: 'clamp' }) : 0 },
  };
}

const spec = { animation: 'timing' as const, config: { duration: PUSH_MS, easing: Easing.bezier(0.22, 1, 0.36, 1) } };
export const pushSpec = { open: spec, close: spec };
