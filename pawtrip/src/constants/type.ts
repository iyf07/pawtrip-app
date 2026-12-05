/** The type scale: every screen picks from these four, nothing in between. */
export const TYPE = {
  page: 28, // page titles (圈子, 行程)
  pageWide: 32,
  box: 18, // bento box titles (家庭, 小队, 好友, a trip's name)
  body: 14, // box contents (a friend's or squad's name, a trip's dates and place)
  meta: 12, // small print (handles, tags, the time of an entry)
} as const;

/** Longest name a family or squad can be given: fits the circle's row beside its faces on a small phone (about 12 Chinese characters). */
export const GROUP_NAME_MAX = 12;
