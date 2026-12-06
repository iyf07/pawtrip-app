# Ready-to-send icon batches (copy one whole block into ChatGPT)

## Batch 15 — 已批准的菜系与活动兴趣（2026-11-15）

用户明确确认 11 类饮食与 6 类活动，咖啡和甜点独立保留。生成 17 个独立爪爪图标：中餐、日料、韩餐、泰餐、越南菜、印度菜、意大利菜、披萨、美式餐、墨西哥菜、地中海／中东菜；市集、演出／现场音乐、手作体验、游乐园、水上活动、温泉／SPA。参考实际 `cat-food`、`int-dessert`、`cat-fun` masters，爪爪融入食物、餐具或物件。逐图提示词：[icon-batch15-prompts.json](icon-batch15-prompts.json)。图集：[icon-interests-batch15.png](icon-interests-batch15.png)。归档 `/Users/ivan/workplace/icons/batch-15-cuisines-experiences`。原图 contact sheet 全部通过完整性与风格检查；保留旧 food/fun 数据，不推断新偏好。

## Batch 14 — 早晨／午后与清静环境区分（2026-11-15）

问题：早晨与午后都使用咖啡＋太阳，难以区分；偏爱人少的咖啡杯没有表达环境氛围。更换为早晨床头闹钟（八点、爪爪轴心）、午后茶壶茶点（爪爪壶身）和清静小花园单张座椅（爪爪椅背）。使用 Batch 13 实际图像作风格参考，保留粗棕描边、暖色、白边并经过现有清理流程。逐图提示词：[icon-batch14-prompts.json](icon-batch14-prompts.json)。归档 `/Users/ivan/workplace/icons/batch-14-scale-clarity`。仅替换这三个量表图标；后续用户已确认兴趣方案，见 Batch 15。

## Batch 13 — 全站爪爪图标（2026-11-15）

用户要求覆盖全站。130 个独立图标重新生成，保留 10 个已经具有爪爪元素且风格一致的图标，共 140 个注册图标。每次使用目标原图与已批准的咖啡／徒步图标作为真实图片参考，保持粗圆棕色描边、奶油色、暖色填充、白色贴纸边；爪爪融入物件本身（鞋面、杯子、项圈、云朵、印章、按钮轮廓），避免统一贴在角落。

完整逐图提示词与参考文件：[icon-batch13-prompts.json](icon-batch13-prompts.json)。原图归档：`/Users/ivan/workplace/icons/batch-13-paw-family/raw`。透明底 1024px masters / 512px UI 图标使用现有 `clean-icons-white.py` 处理。新增 `scale-recall-1..5`、`diet-kosher`；欢迎页沿用同一套狗狗贴纸，邮箱装饰替换为爪爪便笺。

检查记录：所有原始输出均通过 contact sheet 检查，图形完整、可辨识、爪爪可见。犹太洁食使用六芒星，清真使用新月，两者独立。保存／放弃使用爪形轮廓与勾／叉，保留操作含义。最终图集见 `icon-paw-family-batch13.png`。

## Batch 12 — six travel preferences and inline actions (2026-11-15)

**Style correction:** Batch 11 lakes/dessert were rejected for not matching. Text-only style descriptions are insufficient: always attach the approved `int-hiking`, `cat-coffee`, and `scale-walk-3` masters as the style reference sheet. These actual images were supplied to built-in imagegen for Batch 12. Compare contact sheets against approved originals before integration. Morning 4/5 now mean noon/afternoon, never sunset/night. Temperature/pace/spending use human-neutral objects; no dog faces. Rebuild borders with the existing cleanup pipeline to keep white-rim thickness and visual size aligned.

21 final icons, one independent image per call. Source archive: `/Users/ivan/workplace/icons/batch-12-six-scales/`; frontend masters/UI in `pawtrip/assets/icons/masters` and `pawtrip/assets/icons`; comparison sheet in `docs/icon-style-alignment-batch12.png`. Spending level 2 was refined against level 1 to remove an inconsistent paw mark and keep the exact wallet.

### int-dessert.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. A simple small strawberry shortcake slice, muted cream and dusty pink, tiny red strawberry, on a small cream plate. Keep it as restrained, chunky and simple as the coffee reference. Replaces an overly bright detailed dessert icon.
```

### int-lakes.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. One small tranquil blue lake with two broad cream ripple lines, one small green pine at the bank, a simple low grassy shore. Muted blue and green. Same simple object-like silhouette as the hiking boot reference; no big yellow bushes, no sun, no extra landscape frame.
```

### scale-morning-4.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. A simple cream lunch plate with a tiny golden sun directly overhead; depicts starting a trip at noon (12–14), not sunset. Amber and cream.
```

### scale-morning-5.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. A simple cream tea cup with a golden afternoon sun behind it; depicts starting a trip after 14:00, daylight, not moon/night. Amber and cream.
```

### scale-temperature-1.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. One rounded thermometer with very low BLUE fluid, a chunky blue snowflake and a small scarf wrapped around its base: extremely sensitive to cold. Temperature set: fixed thermometer subject/size/angle across levels.
```

### scale-temperature-2.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. The SAME rounded thermometer with low blue fluid and a small cream scarf: slightly sensitive to cold. Temperature set: fixed thermometer subject/size/angle across levels.
```

### scale-temperature-3.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. The SAME rounded thermometer with fluid at the midpoint, a small sun and snowflake balanced on either side: adapts to both cold and heat. Temperature set: fixed thermometer subject/size/angle across levels.
```

### scale-temperature-4.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. The SAME rounded thermometer with high warm orange fluid and one sweat drop: slightly sensitive to heat. Temperature set: fixed thermometer subject/size/angle across levels.
```

### scale-temperature-5.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. The SAME rounded thermometer with very high red fluid, a small orange sun and two sweat drops: extremely sensitive to heat. Temperature set: fixed thermometer subject/size/angle across levels.
```

### scale-pace-1.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. One chunky cream itinerary card with rounded corners and a gold top clip. Only ONE large green circular stop with lots of empty cream space: extremely relaxed itinerary. Pace set: identical card shape, size and angle, no writing or digits; use only the stop dots to communicate density.
```

### scale-pace-2.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. One chunky cream itinerary card with rounded corners and a gold top clip. TWO large green circular stops connected by one short brown path: leisurely itinerary. Pace set: identical card shape, size and angle, no writing or digits; use only the stop dots to communicate density.
```

### scale-pace-3.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. One chunky cream itinerary card with rounded corners and a gold top clip. THREE large green circular stops connected by a short brown path: balanced itinerary. Pace set: identical card shape, size and angle, no writing or digits; use only the stop dots to communicate density.
```

### scale-pace-4.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. One chunky cream itinerary card with rounded corners and a gold top clip. FOUR large green circular stops connected by a brown winding path: full itinerary. Pace set: identical card shape, size and angle, no writing or digits; use only the stop dots to communicate density.
```

### scale-pace-5.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. One chunky cream itinerary card with rounded corners and a gold top clip. FIVE large green circular stops connected by a brown winding path, one small golden lightning badge: packed itinerary. Pace set: identical card shape, size and angle, no writing or digits; use only the stop dots to communicate density.
```

### scale-spending-1.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. One chunky muted brown travel wallet with a cream inner lining, simple gold snap and ONE small gold coin beside it: very frugal travel. Spending set: same wallet subject, size, angle and position at all five levels; vary coin count and small badge only, no currency letters or text.
```

### scale-spending-2.png

Final refinement (reference image: the approved generated scale-spending-1):

```text
Edit this exact icon for level 2 of the same scale. Preserve wallet, its shape, angle, brown/cream colors, outline thickness, gold snap, white highlights, white sticker rim, and canvas placement exactly. Change only the single gold coin to TWO stacked gold coins in exactly the same position. No paw print or new mark on wallet, no text, no extra objects, no shadow. Flat pure white background. One complete square standalone icon.
```


```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. One chunky muted brown travel wallet with a cream inner lining, simple gold snap and TWO small stacked gold coins beside it: economical travel. Spending set: same wallet subject, size, angle and position at all five levels; vary coin count and small badge only, no currency letters or text.
```

### scale-spending-3.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. One chunky muted brown travel wallet with a cream inner lining, simple gold snap and THREE stacked gold coins beside it: comfortable travel. Spending set: same wallet subject, size, angle and position at all five levels; vary coin count and small badge only, no currency letters or text.
```

### scale-spending-4.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. One chunky muted brown travel wallet with a cream inner lining, simple gold snap and FOUR stacked gold coins beside it, small cream sparkle: premium travel. Spending set: same wallet subject, size, angle and position at all five levels; vary coin count and small badge only, no currency letters or text.
```

### scale-spending-5.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. One chunky muted brown travel wallet with a cream inner lining, simple gold snap and FIVE stacked gold coins beside it and one small golden crown: luxury travel. Spending set: same wallet subject, size, angle and position at all five levels; vary coin count and small badge only, no currency letters or text.
```

### ui-save.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. One chunky dark-green check mark inside a soft pale-green round badge, gold rim detail. Save/confirm control, unmistakable check mark, clean simple readable 24px.
```

### ui-discard.png

```text
Create ONE standalone PawTrip UI sticker icon as part of the exact EXISTING family shown in the attached reference images. Treat those images as the style reference sheet: match their thick rounded dark cocoa outline, creamy whites, gently shaded flat fills, muted warm palette, little white highlight, clean white die-cut rim, softly chubby silhouette and visual density exactly. No new art direction. Same outline weight and rim-to-object ratio as the references. Center complete subject in square 1024x1024 canvas, 80% fill, equal whitespace, nothing cropped. Pure flat WHITE background for the existing cleanup pipeline. No text, numerals, labels, realistic texture, shadows, glow, extra decorative blobs, specks or grids. No dog or human faces. One chunky dark-brown diagonal X inside a soft cream round badge, muted dusty-rose rim detail. Discard/cancel control, unmistakable X, clean simple readable 24px.
```


## Batch 11 — lakes and desserts (2026-11-15)

Generated with the built-in imagegen tool, one image per call. Transparent originals were composited onto white for the existing clean-icons-white pipeline; inspected and cleaned to rebuild crisp sticker borders. Sources archived at `/Users/ivan/workplace/icons/batch-11-interests/`; masters and UI assets at `pawtrip/assets/icons/{masters/,}int-{lakes,dessert}.png`.

### int-lakes.png

```text
Use case: stylized-concept. Asset type: PawTrip UI sticker icon, one complete icon only in one square 1024x1024 PNG. Cute chubby rounded die-cut sticker. Thick even dark brown #4A3628 outline, rounded corners/caps, flat fills at most 2 tones, tiny upper-left glossy white stripe and dot, thick crisp white sticker border. Warm gold #FFC72C, cream #FFF4D6, white with subject accent. No drop shadow, glow, texture, realistic shading, text or letters. Centered, fills 80%, equal margins, no crop, no grid. Genuine transparent background. A calm sky-blue #3D7590 oval lake with two chunky ripple lines and a small green reed clump on one bank. Readable at 24px. No mountains, no boat, no beach palm.
```

### int-dessert.png

```text
Use case: stylized-concept. Asset type: PawTrip UI sticker icon, one complete icon only in one square 1024x1024 PNG. Cute chubby rounded die-cut sticker. Thick even dark brown #4A3628 outline, rounded corners/caps, flat fills at most 2 tones, tiny upper-left glossy white stripe and dot, thick crisp white sticker border. Warm gold #FFC72C, cream #FFF4D6, white with subject accent. No drop shadow, glow, texture, realistic shading, text or letters. Centered, fills 80%, equal margins, no crop, no grid. Genuine transparent background. One chubby slice of strawberry shortcake on a tiny cream plate, pale pink cream layers, red strawberry on top. Readable at 24px. No cup, coffee, lettering.
```


Each block is **self-contained**: it carries the style, the one-icon-per-file rule and the file names, so you just paste it and send.
Use a new chat for the first batch and **attach the approved icons** (`pawtrip/assets/icons/masters/*.png`, all 8 `logo`/`nav`/`tab` icons + the
7 `cat-*` ones) so the style stays identical; stay in the **same chat** for the next batches. Put the finished ZIP in `/Users/ivan/workplace/icons/`.


## Batch 3 — controls (camera and pencil first)

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

Icons (create exactly these files):
1) file "ui-camera.png" — a cute chubby camera with a big round lens, a small flash and a tiny paw print on the front (the photo button on avatars and dog photos; must read at 24 px) — accent gold #FFC72C — must NOT be a phone, a cup
2) file "ui-pencil.png" — a cute chubby pencil, slightly tilted, yellow body, pink eraser, small brown tip (the "edit" button next to the username) — accent gold — must NOT be a pen with a cap, a brush
3) file "ui-trash.png" — a rounded trash bin with a lid and two small vertical grooves (delete) — accent red #B42318
4) file "ui-archive.png" — an open-top storage box with a small downward arrow above it (archive) — accent gray-brown #8F806F
5) file "ui-copy.png" — two overlapping rounded squares, the front one filled (copy) — accent gray-blue #3D7590
6) file "ui-share.png" — a rounded square box with a bold arrow leaving it to the upper right (share) — accent blue #3D7590
7) file "ui-invite.png" — a friendly person bust (round head and shoulders, gender-neutral) with a small round plus badge (invite a friend) — accent gold
8) file "ui-key.png" — a chubby key whose head is shaped like a paw print (join with a code) — accent gold
9) file "ui-zoom.png" — a chubby magnifying glass with a round lens and a short handle (zoom) — accent gray-blue #3D7590
```


## Batch 4 — interests, plus the two redos

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

Icons (create exactly these files):
1) file "cat-food.png" — a round plate seen from above with a fork on the left and a knife on the right (food) — accent orange #D9702E — must NOT be a cup, a bowl
2) file "cat-sights.png" — a compact camera with a round lens, a small flash and a viewfinder bump (sights) — accent purple #7B5EA7 — must NOT be a cup, a phone
3) file "int-beaches.png" — a small palm tree on a sand island with a wave (beaches) — accent sky blue #3D7590
4) file "int-camping.png" — a camping tent with an open door and a small flag (camping) — accent green #3E8E57
5) file "int-wildlife.png" — a friendly deer head with two antlers (wildlife) — accent brown #8B5A3C — must NOT be a dog, a horse
6) file "int-museums.png" — a classic building with three columns and a triangular roof (museums) — accent beige #D9B779
7) file "int-viewpoints.png" — a pair of binoculars (viewpoints) — accent purple #7B5EA7
8) file "int-breweries.png" — a beer mug with a foamy top and a handle (breweries) — accent amber #E0A100 — must NOT be a wine glass
9) file "int-hiking.png" — a chubby hiking boot with laces and a small sole (hiking) — accent green #3E8E57
```


## Batch 5 — weather

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

Icons (create exactly these files):
1) file "wx-sun.png" — a round sun with short rounded rays (sunny) — accent gold #FFC72C
2) file "wx-partly.png" — a sun partly behind a puffy cloud (partly cloudy) — accent gold and white
3) file "wx-cloud.png" — one puffy cloud (cloudy) — accent white and light gray-blue
4) file "wx-rain.png" — a puffy cloud with three rain drops (rain) — accent sky blue #3D7590
5) file "wx-storm.png" — a puffy dark cloud with a lightning bolt (thunderstorm) — accent gray-blue and gold
6) file "wx-snow.png" — a puffy cloud with three snowflakes (snow) — accent light blue and white
7) file "wx-fog.png" — a puffy cloud with three horizontal rounded lines below it (fog) — accent light gray-blue
8) file "wx-sunrise.png" — a half sun on a horizon line with a small up arrow (sunrise) — accent gold and orange
9) file "wx-sunset.png" — a half sun on a horizon line with a small down arrow (sunset) — accent orange and purple
```


## Batch 6 — map pins and dog arrangements

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

Icons (create exactly these files):
1) file "pin-stop.png" — an empty round map pin (teardrop pin with a big empty circle in the middle, we add the number ourselves) — accent gold #FFC72C
2) file "pin-stay.png" — a map pin with a small house inside (stay) — accent blue #3D7590
3) file "pin-idea.png" — a map pin with a small light bulb inside (idea) — accent amber #E0A100
4) file "dog-with.png" — a happy dog face with a tiny paw print beside it (the dog goes along) — accent gold
5) file "dog-sitter.png" — a dog face next to a small friendly person bust (the dog is with a sitter) — accent blue
6) file "dog-alone.png" — a small house with a dog face in the window (the dog stays home alone) — accent brown
7) file "dog-tbd.png" — a dog face with a question mark bubble (undecided) — accent gray-brown
8) file "ui-warning.png" — a rounded triangle with an exclamation mark (warning) — accent orange #D9702E
9) file "ui-dog-warning.png" — a dog face with a small warning triangle (dog warning) — accent orange #D9702E
```


## Batch 7 — moods, dog traits and small UI

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

Icons (create exactly these files):
1) file "mood-yay.png" — a happy dog face with a big smile (mood: great) — accent gold
2) file "mood-ok.png" — a calm dog face with a small neutral mouth (mood: ok) — accent gold
3) file "mood-meh.png" — a worried dog face with droopy ears (mood: not great) — accent gold
4) file "trait-runner.png" — a running dog with small motion lines (lets go and runs away) — accent amber
5) file "trait-recall.png" — a dog with a small heart above it (comes back when called) — accent pink #C2477F
6) file "ui-crown.png" — a chubby crown with three round tips (trip leader) — accent gold #FFC72C
7) file "ui-chat.png" — a rounded speech bubble with three small dots (feedback and comments) — accent gold
8) file "ui-clock.png" — a round clock face with two hands (time) — accent brown #8B5A3C
9) file "ui-note.png" — a small notepad with a folded corner and two lines (notes) — accent yellow #FBF0CF and gold
```


## Batch 8 — dietary needs

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

Icons (create exactly these files):
1) file "diet-vegetarian.png" — a single green leaf (vegetarian) — accent green #3E8E57
2) file "diet-vegan.png" — a small sprout growing inside a heart (vegan) — accent green #3E8E57
3) file "diet-glutenfree.png" — a wheat ear crossed by a bold diagonal slash (gluten-free) — accent amber #E0A100
4) file "diet-dairyfree.png" — a milk bottle crossed by a bold diagonal slash (dairy-free) — accent light blue #3D7590
5) file "diet-nutallergy.png" — a peanut crossed by a bold diagonal slash (nut allergy) — accent brown #8B5A3C
6) file "diet-halal.png" — a crescent moon with a small star (halal) — accent green #3E8E57
7) file "diet-kosher.png" — a simple six-pointed star outline made of chunky lines (kosher) — accent blue #3D7590
```


## Batch 9 — empty-state illustrations (larger, more detail allowed)

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (a little more detail is allowed for these larger illustrations, but keep the same outline thickness, white sticker border and chubby sticker style).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

Icons (create exactly these files):
1) file "empty-trips.png" — a happy dog standing next to a suitcase (no trips yet) — accent gold and brown
2) file "empty-map.png" — a dog looking at an open map with a small pin (no places yet) — accent green and gold
3) file "empty-day.png" — a dog sleeping curled up next to a small calendar page (empty day) — accent blue and gold
4) file "empty-offline.png" — a confused dog with a small broken signal antenna (could not load) — accent gray-blue and gold
```

## Batch 8b — redo kosher (the first one came out cut in half)

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

Icons (create exactly these files):
1) file "diet-kosher.png" — a simple six-pointed star (two overlapping triangles) made of chunky lines, with a small cream hexagon in the middle (kosher) — accent blue #3D7590 — the WHOLE star must be fully inside the image, centered, nothing cut off on any side
```

## Batch 10 — scale icons (45 icons). SEND ONE PROMPT PER QUESTION (9 prompts x 5 icons)

The first attempt (all 45 in one request) came back as broken tiles: every file was a small piece cut out of a larger sheet. So send the 9 prompts below one at a time,
each in the same chat, and wait for the ZIP of 5 before sending the next. Put the ZIPs in `/Users/ivan/workplace/icons/` (or the Desktop) and tell me.
If a file again shows only a piece of an icon, answer: "Each file must be ONE complete icon on its own 1024x1024 canvas; do not crop from a sheet. Regenerate."

### Batch 10a — walking: how far can you walk?

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

GROUPS: the 5 icons of one question are ONE SET (same subject, same size, same angle, only the state changes from level 1 to level 5), and
the dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Person sets show no people
faces. Keep each set instantly readable at 28 px and easy to tell apart from its neighbours in the set.

SET RULE: the 5 icons are ONE SET: same subject, same size, same angle; only the state changes from level 1 to level 5. The dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Each icon is ONE complete picture that fits fully inside its own square image: nothing cropped, no part of another icon, no sheet, no grid.

Icons (create exactly these 5 files):
1) file "scale-walk-1.png" — a small round stool with a soft cushion (sitting, no walking) — level 1 of 5 — accent green #3E8E57
2) file "scale-walk-2.png" — a casual flat shoe — level 2 of 5 — accent green #3E8E57
3) file "scale-walk-3.png" — a sporty sneaker — level 3 of 5 — accent green #3E8E57
4) file "scale-walk-4.png" — a chunky hiking boot with laces — level 4 of 5 — accent green #3E8E57
5) file "scale-walk-5.png" — a big hiking boot standing on a mountain peak with a tiny flag — level 5 of 5 — accent green #3E8E57
```

### Batch 10b — quiet or lively?

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

GROUPS: the 5 icons of one question are ONE SET (same subject, same size, same angle, only the state changes from level 1 to level 5), and
the dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Person sets show no people
faces. Keep each set instantly readable at 28 px and easy to tell apart from its neighbours in the set.

SET RULE: the 5 icons are ONE SET: same subject, same size, same angle; only the state changes from level 1 to level 5. The dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Each icon is ONE complete picture that fits fully inside its own square image: nothing cropped, no part of another icon, no sheet, no grid.

Icons (create exactly these 5 files):
6) file "scale-noise-1.png" — a small quiet pine forest of three chunky trees — level 1 of 5 — accent purple #7B5EA7
7) file "scale-noise-2.png" — a steaming tea cup — level 2 of 5 — accent purple #7B5EA7
8) file "scale-noise-3.png" — a small cafe table with two drinks — level 3 of 5 — accent purple #7B5EA7
9) file "scale-noise-4.png" — a bunch of party balloons with confetti — level 4 of 5 — accent purple #7B5EA7
10) file "scale-noise-5.png" — a megaphone with music notes — level 5 of 5 — accent purple #7B5EA7
```

### Batch 10c — early bird or night owl?

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

GROUPS: the 5 icons of one question are ONE SET (same subject, same size, same angle, only the state changes from level 1 to level 5), and
the dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Person sets show no people
faces. Keep each set instantly readable at 28 px and easy to tell apart from its neighbours in the set.

SET RULE: the 5 icons are ONE SET: same subject, same size, same angle; only the state changes from level 1 to level 5. The dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Each icon is ONE complete picture that fits fully inside its own square image: nothing cropped, no part of another icon, no sheet, no grid.

Icons (create exactly these 5 files):
11) file "scale-morning-1.png" — a big sun just rising over a horizon line (sunrise, clearly bigger and simpler than a weather icon) — level 1 of 5 — accent amber #E0A100
12) file "scale-morning-2.png" — a morning coffee cup with a small sun behind it — level 2 of 5 — accent amber #E0A100
13) file "scale-morning-3.png" — a bright sun high in the middle of a blue sky — level 3 of 5 — accent amber #E0A100
14) file "scale-morning-4.png" — an orange evening sky with the sun setting behind a hill and a small cloud — level 4 of 5 — accent amber #E0A100
15) file "scale-morning-5.png" — a crescent moon with three stars — level 5 of 5 — accent amber #E0A100
```

### Batch 10d — dog energy

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

GROUPS: the 5 icons of one question are ONE SET (same subject, same size, same angle, only the state changes from level 1 to level 5), and
the dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Person sets show no people
faces. Keep each set instantly readable at 28 px and easy to tell apart from its neighbours in the set.

SET RULE: the 5 icons are ONE SET: same subject, same size, same angle; only the state changes from level 1 to level 5. The dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Each icon is ONE complete picture that fits fully inside its own square image: nothing cropped, no part of another icon, no sheet, no grid.

Icons (create exactly these 5 files):
16) file "scale-energy-1.png" — an empty red battery with a sleeping dog face on it, closed eyes — level 1 of 5 — accent gold #FFC72C
17) file "scale-energy-2.png" — a low battery (one bar) with a dog face yawning — level 2 of 5 — accent gold #FFC72C
18) file "scale-energy-3.png" — a half-full battery (two bars) with a calm dog face — level 3 of 5 — accent gold #FFC72C
19) file "scale-energy-4.png" — a nearly full battery (four bars) with a happy dog face and perked ears — level 4 of 5 — accent gold #FFC72C
20) file "scale-energy-5.png" — a full battery with a lightning bolt and an excited dog face, bouncing — level 5 of 5 — accent gold #FFC72C
```

### Batch 10e — dog: afraid of cold or heat

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

GROUPS: the 5 icons of one question are ONE SET (same subject, same size, same angle, only the state changes from level 1 to level 5), and
the dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Person sets show no people
faces. Keep each set instantly readable at 28 px and easy to tell apart from its neighbours in the set.

SET RULE: the 5 icons are ONE SET: same subject, same size, same angle; only the state changes from level 1 to level 5. The dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Each icon is ONE complete picture that fits fully inside its own square image: nothing cropped, no part of another icon, no sheet, no grid.

Icons (create exactly these 5 files):
21) file "scale-temp-1.png" — a dog frozen like an ice pop with icicles on its head, shivering — level 1 of 5 — accent sky blue #3D7590
22) file "scale-temp-2.png" — a dog wearing a scarf, slightly shivering — level 2 of 5 — accent sky blue #3D7590
23) file "scale-temp-3.png" — a comfy dog sitting next to a small thermometer in the middle — level 3 of 5 — accent sky blue #3D7590
24) file "scale-temp-4.png" — a panting dog with a sweat drop — level 4 of 5 — accent sky blue #3D7590
25) file "scale-temp-5.png" — a dog melting into a puddle under a big hot sun — level 5 of 5 — accent sky blue #3D7590
```

### Batch 10f — dog with other dogs

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

GROUPS: the 5 icons of one question are ONE SET (same subject, same size, same angle, only the state changes from level 1 to level 5), and
the dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Person sets show no people
faces. Keep each set instantly readable at 28 px and easy to tell apart from its neighbours in the set.

SET RULE: the 5 icons are ONE SET: same subject, same size, same angle; only the state changes from level 1 to level 5. The dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Each icon is ONE complete picture that fits fully inside its own square image: nothing cropped, no part of another icon, no sheet, no grid.

Icons (create exactly these 5 files):
26) file "scale-withdogs-1.png" — a dog hiding behind a bush, trembling — level 1 of 5 — accent orange #D9702E
27) file "scale-withdogs-2.png" — a shy dog peeking out from the side while a small dog stands far away — level 2 of 5 — accent orange #D9702E
28) file "scale-withdogs-3.png" — a dog with a thinking bubble (dots) above its head — level 3 of 5 — accent orange #D9702E
29) file "scale-withdogs-4.png" — two dogs sniffing each other happily with a small heart — level 4 of 5 — accent orange #D9702E
30) file "scale-withdogs-5.png" — three dogs together at a party with confetti — level 5 of 5 — accent orange #D9702E
```

### Batch 10g — dog with people

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

GROUPS: the 5 icons of one question are ONE SET (same subject, same size, same angle, only the state changes from level 1 to level 5), and
the dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Person sets show no people
faces. Keep each set instantly readable at 28 px and easy to tell apart from its neighbours in the set.

SET RULE: the 5 icons are ONE SET: same subject, same size, same angle; only the state changes from level 1 to level 5. The dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Each icon is ONE complete picture that fits fully inside its own square image: nothing cropped, no part of another icon, no sheet, no grid.

Icons (create exactly these 5 files):
31) file "scale-withpeople-1.png" — a dog hiding behind a person's legs (only legs of a person) — level 1 of 5 — accent pink #E07A9A
32) file "scale-withpeople-2.png" — a dog peeking from behind a person's leg, shy — level 2 of 5 — accent pink #E07A9A
33) file "scale-withpeople-3.png" — a dog politely nodding next to a small waving hand — level 3 of 5 — accent pink #E07A9A
34) file "scale-withpeople-4.png" — a dog looking up with a hand petting its head — level 4 of 5 — accent pink #E07A9A
35) file "scale-withpeople-5.png" — a dog jumping up to hug a person with hearts (person shown only as arms) — level 5 of 5 — accent pink #E07A9A
```

### Batch 10h — dog alone in the hotel

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

GROUPS: the 5 icons of one question are ONE SET (same subject, same size, same angle, only the state changes from level 1 to level 5), and
the dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Person sets show no people
faces. Keep each set instantly readable at 28 px and easy to tell apart from its neighbours in the set.

SET RULE: the 5 icons are ONE SET: same subject, same size, same angle; only the state changes from level 1 to level 5. The dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Each icon is ONE complete picture that fits fully inside its own square image: nothing cropped, no part of another icon, no sheet, no grid.

Icons (create exactly these 5 files):
36) file "scale-alone-1.png" — a dog howling at a closed door with music notes — level 1 of 5 — accent gray-blue #3D7590
37) file "scale-alone-2.png" — a dog sitting by a door with a small tear — level 2 of 5 — accent gray-blue #3D7590
38) file "scale-alone-3.png" — a dog lying beside a bed with a small clock — level 3 of 5 — accent gray-blue #3D7590
39) file "scale-alone-4.png" — a dog sleeping quietly on a hotel bed with zzz — level 4 of 5 — accent gray-blue #3D7590
40) file "scale-alone-5.png" — a dog with a golden halo sitting calmly like an angel — level 5 of 5 — accent gray-blue #3D7590
```

### Batch 10i — dog in the car

```
You are designing icons for a dog-friendly group trip planner app called PawTrip. Every icon must match the app's EXISTING icon
style exactly (use the approved icons I attach as the reference; the style in words:)
STYLE: cute die-cut sticker icon. One chubby, rounded, friendly object, centered. A thick, even, dark-brown (#4A3628) outline with
rounded corners and rounded line caps (the same line thickness on every icon). Flat color fills with at most 2 tones plus a small
glossy white highlight (a short curved stripe and a tiny dot) on the upper-left of the main shape. A thick, clean, crisp white
sticker border around the whole silhouette (the same thickness on every icon). Warm palette: gold #FFC72C and amber, dark brown
#4A3628, cream #FFF4D6, white; plus the accent color given per icon. Slightly chubby proportions, light from the top-left. NO drop
shadow, NO glow, NO gradients other than the subtle tone shift, NO textures, NO realistic shading, NO text or letters, NO thin
hairline details (chunky shapes only, readable at 24 px).
FILES (very important): create EACH icon below as its OWN SEPARATE image file, never a sheet or a grid. One icon per image. Each
image is square 1024x1024 with a perfectly flat pure white (#FFFFFF) background (no checkerboard, no noise, no shadow, no gradient
on the background), the icon centered and filling about 80% of the image with equal empty margin on every side, nothing cut off, no
stray specks. Use exactly the file names given. Deliver ALL files together as ONE downloadable ZIP containing only those PNGs.
CONSISTENCY: match the existing icons' outline thickness, white border thickness, highlight style, level of detail and visual size
exactly, so all icons look like one family. People and avatars are gender-neutral. Do not ask me questions; just generate.

GROUPS: the 5 icons of one question are ONE SET (same subject, same size, same angle, only the state changes from level 1 to level 5), and
the dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Person sets show no people
faces. Keep each set instantly readable at 28 px and easy to tell apart from its neighbours in the set.

SET RULE: the 5 icons are ONE SET: same subject, same size, same angle; only the state changes from level 1 to level 5. The dog sets use the SAME friendly dog face and fur colors in every icon (cream face, golden-orange ears and patch). Each icon is ONE complete picture that fits fully inside its own square image: nothing cropped, no part of another icon, no sheet, no grid.

Icons (create exactly these 5 files):
41) file "scale-car-1.png" — a green-faced carsick dog with swirly eyes — level 1 of 5 — accent green #3E8E57
42) file "scale-car-2.png" — a dog on a car seat with a seat belt, gritting its teeth — level 2 of 5 — accent green #3E8E57
43) file "scale-car-3.png" — a dog sitting calmly in a car — level 3 of 5 — accent green #3E8E57
44) file "scale-car-4.png" — a happy dog looking out of a car window — level 4 of 5 — accent green #3E8E57
45) file "scale-car-5.png" — a dog wearing sunglasses in the front passenger seat — level 5 of 5 — accent green #3E8E57
```

## Batch 16 — dog interests (2026-11-16)
Built-in image_gen generated two separate transparent PNGs using approved scale-recall-1 and trait-runner as style references (not a sheet). dog-int-swimming: cream/gold dog paddling in blue waves, no boat. dog-int-fetch: same dog chasing a visible golden tennis ball. Both include paw-shaped collar charms, thick cocoa outlines, white sticker rims, glossy upper-left highlights; no text/shadows. UI files 512px, masters 1024px, archived in /Users/ivan/workplace/icons/batch-16-dog-interests. Remaining eleven dog activity icons reuse distinct approved paw-family assets.
Prompt: Create one new PawTrip icon, one complete square picture; supplied images are STYLE REFERENCES only. Match chubby cream dog, golden orange ears/head patch, cocoa #4A3628 thick uniform rounded outline, cream #FFF4D6, gold #FFC72C, tiny glossy white highlight, thick crisp white sticker rim. Flat colors, no realistic shading, shadow or text. Integrated golden paw collar charm. Centered 80% silhouette, equal margin, transparent PNG. Subject A: happy dog swimming with front paws paddling in small blue waves, head/upper body above water, no boat/life ring. Subject B: happy dog chasing a prominent round golden tennis ball beside raised front paws, playful running pose, no leash.

## Batch 17 — empty discovery (2026-11-16)
Built-in image_gen, one transparent PNG; reference scale-recall-1 and trait-runner. Prompt: cute cream and golden-eared dog gazing at a small gold question mark, paw collar charm, thick cocoa outline and white sticker rim, flat warm colors and highlights, centered with no words or shadow. UI empty-discover.png 512px; master 1024px; used for empty interests and dietary profile.

## Batch 18 — notification bell (2026-11-17)
Needed for the nav notification entry (`nav-notifications`; currently a placeholder using `ui-invite.png`). One icon, file `nav-notifications.png`.
Prompt (self-contained): Create ONE icon for a dog travel app, a single complete square 1024x1024 picture on a flat pure white (#FFFFFF) background, icon centered filling about 80% with equal margin, nothing cut off. Style: cute glossy sticker, thick uniform rounded dark-cocoa (#4A3628) outline, thick crisp white sticker border, flat warm colors (golden yellow #FFC72C bell body, cream #FFF4D6 details) with one tiny glossy white highlight at the upper left, chubby proportions, no drop shadow, no glow, no text, no thin hairlines, readable at 28 px. Subject: a chubby golden notification bell with a small cream paw print on its front and a small round clapper below. Deliver as one PNG file named "nav-notifications.png".
After delivery: clean with `scripts/clean-icons-white.py` (master 1024 + UI 512), point `nav-notifications` in `Icon.tsx` to it.

## Batch 19 — family (2026-11-17)
Needed for the family tab (bottom tab bar on the friends page, empty family state). One icon, file `nav-family.png`; currently a placeholder (`nav-profile.png`, registered as `nav-family` in `Icon.tsx`).
Prompt (self-contained): Create ONE icon for a dog travel app, a single complete square 1024x1024 picture on a flat pure white (#FFFFFF) background, icon centered filling about 80% with equal margin, nothing cut off. Style: cute glossy sticker, thick uniform rounded dark-cocoa (#4A3628) outline, thick crisp white sticker border, flat warm colors (golden yellow #FFC72C bodies, cream #FFF4D6 details), one tiny glossy white highlight at the upper left of each head, chubby proportions, no drop shadow, no glow, no text, no thin hairlines, readable at 28 px. Subject: a family of three faceless gender-neutral golden figures standing close together (two bigger ones and one small child in the middle, round heads, no faces) with a small chubby cream dog with golden ears sitting in front of them, and a small cream paw print on the chest of one figure. Deliver as one PNG file named "nav-family.png".
After delivery: clean with `scripts/clean-icons-white.py` (master 1024 + UI 512 into `assets/icons`), point `'nav-family'` in `src/components/ui/Icon.tsx` to the new file.

## Batch 20 — family admin badge (2026-11-17)
Shown next to the admin in the family member list (`nav-admin`, 28 px); currently the placeholder `ui-crown.png`. One icon, file `nav-admin.png`.
Prompt (self-contained): Create ONE icon for a dog travel app, a single complete square 1024x1024 picture on a flat pure white (#FFFFFF) background, icon centered filling about 80% with equal margin, nothing cut off. Style: cute glossy sticker, thick uniform rounded dark-cocoa (#4A3628) outline, thick crisp white sticker border, flat warm colors (golden yellow #FFC72C, cream #FFF4D6), one tiny glossy white highlight at the upper left, chubby proportions, no drop shadow, no glow, no text, no thin hairlines, readable at 24 px. Subject: a chubby golden shield-shaped badge with a small cream paw print in the middle and a tiny golden star above the paw, meaning "family admin"; it must look clearly different from a crown, a trophy and the other paw icons. Deliver as one PNG file named "nav-admin.png".
After delivery: clean with `scripts/clean-icons-white.py` (master 1024 + UI 512 into `assets/icons`), point `'nav-admin'` in `src/components/ui/Icon.tsx` to the new file.

## Batch 21 — friend relationship icons (2026-11-17)
One icon per relationship label in the friend page 关系 tab (`rel-<key>.png`, shown on each relation chip and in the request notifications, 28 px). Generate each as ONE separate image. Common prompt prefix for every one: "Create ONE icon for a dog travel app, a single complete square 1024x1024 picture on a flat pure white (#FFFFFF) background, icon centered filling about 80% with equal margin, nothing cut off. Style: cute glossy sticker, thick uniform rounded dark-cocoa (#4A3628) outline, thick crisp white sticker border, flat warm colors (golden yellow #FFC72C, cream #FFF4D6, soft blue #BFE3F5, blush #FFC9D4), one tiny glossy white highlight at the upper left, chubby proportions, no drop shadow, no glow, no text, no thin hairlines, readable at 28 px. Subject: " + the line below + ". Deliver as one PNG file named \"<file>\"."
- `rel-brother.png` (兄弟): two chubby cartoon boys side by side, one arm over the other's shoulder.
- `rel-sister.png` (姐妹): two chubby cartoon girls side by side with matching hair bows, holding hands.
- `rel-bestie.png` (闺蜜): two chubby cartoon girls cheek to cheek taking a selfie, tiny heart above.
- `rel-pal.png` (死党): two chubby cartoon friends bumping fists, tiny sparkle between the fists.
- `rel-lover.png` (情侣): two chubby cartoon people facing each other with one big heart between them.
- `rel-spouse.png` (夫妻): two matching golden rings linked together with a tiny heart above.
- `rel-family.png` (家人): a chubby cartoon house with a heart on the door and two small figures in the window.
- `rel-classmate.png` (同学): a chubby cartoon backpack with a pencil and a book peeking out.
- `rel-colleague.png` (同事): a chubby cartoon briefcase with a small id badge hanging on the handle.
- `rel-neighbor.png` (邻居): two chubby cartoon houses side by side with a tiny fence and a wave between them.
After delivery: clean each with `scripts/clean-icons-white.py` (master 1024 + UI 512 into `assets/icons`), register `rel-<key>` in `src/components/ui/Icon.tsx`, and show it on the relation Chips in `FriendSheet.tsx` and in `NotificationBell.tsx`.
# 2026-11-19 — independent stay, level 5 (v2)

`scale-alone-5`: a quiet dog bed and folded paw-print blanket, without a character, halo, angel or wings. Generated against `docs/icon-redesign/style-study-draft.png` in the approved flat pastel style. Transparent 1024px master and 512px UI asset replace the previous halo icon. Other levels have not yet been redesigned.

# 2026-11-19 — travel categories (v2)

`cat-outdoors`, `cat-food`, `cat-coffee`, `cat-sights`, `cat-shopping`, `cat-fun`, `cat-drinks`, `cat-stay`, `cat-transit`: generated individually from the approved style study, transparent background, paw integrated into the subject. Normalized to a common optical box, with 1024px masters and 512px UI files.

# 2026-11-19 — weather (v2)

`wx-sun`, `wx-partly`, `wx-cloud`, `wx-fog`, `wx-rain`, `wx-snow`, `wx-storm`, `wx-sunrise`, `wx-sunset`: generated individually against the approved study, paw integrated into the weather shape, normalized transparent masters and UI PNGs.

# 2026-11-19 — integrated-paw actions, batch 1

`ui-camera`, `ui-pencil`, `ui-trash`, `ui-copy`, `ui-share`, `ui-key`, `ui-note`: generated individually from the mono-line study with the paw integrated into the main object. Transparent masters and 512px UI PNGs; render tinted to the active theme. The generated line drawings occupied only a small part of the originals, so they were scaled to the common icon canvas; source detail is lower resolution than the 1024px output.

# 2026-11-19 — cuisine interests (v2)

`int-chinese`, `int-japanese`, `int-korean`, `int-thai`, `int-vietnamese`, `int-indian`, `int-italian`, `int-pizza`, `int-american`, `int-mexican`, `int-mediterranean`: individual transparent illustrations with integrated paw patterns, normalized to consistent 1024px masters and 512px UI assets.

# 2026-11-19 — human scales and dietary needs (v2)

Thirty `scale-{morning,noise,walk,temperature,pace,spending}-{1..5}` images and seven `diet-*` images use integrated paw details. Five levels retain ordered meanings. Dietary symbols are shown alongside their existing labels. Transparent 1024px masters and 512px UI assets.

# 2026-11-19 — outdoor and activity interests (v2)

Fifteen `int-*` assets for outdoors, sights, activities, dessert and breweries were regenerated with integrated paws; transparent 1024px masters and 512px UI files.

# 2026-11-19 — controls and empty states (local work in progress)

`ui-archive`, `ui-clock`, `ui-chat`, `ui-zoom`, `ui-warning`, `ui-crown`, `nav-settings`, `nav-notifications`, `tab-plan`, `tab-ideas`, `tab-members`: monochrome integrated-paw line artwork with theme tint. `nav-admin` is a distinct shield. `empty-interest` and `empty-diet` use a paw-cutout notebook and paw plate; wired into person and dog trait blocks. Transparent 1024px masters and 512px UI assets.

Also prepared `nav-trips`, six `dog-*` assets and `trait-recall` / `trait-runner`, using integrated paws.

Dog scales: `scale-{energy,temp,withdogs,withpeople,alone,car,recall}-{1..5}`. Energy uses an integrated paw battery; `temp` reuses the human temperature set; independent-stay uses doors/beds with no dog, halo or angel. Recall uses leash, fence and return-whistle concepts. `nav-home`, `nav-family`, `nav-profile`, `pin-{stop,stay,idea}`, `ui-{save,discard,invite,dog-warning}` are included.

# 2026-11-19 — circle navigation

`nav-circle`: coloured connected-people circle with a central paw, generated against `nav-home` and `nav-trips`, with transparent 1024px master and 512px UI asset. Used in desktop and mobile navigation.
# 2026-12-03 — weather, first small batch

`wx-sun`, `wx-partly`, `wx-cloud`, `wx-fog`, `wx-rain`: generated one at a time against existing weather references and accepted new icons. Exactly one integrated four-toed paw, approximately 20–25% of each icon; weather-coloured bodies and cocoa outline with white sticker border. Originals: `/Users/ivan/workplace/icons/2026-12-03-weather-medium/`; project 1024px masters and 512px UI assets cleaned with `scripts/clean-icons-white.py`. Reviewed at 24px and 48px alongside the other weather icons. `wx-snow`, `wx-storm`, `wx-sunrise`, `wx-sunset` remain to redo.

# 2026-12-03 — weather, second small batch

`wx-snow`, `wx-storm`, `wx-sunrise`, `wx-sunset` generated sequentially against the approved weather references. One medium integrated four-toed paw per icon, matched rounded cocoa outline, white sticker border and weather-specific fills. Originals stored beside the first batch; cleaned 1024px masters and 512px UI assets. All nine compared at 24px and 48px.


### 2026-12-05 — Premium v2 action icons
Files: `ui-pencil`, `ui-camera`, `ui-copy`, `ui-share`, `ui-clock`, `ui-note`, `ui-chat`, `ui-key`, `ui-zoom`, `ui-trash`. Originals: `/Users/ivan/workplace/icons/2026-12-05-premium-actions/`. Prompt: one monochrome warm-brown rounded line action symbol on white, no sticker border or shadow, one integrated paw, visible at 24px; each generated separately. Transparent 512px UI and 1024px masters; icon tint follows theme.

### 2026-12-05 — Dog interest icons
`dog-int-fetch`, `dog-int-swimming`: generated separately using `docs/mascot/character-sheet.png` and existing icons as references. Prompt: same brown-and-white mascot, warm cocoa rounded outlines, flat natural colors, no sticker border; one medium paw integrated into the tennis ball or water. Transparent 1024 px masters and 512 px app assets. Originals: `~/.codex/generated_images/01a1e05e-fe0c-76b2-a836-a350c627f44b/exec-4fb03392-de5b-4cac-b482-6913a6d0d8e8.png` and `exec-9bb0a4b1-d963-48bb-8057-badf223d6a0e.png`.

### 2026-12-05 — dietary icons
Individually generated `diet-vegetarian`, `diet-vegan`, `diet-glutenfree`, `diet-dairyfree`, `diet-nutallergy`: muted natural colors, cocoa outlines, integrated peach paw, no sticker edge. Transparent 1024px masters and 512px app files. Originals: `~/.codex/generated_images/01a1e05e-fe0c-76b2-a836-a350c627f44b/` files `exec-2419dade-7238-4544-9088-e7e48967929b.png`, `exec-d646d77e-0dc5-4c1c-9a45-cb9cfa3df58b.png`, `exec-15aa85a5-a527-4ad8-aaa4-ca45c89d72cd.png`, `exec-584001b6-5e8d-49e0-a68b-a1c383fbf350.png`, `exec-fd555b33-3880-4890-8a02-af4008c2b0d6.png` respectively.

Halal and kosher: `exec-46599a95-cfe7-4e3d-a874-aa3700c1e8c3.png`, `exec-85ae9f53-79f9-4fe1-adcd-b931b0e15025.png`, preserving existing crescent/star and star/plate concepts.

### 2026-12-05 — Map pins
`pin-stop`, `pin-stay`, `pin-idea`: individually generated matched cocoa-outline markers, integrated paw and distinct fill. Stop leaves an empty circular number area, with a paw below. 1024px masters and 512px UI assets; browser checked at map size. Original images in `~/.codex/generated_images/01a1e05e-fe0c-76b2-a836-a350c627f44b/`: `exec-d72fabd9-8d8e-4322-ac82-aec174562996.png`, `exec-a9ee575e-e08d-4b17-82d8-5ec13c82c271.png`, `exec-3bacab9e-74ba-40bb-9701-d7b3d2c027a9.png`.

### 2026-12-05 — Outdoor interests
`int-hiking`, `int-camping`, `int-beaches`, `int-wildlife`: generated separately with cocoa outline, muted natural colors and paw integrated into boot tread, tent entrance, sand or grass. Original files in `~/.codex/generated_images/01a1e05e-fe0c-76b2-a836-a350c627f44b/`: `exec-455d3577-2790-4246-92f4-8ef1d3efd72e.png`, `exec-47ae9a11-8691-4a0c-9af5-e06548bea5cb.png`, `exec-c0fa0d92-3b96-4ee1-8b91-134c7f818b84.png`, `exec-4cb2d110-f758-463b-b203-6eec4b8d609c.png`. 1024px masters and 512px UI assets. Lake unchanged.

### 2026-12-05 — Activity interests
`int-markets`, `int-museums`, `int-workshops`, `int-amusement`: generated separately with cocoa outline, muted natural colors and paw integrated into stall, window, pottery and wheel hub. Original files in `~/.codex/generated_images/01a1e05e-fe0c-76b2-a836-a350c627f44b/`: `exec-50f3dfe6-0ca8-4111-9012-bfc9cb975f87.png`, `exec-6a6fd9e8-5f61-4153-8c41-17bee25ab180.png`, `exec-51890210-80d2-4882-b645-bee21b5f9024.png`, `exec-dd3bce77-12a7-404e-868b-b84eacb91bd0.png`. 1024px masters and 512px UI assets.

### 2026-12-05 — More activity interests
`int-live_music`, `int-water_sports`, `int-spa`, `int-breweries`: individually generated from the market reference, paws integrated into guitar sound hole, water ripples, bath water and beer bubbles. Originals in `~/.codex/generated_images/01a1e05e-fe0c-76b2-a836-a350c627f44b/`: `exec-f97265b7-85c2-46bf-b51a-ac6f70262385.png`, `exec-ef56be16-791f-4b3e-9dc5-89e2d74296e2.png`, `exec-d4cc2042-57f7-42ac-99bb-7596649645af.png`, `exec-2984dfde-af22-403c-8404-a86091452d48.png`. 1024px masters and 512px UI assets.

### 2026-12-05 — Dog mood status
`mood-yay`, `mood-ok`, `mood-meh`: generated individually from the approved mascot, same composition and scarf with integrated paw knot; happy, neutral and unhappy expressions. Originals in `~/.codex/generated_images/01a1e05e-fe0c-76b2-a836-a350c627f44b/`: `exec-97cb4195-1be6-42b6-b3b8-c7e41f6eb270.png`, `exec-693728e8-bc95-47a8-be2d-4e1951c9a9d1.png`, `exec-524aeeb2-c201-4860-ba73-60cab4b865ee.png`. 1024px masters and 512px UI assets.

### 2026-12-05 — Dog arrangement status
`dog-with`, `dog-alone`, `dog-sitter`: individually generated compact illustrations based on the approved mascot, with integrated paws. Originals in `~/.codex/generated_images/01a1e05e-fe0c-76b2-a836-a350c627f44b/`: `exec-3edb366f-1172-48f5-802f-d490d1b28859.png`, `exec-9bbb5005-cafb-4fa7-b3f7-c677326e36ad.png`, `exec-25e6912a-a457-4ada-b246-1fe0082f4872.png`. 1024px masters and 512px UI assets; previewed at 15/24/48px.

### 2026-12-05 — Empty preferences
`empty-interest`, `empty-diet`, `empty-discover`: individually generated open blank notebook, neutral no-restrictions plate and mascot peeking over a blank map. Paws integrated into each object. Originals in `~/.codex/generated_images/01a1e05e-fe0c-76b2-a836-a350c627f44b/`: `exec-605d3be4-2ff4-45a7-8422-a563698b8d28.png`, `exec-cbf52d4a-c003-429c-814e-fa8df0dba338.png`, `exec-e28b89a0-8ab4-407e-932e-d9603ea59606.png`. 1024px masters and 512px UI assets.

### 2026-12-05 — Standalone dog activities
`dog-int-dog-park`, `dog-int-sniffing`, `dog-int-sleeping`, `dog-int-off-leash`: generated individually from the mascot reference with integrated paws, replacing scale-icon reuse in `dog-interests.ts`. Originals in `~/.codex/generated_images/01a1e05e-fe0c-76b2-a836-a350c627f44b/`: `exec-14aab95b-b45e-4735-a993-e00cd4e34d59.png`, `exec-6e6926e3-0bc3-489b-8524-376d6a0445f9.png`, `exec-df3042bc-a8d6-42cd-815b-d43322d32a1d.png`, `exec-94542363-1f43-4056-8e9b-6482a4ec9cd4.png`. 1024px masters and 512px UI assets.

### 2026-12-05 — Dog outdoor activities
`dog-int-paddling`, `dog-int-snow`, `dog-int-sand`, `dog-int-sunbathing`: individually generated mascot illustrations with paws integrated into puddle, snow, sand and sun; mapped in dog-interests.ts. Originals in `~/.codex/generated_images/01a1e05e-fe0c-76b2-a836-a350c627f44b/`: `exec-8b4bfa8a-4236-4d82-a106-8a8cd1a216f3.png`, `exec-1e4b07d7-5aa2-4042-bd73-cc07d990ecfc.png`, `exec-17be72d9-05f9-4b2d-9673-efbe2f47c6fd.png`, `exec-96fce145-b6b9-4427-b72b-93d9a8fa5f3f.png`. 1024px masters and 512px UI assets.

### 2026-12-05 — Remaining dog interests and settings
`dog-int-trails`, `dog-int-camping`, `dog-int-treats`: standalone mascot illustrations with paw integrated into trail, tent flap and biscuit. Originals in `~/.codex/generated_images/01a1e05e-fe0c-76b2-a836-a350c627f44b/`: `exec-f1b57cd7-8e9a-4a1d-8baf-5fce43311e41.png`, `exec-ff9672ed-e343-4e3f-a5f1-e255ab28886d.png`, `exec-2b516ab5-0f14-4a9d-8a70-ecd96cc739d5.png`. 1024px masters and 512px UI assets. `nav-settings` uses its existing colored image with tint removed; no new image generated for it.

### 2026-12-05 — settings navigation
Replaced `nav-settings` with a rounded golden gear whose center forms a paw, with cream and lavender accents. Generated as a transparent single icon; 1024 master and 512 UI asset. Source: `exec-6de052f7-b6e2-44ef-84b2-e5c528f07c46.png`.

### 2026-12-05 — parking and settings color
Parking: warm sand car between parking-space lines with a paw-shaped windshield motif (`exec-bde29bad-c106-41b2-b761-5b8a033a4f60.png`); registered in CatIcon. Settings: replaced purple paw pad with cream (`exec-4ea452f9-7bb5-45cc-ba1c-c2b8dfb93a88.png`). 1024 masters and 512 UI assets.

### 2026-12-05 — spouse relationship
`rel-spouse`: interlocking gold rings with integrated cream paw, transparent UI asset and master; source `exec-d63ee78f-017c-400d-b25d-4e5e80edfd7c.png`. Not registered or used yet; complete other relationship icons before uniform integration.

### 2026-12-06 — relationship artwork
Generated transparent assets and 1024/512 variants for lover (`exec-8fc20952-dbd5-4376-918a-1ccf2f5c3a6d.png`), family (`exec-199084d5-2c1b-4dd5-921b-1737e530b45b.png`) and neighbor (`exec-eac779db-5e0a-4b59-a19c-6427cf419de3.png`). Not registered; complete relationship set before integration.

### 2026-12-06 — packing category icons
Replaced all nine `pack-*` placeholders: docs (9c7f0ff2), clothes (ff3a0ab3), toiletries (44e41270), health (41651a2f), electronics (8c9ee94d), dog (e899b5ed), food (c12a7897), outdoors (43543c30), other (b95616ce). Each generated individually with a paw integrated into the object, exported transparent 512 UI and 1024 masters. Browser preview at 28px.

### 2026-12-06 — remaining relationship icons
Generated brother (f44db48c), sister (b671b18b), bestie (8035ce37), pal (237ab411), classmate (0272fff5), colleague (0c94eae6), saved UI assets and masters. All ten registered and used in relationship request notifications; current friends page has no relation selector. Standalone 28px preview.

### 2026-12-06 — departure time scale
Five related paw-clock illustrations: levels 1–5 sources 718c9c19, 4e1e824a, 31c5b045, bc8f1dbd, 43f0303a. Long hand at 12; short hand at 6, 8, 10, 1, 3 respectively. Flat transparent 512 UI + 1024 masters; checked 32px in standalone browser preview.
