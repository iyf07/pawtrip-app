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

/** Face sizes (px), the only ones to use: mini (item rows), row (any face in a row of faces), list (a person/dog on its own line), tile (family page), hero (profile header). People: round, gold ring; dogs: round, light-yellow ring. */
export const AVATAR = { mini: 22, row: 28, list: 44, tile: 76, hero: 84 } as const;
