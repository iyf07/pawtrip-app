import { router, type Href } from 'expo-router';

/**
 * Go back; when there is no previous screen (the page was opened or refreshed directly, e.g. from a link),
 * `router.back()` does nothing, so go home instead.
 */
export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/**
 * Back to the page we came from, so the push transition plays in reverse (the page slides out to the right).
 * Opened directly (nothing to go back to): replace with `fallback` instead.
 */
export function goBackTo(fallback: Href) {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

/**
 * Go to a top-level page (a tab) from the nav bar. It slides in like a push, but any earlier copy of that page is removed
 * from the history: plain `navigate`/`push` stacked a new page on top of the old ones on every switch, so after a few
 * switches a dozen hidden pages were still mounted and everything stuttered.
 */
export function goTab(href: Href) {
  const from = tabIndex(lastPath);
  const to = tabIndex(typeof href === 'string' ? href : (href as { pathname?: string }).pathname ?? '');
  slide = from !== null && to !== null && to < from ? -1 : 1;
  tabSwitch = from !== null && to !== null && from !== to;
  router.push(href, { dangerouslySingular: true });
  // only the tab switch itself slides from the left; every other push goes back to coming in from the right
  setTimeout(() => { slide = 1; tabSwitch = false; }, 700);
}

/** Left to right: home, trips, circle, then my page and settings (the avatar menu). Anything else is not a tab. */
function tabIndex(path: string): number | null {
  if (path === '/' || path === '') return 0;
  if (path.startsWith('/trips')) return 1;
  if (path.startsWith('/circle') || path.startsWith('/dog') || path.startsWith('/friends') || path.startsWith('/family') || path.startsWith('/squads')) return 2;
  if (path.startsWith('/profile')) return 3;
  if (path.startsWith('/settings')) return 4;
  return null;
}

let lastPath = '/';
let slide: 1 | -1 = 1;
let tabSwitch = false;
/** The page being shown now (set by the root layout), to know which way a tab switch should slide. */
export function setCurrentPath(path: string) { lastPath = path; }
/** 1: the new page comes in from the right; -1: from the left (going to a tab earlier in the order). */
export function slideDirection() { return slide; }
/** True while a switch between two tabs is animating (a gentler slide + crossfade than a push into a detail page). */
export function isTabSwitch() { return tabSwitch; }

let slideAt = 0;
/** A page slide has just started (called by the stack's interpolator; repeated calls inside one slide are ignored). */
export function markSlide() {
  const now = Date.now();
  if (now - slideAt > 700) slideAt = now;
}
/** How long (ms) the boxes of a page that just mounted should still wait so they rise only after its slide has ended. */
export function slideWait(slideMs: number) {
  return Math.max(0, slideAt + slideMs - Date.now());
}
