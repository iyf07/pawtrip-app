# PawTrip icon style rules (DRAFT, being agreed with the user on a call, 2026-12-03)

Goal: every icon looks drawn by one hand. The user generates the art with ChatGPT; these rules are what the prompt and the QA check use.
Status: rules 1–7 agreed. Rules 1–8 agreed (8 = keep/cut/redo list, approved). Sections 9–10: prompt template and QA checklist.

## 1. Basic drawing
Rounded, even-weight outline + a few flat fills; the paw print is the small brand fill. Round corners and round line ends only.

## 2. Every icon carries one paw print
- Exactly one paw, MEDIUM size: its width is about 20–25% of the icon width (never below 18%, never above 30%). It must be clearly recognisable as a paw (one main pad + four toe pads, clear gaps) when the icon is viewed at 24 px. Not tiny, not dominant.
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
Two fixed characters, no other breed in any icon:
  - **Jack Russell (main mascot, the default dog everywhere):** long snout, long ears (drop ears, hanging), white body, BOTH sides of the head brown (ears and around the eyes), only a white blaze down the middle of the face and snout. Slim, proportionate body. Same eyes and collar in every icon.
  - **Chihuahua (second dog, only when an icon shows several dogs):** smaller and shorter, short snout, big upright bat ears, both ears black, black patch around one eye (one side), small compact body. Always drawn smaller than the Jack Russell.
- No faces on `cat-*`, `int-*`, `diet-*`, `wx-*`, `ui-*`, `tab-*`: objects only.
- People: simple round head, gender-neutral, no hairstyle.

## 8. Keep / cut / redo (agreed 2026-12-03; principle: icons only where they replace text or aid scanning)
Usage check done against `src` (scale-* are built dynamically as `scale-<stem>-<1..5>`, so all 65 are in use).

**Cut (no reference in code; verify once more, then delete file + registry entry, do not redo):**
`dog-alone`, `dog-sitter`, `dog-tbd`, `empty-trips`, `mood-meh`, `trait-recall`, `trait-runner`, `ui-archive`.

**Redo first (biggest style mismatch):**
- `wx-*` (9): weather must be readable at a glance, see rule 4b.
- `scale-*` (65): dog-face size/drawing, paw placement and level cues vary most. Redo per set so each set shares one subject.
- `ui-*` (16 in use): lighter/simpler than the rest, outline weight differs.
- `int-*` food types (american, chinese, dessert, indian, italian, japanese, korean, mediterranean, mexican, pizza, thai, vietnamese): paw position/colour inconsistent; paw should be blended into the dish and use the peach tint.
- `int-pizza`: redesign the triangular slice so the medium paw is organically part of the food itself, not a separate sticker or overlay; avoid isolated red dots.
- `int-italian`: redesign recognisable spaghetti so the medium paw is organically formed by the food itself, not a separate garnish, sticker or overlay; sauce should look natural.
- `int-american`: hamburger height between the previous tall and overly flat versions; `int-indian`: show curry and naan served on a plate.

**Keep, then fix only the individual icons that break rules 2–5 (check one by one with the QA list):**
`cat-*` (9), `nav-*` (9), `diet-*` (7), `pin-*` (3), `tab-*` (3), `logo-paw`, `int-*` non-food (14), `dog-int-*`, `dog-with`, `empty-*` (6 in use), `mood-ok`, `mood-yay`.
Unused-in-code weather icons (`wx-fog` etc. may be built dynamically): keep.

**Rule 8b — meaning (added after the user's review):** a scale icon must show the *behaviour* at a glance, with one fixed subject per set. Never use symbols that read as death or illness (halo, wings, ghost, X eyes, tombstone). Current `scale-alone-5` (angel halo) is rejected for this reason.

### Set design: `scale-alone-1..5` (独处能力) — proposal, to be refined with the user
Fixed subject at every level: the Jack Russell sitting/lying in front of a closed front door, same size, same position, same door. The door carries the paw (a paw-shaped door hanger / door sign), so the paw is blended in.
1. Howling at the door, paw marks scratched on the door, small alarm lines (can't be alone).
2. Sitting close to the door, teary eyes, ears down (only brief moments).
3. Lying beside the door, head up, watching it, a small clock on the wall (tentative, short stay).
4. Curled up asleep on a cushion next to the door, calm (settles alone).
5. Relaxed on the cushion, eyes closed, smiling, door hanger "do not disturb" in paw shape (quiet and well behaved). No halo.
(Other scale sets will be reviewed the same way: one fixed subject, clear behaviour, no death symbols.)

### Rule 4b — weather icons (`wx-*`): the whole icon is coloured by the weather (user, 2026-12-03)
Exception to "paw colour = category": for weather the *main body fill* of the icon carries the weather colour so it is readable at a glance; the paw stays small, in a slightly deeper tone of the same colour. Each weather also gets its own clear silhouette cue (not just a recoloured cloud). Palette only:
| Icon | Body colour | Silhouette cue |
|---|---|---|
| `wx-sun` | butter + gold | round sun with rays, no cloud |
| `wx-partly` | butter sun + cream cloud | sun half hidden behind a cloud |
| `wx-cloud` | sand / cool cream-grey | plain cloud, nothing else |
| `wx-fog` | pale sand-blue | cloud with 3 horizontal haze lines |
| `wx-rain` | soft blue (deep `#3D7590` drops) | blue cloud, slanted raindrops |
| `wx-snow` | pale blue-white | pale cloud, snowflakes |
| `wx-storm` | deep blue-lavender (deep `#7B5EA7`) | dark cloud, gold lightning bolt |
| `wx-sunrise` | butter + gold | golden half sun on horizon, rounded rays including a top centre ray, no arrow |
| `wx-sunset` | warm peach + orange | orange half sun on horizon, rounded rays including a top centre ray, no arrow |
Temperature cues in the same set: cold = blue tint, hot = peach/orange tint. All nine redo (move `wx-*` from "keep" to "redo first").

### Rule 4c — object colours stay natural and plain (user, 2026-12-03)
Do not make the app colourful. Every object uses its own plain, natural colour in a muted/desaturated tone: wood and leather = browns, shoes = brown/tan/sand, tables and benches = wood, shopping bag = kraft paper tan, plates/cups = cream/white, leaves = muted green only where the thing is really green (plants). No purple tables, green shoes, pink bags, rainbow balloons, neon. At most ONE accent colour per icon (the paw, or one small detail). This applies to travel-preference/trait icons (`scale-*`, `trait-*`, `int-*`, `diet-*`, `cat-*`, `dog-int-*`) and everything else; only weather (4b) is coloured by meaning.
Known offenders to redo: `scale-noise-1` (purple trees), `scale-noise-3` (purple table), `scale-noise-4` (balloons), `scale-noise-5` (purple megaphone), `scale-walk-*` green shoes, `cat-shopping` (pink bag), `cat-sights` (purple camera), `int-viewpoints` (purple binoculars), `scale-withpeople-*` pink boots, plus any other icon where a non-plant object is green/purple/pink.

## 9. ChatGPT prompt template (copy, fill the {…} parts)
```
Create ONE standalone PawTrip UI icon, part of one consistent set. Attach 3 existing approved icons of the same group as the style reference and match them exactly.
Style: chunky rounded dark cocoa outline (#6B4F3A), the same weight on every icon (about 3% of the width), round corners and round line ends. Flat fills only, soft muted warm colours, no gradients, no shadows, no glow, at most one small white highlight at the top-left. A clean white die-cut sticker border around the whole silhouette, the same thickness as the references.
Paw print: exactly ONE medium paw print (width about 20–25% of the icon, clearly readable as a paw with four toe pads and one main pad even at 24 px, never tiny, never dominant), blended into the object ({how: e.g. as the logo on the cup / cut-out in the plate}); only if impossible, a small badge at the bottom-right. Paw colour: {soft blue | peach | mint | lavender | apricot | sand}, from the palette only.
Palette only (objects keep their plain natural colour, rule 4c; at most one accent): cream #FFF0C4, soft blue #CDE7F0, mint #E2F3E9, peach #FDE5D8, lavender #EDE6F8, butter #FFF3B8, sand #ECE3D6, gold #FFC72C, ink #6B4F3A.
Composition: square 1024x1024, pure flat white background, icon fills 80%, centred, equal margin, nothing cropped. Front eye-level view, at most a slight tilt. One main subject plus at most one small accessory.
Faces: {no face and no people | the PawTrip Jack Russell mascot (long snout, long drop ears, white body, both sides of the head brown with a white blaze down the middle; plus the smaller Chihuahua only if several dogs: short snout, black bat ears, black patch round one eye)}.
No text, numbers, letters, extra decoration, specks or grids.
Subject: {what the icon shows}. {For a set: keep subject, size, angle and position identical to the other levels; change only {details}.}
```
Output: one icon per image; filename `{name}.png`; keep the 1024 master in `assets/icons/masters`, the 512 version in `assets/icons`.

## 10. QA checklist (every generated icon, before it goes into the app)
1. Exactly one paw print, medium (20–25% of the icon width), clearly a paw at 24 px, blended in (or a bottom-right badge if blending is impossible).
2. Paw colour matches the group table in rule 4 and comes from the palette.
3. Outline colour and weight match the references; no other outline colour.
4. White sticker border present, same thickness; flat fills, no gradient or shadow.
5. 1024 square, 80% fill, centred, nothing cropped, flat white background.
6. Front view; for sets: same subject, size, angle, position at every level.
7. Face only on dog-related icons and it is the mascot; no faces on objects.
8. Still readable at 24 px next to its neighbours (view it small on the contact sheet).
9. No text, numbers or specks.
10. Colours are plain and natural for the object (rule 4c): no purple/pink/green objects that are not really that colour; at most one accent.

## 11. Mascot change: corgi → Jack Russell (+ Chihuahua), user 2026-12-03
All dog faces/bodies in the set become the Jack Russell described in rule 7 (and the Chihuahua when several dogs appear). Affected: `dog-*`, `mood-*`, `scale-*`, `empty-*`, `trait-*`, `nav-dogs`, `ui-dog-warning`, and `nav-family`/`nav-circle`/`nav-home` where a dog appears; `logo-paw` unaffected. Do the character sheet first (both dogs, side by side for size, front/side/3-4, 6 expressions; see `docs/mascot-brief.md`), paste its "character lock" at the top of every dog-icon prompt, then redo these groups. Existing dog photos in the app are unaffected.

## 12. Where the generated images go (the pipeline)
1. The user downloads ChatGPT's results as a zip into `/Users/ivan/workplace/icons/` (outside the repo). The agent unzips it into a NEW empty folder there (e.g. `/Users/ivan/workplace/icons/<date>-<batch>/`) and works from the original 1024 px images; never from resized copies.
2. Clean (flat white background → transparent, same script as before), then save with exactly the icon's file name (`<name>.png`, e.g. `scale-alone-3.png`):
   - **1024 px master** → `pawtrip/assets/icons/masters/<name>.png`
   - **512 px UI file** → `pawtrip/assets/icons/<name>.png` (this is what the app loads)
3. A replaced icon keeps its file name, so no code change is needed. A NEW icon must also be registered in `pawtrip/src/components/ui/Icon.tsx` (`SOURCES`). A CUT icon: delete both files and its `SOURCES` entry.
4. Mascot: character sheet → `docs/mascot/character-sheet.png`; pose images → `pawtrip/assets/mascot/mascot-<name>.png` (1024 master + 512 UI), see `docs/mascot-brief.md`.
5. Before committing: run the QA checklist (§10), look at the contact sheet of the whole set (all icons side by side at small size) to check that the style is still unified, `npx tsc --noEmit`, check the screens that use them, then one commit + push (and deploy). Record the batch in `docs/AGENT_HANDOFF.md` §9.
6. When the user names icons that need rework, update this file first (the subject descriptions and any rule that changed), then the user pastes the prompt (§9) into ChatGPT.
