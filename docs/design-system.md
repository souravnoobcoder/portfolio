# Design system: "the room, and the screen in it"

## What it does
The page is a matte light surface (a wall, a remote's body) and dark appears only as a TV screen set into it.
The one loud element is that screen: a working project browser with fixed-focus rows, the behaviour of the
owner's own RokuFocus library. Everything around it is quiet type on the light ground.

## Entry points / file map
- `src/index.css` — tokens (`@theme`), the `.screen` token override, `.font-display` / `.font-wide`,
  `[data-tile]` lift, `.tv-focus-ring`, `.screen-ring`, the `power-on` load animation.
- `src/components/Hero.tsx` — name, role, one sentence, Email and Resume. No animation.
- `src/components/Projects.tsx` — the screen (`#work`): billboard + two fixed-focus rows (client work, open
  source), key log, colour-key legend; and the static platform matrix under it. `move()` is the D-pad logic.
- `src/components/ui/KeyLegend.tsx` — the four colour keys (Email, Resume, LinkedIn, GitHub). Used in the
  screen's bottom bar and, large, in `Contact.tsx`.
- `src/components/ui/TvFocus.tsx` — the gliding page ring and arrow-key spatial navigation for tiles outside
  the screen. Mounted once in `src/App.tsx`.
- `src/components/ui/Section.tsx` — every text section: title in a left rail, content beside it, rule above.
- `public/img/cover-*.svg` — cover art, one hue per title, backgrounds fade to the screen's black.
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
2. Click, tap or focus a tile in the screen → it becomes the selection and its row slides so it sits in the
   first slot, under the green frame. The billboard cross-fades to it.
3. Arrow keys while a screen tile has focus → `move()`: left/right wrap around the row, up/down change row
   and each row remembers its column. Past the first or last row the key is not handled, so the page scrolls.
4. Touch: a horizontal swipe on a row moves it one tile.
5. The bottom bar logs the last key (`KEYCODE_DPAD_RIGHT  client work 3/5`).
6. Outside the screen, tiles (hero buttons) get the ink page ring on hover and keyboard focus, and arrow keys
   jump to the nearest tile within a 45° cone.

## What can fail
- Page ring misaligned: it lives in page coordinates and re-measures on a body `ResizeObserver` and on any
  scroll. Something that moves a page tile with a CSS transform leaves it behind until the next hover/focus.
- Row slides to the wrong place: the slide is `translateX(-col * (--tile-w + --gap))`. A tile whose width is
  not exactly `--tile-w`, or a gap that is not `--gap`, drifts the row off the frame.
- A row scrolls sideways by itself: rows must be `overflow-x: clip`, not `hidden`. A hidden-overflow box is
  still a scroll container, and focusing a tile inside it scrolls it out from under the transform.
- Icons render cropped: headless Chrome will not open a window under 500px wide, so the script renders at 512
  and shrinks with `sips` (macOS only).

## Rules that are easy to break / gotchas
- Green means "you are on the TV": the screen's focus frame and focus outlines inside `.screen`. On the light
  page, focus is ink. `#3ddc84` on the page ground is about 1.4:1 and fails WCAG 1.4.11.
- The four key colours appear only on a `.screen` surface, as swatches next to a text label. Never as text,
  never on the light ground (yellow is about 1.2:1 there), never as decoration.
- Red (`live`) is a dot for current / available status. The words beside it stay ink.
- No cards, shadows, gradients or pills on the light page. Depth comes only from the two dark panels.
- No scroll-reveal or entrance animation on sections. Motion is the power-on, and answers to input.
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
- Project covers: no green, glows or node graphs; each cover gets its own hue.
- Keep "Roboto Flex is the Android system font" out of the copy. Android ships Roboto.

## Known gaps
- Below `lg` the billboard cover is hidden under `sm` and the rows sit above the details; on wide screens the
  visual order (billboard, rows) is the reverse of the DOM order (rows, billboard).
- Short titles leave empty space at the bottom of the billboard, because the tallest title sets its height.
- No Home/End keys in the rows, and a selection change is not announced through a live region.
- The click-to-focus fix for Safari and Firefox was reasoned from MDN, not tested in those browsers.
- Covers are drawn, not real screenshots, because client names are private. Sanitised captures would be
  stronger proof.
- Past rejected directions (Historical): emerald on near-black (July 2026), navy "TV home screen" with a
  plexus video and gradient tiles (October 2026). Both read as templates.
