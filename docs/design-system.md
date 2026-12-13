# Design system: "the room, and the screen in it"

## What it does
The page is a matte light surface (a wall, a remote's body) and dark appears only as a TV screen set into it.
The one loud element is that screen: a working project browser where a green focus frame moves along rows of
titles, like a TV home screen. Everything around it is quiet type on the light ground.

## Entry points / file map
- `src/index.css` — tokens (`@theme`), the `.screen` token override, `.font-display` / `.font-wide`,
  `[data-tile]` lift, `.tv-focus-ring`, `.screen-ring`, the `power-on` load animation.
- `src/components/Hero.tsx` — name, role, one sentence, Email and Resume. No animation.
- `src/components/Projects.tsx` — the screen (`#work`): billboard + two rows the focus frame moves along (client work, open
  source), key log, colour-key legend; and the static platform matrix under it. `move()` is the D-pad logic.
- `src/components/ui/KeyLegend.tsx` — the four colour keys (Email, Resume, LinkedIn, GitHub). Used in the
  screen's bottom bar and, large, in `Contact.tsx`.
- `src/components/ui/TvFocus.tsx` — the gliding page ring and arrow-key spatial navigation for tiles outside
  the screen. Mounted once in `src/App.tsx`.
- `src/components/ui/Section.tsx` — every text section: title in a left rail, content beside it, rule above.
- `public/video/cover-*.mp4`, `public/img/cover-*.jpg` — cover clips (8 s silent loops, 1280x720, 60 to 220 KB)
  and their still posters. One hue per title, edges fade to the screen's black. `profile.ts` stores the
  shared name (`cover: "cover-live"`).
- `media/covers/<name>/index.html` — the HyperFrames source of each clip. Render there with
  `hyperframes render --quality looks -o renders/<name>.mp4`, then `scripts/build-covers.sh` encodes the web
  clip and cuts the poster (the name:second pairs are in its header).
- `public/fonts/roboto-flex-latin.woff2` — self-hosted Roboto Flex (wdth + wght axes only, 59 KB), preloaded
  in `index.html`.
- `scripts/og-template.html`, `scripts/icon-template.html` — share image and app icons; `npm run resume:pdf`
  regenerates them (and the resume PDF).

## Contract
- Page tokens: `bg #e3e2dd`, `surface #eeede9`, `line #c6c5bf`, `fg #131414`, `muted #55554f`,
  `faint #62625c`, `ring #131414`, `live #c8281a`.
- Inside `.screen` the same token names change value: `bg #0b0c0e`, `surface #17181b`, `line #2e3035`,
  `fg #f0f0ee`, `muted #adaeaa`, `faint #8f908c`, `ring #3ddc84`. Tailwind v4 utilities read the variables,
  so `text-fg`, `border-line` and the rest work in both places with no extra classes.
- Colour keys: `key-red #e0301e`, `key-green #1fa34a`, `key-yellow #f2c200`, `key-blue #3b7bf0`.
- Type: Roboto Flex only. Display = `font-stretch: 151%`, weight 900. `.font-wide` = 125%. Body at 100%.
  Mono only for the key log.
- `data-tile` makes an element a stop for the page ring and arrow keys. `data-screen` on a container opts its
  tiles out of both: the screen draws its own ring and handles its own keys.
- Radii: `--radius-screen` 14px for the two dark panels, `--radius-control` 8px for buttons. No pills.

## Steps
1. Load: the screen runs `power-on` once (0.7s). Nothing else animates on load or on scroll.
2. The second client project is selected on load. Until the visitor touches the screen (key, click, tap,
   focus, pause button), the selection steps to the next title each time the billboard clip ends, through
   both rows and back to the start. This never moves DOM focus or scrolls the page.
3. Click, tap or focus a tile in the screen → it becomes the selection and the green frame moves to it. The
   tiles stay where they are; a row only scrolls sideways when the selected tile would be out of view. The
   billboard cross-fades to it.
4. Arrow keys while a screen tile has focus → `move()`: left/right wrap around the row, up/down change row
   and each row remembers its column. Past the first or last row the key is not handled, so the page scrolls.
5. Touch: rows scroll natively; tap a tile to select it.
6. The bottom bar logs the last key (`KEYCODE_DPAD_RIGHT  client work 3/5`).
7. Outside the screen, tiles (hero buttons) get the ink page ring on hover and keyboard focus, and arrow keys
   jump to the nearest tile within a 45° cone.

## What can fail
- Page ring misaligned: it lives in page coordinates and re-measures on a body `ResizeObserver` and on any
  scroll. Something that moves a page tile with a CSS transform leaves it behind until the next hover/focus.
- Frame lands off its tile: its `left` is `2px + col * (--tile-w + --gap)`. A tile whose width is not exactly
  `--tile-w`, or a gap that is not `--gap`, drifts it.
- Frame animates from the wrong place in a scrolled row: the row needs `layoutScroll` so framer-motion
  accounts for its scroll offset.
- Page jumps to the screen by itself: the keep-in-view effect must use the row's `scrollTo`, never
  `scrollIntoView`, because it also runs on the automatic steps.
- Auto-step never happens: at `sm` and up it rides on the clip's `ended` event (`loop` is off while `auto` is
  on); below `sm`, where no clip renders, an 8 s timer does it (`timerQuery`). There is none with reduced
  motion, and none after the visitor touches the screen.
- Icons render cropped: headless Chrome will not open a window under 500px wide, so the script renders at 512
  and shrinks with `sips` (macOS only).

## Rules that are easy to break / gotchas
- Green means "you are on the TV": the screen's focus frame and focus outlines inside `.screen`. On the light
  page, focus is ink. `#3ddc84` on the page ground is about 1.4:1 and fails WCAG 1.4.11.
- The four key colours appear only on a `.screen` surface, as swatches next to a text label. Never as text,
  never on the light ground (yellow is about 1.2:1 there), never as decoration.
- Red (`live`) is a dot for current / available status. The words beside it stay ink.
- No cards, shadows, gradients or pills on the light page. Depth comes only from the two dark panels.
- No scroll-reveal or entrance animation on sections. Motion is the power-on, answers to input, and the
  one cover clip playing in the billboard.
- In `Projects.tsx` the rows come before the billboard in the DOM (tablist before its panel) and `lg:order-last`
  puts them under it on wide screens. The legend bar needs `lg:order-last` too or it jumps above the rows.
- Arrow-key navigation from outside enters the screen only at its current selection (`aria-selected="true"`);
  it used to land on whichever tile was nearest and change the selection.
- Each row keeps one tile in the Tab order (its remembered column), so Tab reaches both rows.
- A click focuses the tile explicitly: Safari and Firefox on macOS don't focus a button on click, and the
  arrow keys only work with focus inside the rows.
- The mobile menu locks scroll on `<html>`, not `<body>`: with `html { overflow-x: clip }` a body overflow
  never reaches the viewport.
- `power-on` uses fill-mode `backwards`, not `both`, so no transform or filter stays on the screen afterwards.
- The page ring used to wander toward the top-left corner before landing on a button: hiding it dropped
  `x`/`y`/`width`/`height` from the framer-motion target, which animates them back to their initial values.
  `TvFocus` now keeps the last box while hidden and only fades opacity. Don't clear the box on hide.
- The ring glides between neighbouring tiles if it was hidden under 200ms ago, and appears in place otherwise.
- The billboard must not change height per title: every title's details share one grid cell (only the
  selected one visible). The old version swapped content and the rows below jumped.
- Don't hide project content behind interaction: the platform matrix repeats every client project's title,
  blurb and platforms as static text, at every width, for readers who never touch the screen.
- The rows were fixed-focus at first (frame pinned to the first slot, row sliding under it). Passed titles
  slid out on the left and it read as "no more projects", so the tiles now stay put and the frame moves.
  Don't bring the sliding row back.
- Project covers: one hue each, no glows or node graphs; green only as the TV focus frame inside a clip.
  Each clip shows the product's UI being used and ends on its first frame so the loop has no seam.
- Only the billboard plays a clip, and only at `sm` and up with motion allowed (`clipQuery` in
  `Projects.tsx`). Tiles, phones and reduced-motion get the poster, so no clip is fetched there. Don't put
  `<video>` in the tiles: seven would download and decode at once.
- The billboard has a pause button (WCAG 2.2.2: a loop longer than 5 s needs one). Paused shows the poster
  and stays paused across titles.
- The billboard `<video>` has no `poster`: the posters are mid-clip stills, so showing one before frame 0
  made every title change pop.
- Keep "Roboto Flex is the Android system font" out of the copy. Android ships Roboto.

## Known gaps
- Below `lg` the billboard cover is hidden under `sm` and the rows sit above the details; on wide screens the
  visual order (billboard, rows) is the reverse of the DOM order (rows, billboard).
- Short titles leave empty space at the bottom of the billboard, because the tallest title sets its height.
- Holding an arrow key mounts a clip per title passed; each old one keeps loading for its 0.35 s fade-out.
- Clip autoplay was only checked in Chrome, not Safari or Firefox (if they refuse it the billboard shows a still first frame or stays empty).
- No Home/End keys in the rows, and a selection change is not announced through a live region.
- The click-to-focus fix for Safari and Firefox was reasoned from MDN, not tested in those browsers.
- Cover clips are drawn, not real captures, because client names are private. Sanitised captures would be
  stronger proof.
- `public/og-image.png` still shows the old still covers; `npm run resume:pdf` regenerates it from the posters.
- Past rejected directions (Historical): emerald on near-black (July 2026), navy "TV home screen" with a
  plexus video and gradient tiles (October 2026). Both read as templates.
