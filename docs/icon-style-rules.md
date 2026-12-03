# PawTrip icon style rules (DRAFT, being agreed with the user on a call, 2026-12-03)

Goal: every icon looks drawn by one hand. The user generates the art with ChatGPT; these rules are what the prompt and the QA check use.
Status: rules 1–7 agreed. Rule 8 (keep/cut/redo) is a first proposal awaiting the user's review. Still open: ChatGPT prompt template, QA checklist.

## 1. Basic drawing
Rounded, even-weight outline + a few flat fills; the paw print is the small brand fill. Round corners and round line ends only.

## 2. Every icon carries one paw print
- Exactly one paw, as small as possible (at most about a quarter of the icon).
- Blend it into the object (a cut-out, a pattern, replacing a small part: a coffee-cup logo, a plate emblem, a button).
  Only if that is impossible may it be a stuck-on badge; then bottom-right.

## 3. Line colour
One outline colour for the whole set (dark cocoa `#6B4F3A`). No other outline colours.

## 4. Paw colour = category (agreed)
- The paw colour may change, but only within the existing soft-tint palette. Never invent a new colour.
- Keep it calm: few colours. Same kind of thing = same colour, even across different categories when they are close in meaning.
- The colour must relate to what the category is.

| Group | Icons | Paw colour |
|---|---|---|
| Weather | `wx-*` | soft blue |
| Food and diet | `cat-food`, `cat-coffee`, `cat-drinks`, `int-` food types, `diet-*` | peach |
| Outdoors and nature | `cat-outdoors`, `int-` hiking, beaches, lakes, camping, wildlife, water sport | mint |
| Sights and plan | `cat-sights`, `int-` museums, markets, viewpoints, `tab-plan` | lavender |
| People, family, dogs, traits | `nav-family`, `nav-dogs`, `tab-members`, `dog-*`, `trait-*`, `mood-*` | apricot / butter |
| Actions | `ui-*` | peach |
| Neutral / transit | `cat-transit`, `cat-stay`, misc | sand |

(To refine together: `scale-*` preference scales, `empty-*` illustrations, `nav-*`, shopping/fun.)

## 5. Outline, sticker border, shading (agreed)
- Dark cocoa outline, same weight on every icon (about 3% of the icon width).
- A white die-cut sticker border around the whole silhouette, the same thickness on every icon (the 2026-11-16 look).
- Flat fills only: no shadows, no gradients, no glow. At most one small white highlight, always top-left.

## 6. Canvas and view (agreed)
- Square 1024 canvas, icon fills 80%, centred, equal margin on all sides, nothing cropped.
- Front, eye-level view; at most a slight tilt. No top-down or strong perspective.
- Sets (thermometer, wallet, itinerary card, energy, etc.): same subject, size, angle and position at every level; only details change.
- One main subject plus at most one small accessory.

## 7. Faces and people (agreed)
- Only dog-related icons may have a face: `dog-*`, `mood-*`, `scale-*`, `empty-*`, `trait-*`, `nav-dogs`.
- Dog face is always the same mascot (cream and white corgi, same eyes, ears, collar; see `docs/mascot-brief.md`).
- No faces on `cat-*`, `int-*`, `diet-*`, `wx-*`, `ui-*`, `tab-*`: objects only.
- People: simple round head, gender-neutral, no hairstyle.

## 8. Keep / cut / redo (PROPOSAL, 2026-12-03; principle: icons only where they replace text or aid scanning)
Usage check done against `src` (scale-* are built dynamically as `scale-<stem>-<1..5>`, so all 65 are in use).

**Cut (no reference in code; verify once more, then delete file + registry entry, do not redo):**
`dog-alone`, `dog-sitter`, `dog-tbd`, `empty-trips`, `mood-meh`, `trait-recall`, `trait-runner`, `ui-archive`.

**Redo first (biggest style mismatch):**
- `scale-*` (65): dog-face size/drawing, paw placement and level cues vary most. Redo per set so each set shares one subject.
- `ui-*` (16 in use): lighter/simpler than the rest, outline weight differs.
- `int-*` food types (american, chinese, dessert, indian, italian, japanese, korean, mediterranean, mexican, pizza, thai, vietnamese): paw position/colour inconsistent; paw should be blended into the dish and use the peach tint.

**Keep, then fix only the individual icons that break rules 2–5 (check one by one with the QA list):**
`cat-*` (9), `wx-*` (9), `nav-*` (9), `diet-*` (7), `pin-*` (3), `tab-*` (3), `logo-paw`, `int-*` non-food (14), `dog-int-*`, `dog-with`, `empty-*` (6 in use), `mood-ok`, `mood-yay`.
Unused-in-code weather icons (`wx-fog` etc. may be built dynamically): keep.
