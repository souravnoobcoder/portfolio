import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  radius: string;
  /** Appearing from hidden: snap into place instead of flying across the page. */
  snap?: boolean;
}

type Direction = "left" | "right" | "up" | "down";

const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
};

const RING_GAP = 5;

const tileOf = (el: EventTarget | null) =>
  el instanceof Element ? el.closest<HTMLElement>("[data-tile]") : null;

/** The screen draws its own ring and handles its own arrow keys. */
const inScreen = (tile: HTMLElement) => tile.closest("[data-screen]") !== null;

/** The element that should receive focus when the D-pad lands on a tile. */
const focusTargetOf = (tile: HTMLElement) =>
  tile.matches("a[href], button, [tabindex]")
    ? tile
    : tile.querySelector<HTMLElement>("a[href], button, [tabindex]") ?? tile;

function measure(tile: HTMLElement): Box {
  // Measure the untransformed size and scale it ourselves: the tile is often
  // mid-transition when we read it, but its centre never moves.
  const rect = tile.getBoundingClientRect();
  const scale =
    Number(getComputedStyle(tile).getPropertyValue("--tile-scale")) || 1;
  const w = tile.offsetWidth * scale + RING_GAP * 2;
  const h = tile.offsetHeight * scale + RING_GAP * 2;
  const cx = rect.left + rect.width / 2 + window.scrollX;
  const cy = rect.top + rect.height / 2 + window.scrollY;
  const radius = parseFloat(getComputedStyle(tile).borderTopLeftRadius) || 0;
  return {
    x: cx - w / 2,
    y: cy - h / 2,
    w,
    h,
    radius: radius >= 999 ? "9999px" : `${radius + RING_GAP}px`,
  };
}

type Rect = Pick<DOMRect, "left" | "top" | "width" | "height">;

/** Index of the nearest rect in a direction within a 45° cone, weighting off-axis drift; -1 if none. */
export function nearestInDirection(from: Rect, candidates: Rect[], dir: Direction): number {
  const ax = from.left + from.width / 2;
  const ay = from.top + from.height / 2;
  let best = -1;
  let bestScore = Infinity;
  candidates.forEach((b, i) => {
    const dx = b.left + b.width / 2 - ax;
    const dy = b.top + b.height / 2 - ay;
    const along = dir === "left" ? -dx : dir === "right" ? dx : dir === "up" ? -dy : dy;
    const across = dir === "left" || dir === "right" ? Math.abs(dy) : Math.abs(dx);
    if (along <= 1 || across > along) return;
    const score = along + across * 2.5;
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  });
  return best;
}

function nextTile(from: HTMLElement, dir: Direction): HTMLElement | null {
  const tiles = Array.from(document.querySelectorAll<HTMLElement>("[data-tile]")).filter(
    // The screen is entered at its current selection, not whichever tile happens to be nearest.
    (t) =>
      t !== from &&
      t.offsetParent !== null &&
      (!inScreen(t) || t.getAttribute("aria-selected") === "true"),
  );
  const i = nearestInDirection(
    from.getBoundingClientRect(),
    tiles.map((t) => t.getBoundingClientRect()),
    dir,
  );
  return i < 0 ? null : tiles[i];
}

/**
 * One shared focus ring that glides between tiles, plus D-pad style arrow-key
 * navigation once focus is on a tile. Arrow keys fall through to normal
 * scrolling when there is nowhere to go.
 */
export function TvFocus() {
  const reduceMotion = useReducedMotion();
  // The last box is kept while hidden: dropping x/y from the animation target makes the ring drift back to the page origin as it fades.
  const [box, setBox] = useState<Box | null>(null);
  const [visible, setVisible] = useState(false);
  const current = useRef<HTMLElement | null>(null);
  const hiddenAt = useRef(0);

  useEffect(() => {
    const show = (tile: HTMLElement) => {
      if (inScreen(tile)) return hide();
      // Still fading from a neighbouring tile: glide on. Otherwise appear in place.
      const snap = current.current === null && performance.now() - hiddenAt.current > 200;
      current.current = tile;
      setBox({ ...measure(tile), snap });
      setVisible(true);
    };
    function hide() {
      if (current.current) hiddenAt.current = performance.now();
      current.current = null;
      setVisible(false);
    }
    const focusedTile = () => tileOf(document.activeElement);
    const keyboardFocused = () =>
      document.activeElement?.matches(":focus-visible") ?? false;

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const tile = tileOf(e.target);
      if (tile && tile !== current.current) show(tile);
    };
    const onPointerOut = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const from = tileOf(e.target);
      if (!from || tileOf(e.relatedTarget) === from) return;
      const fallback = keyboardFocused() ? focusedTile() : null;
      if (fallback) show(fallback);
      else hide();
    };
    const onFocusIn = (e: FocusEvent) => {
      const tile = tileOf(e.target);
      if (tile && keyboardFocused()) show(tile);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!tileOf(e.relatedTarget)) hide();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const dir = KEY_TO_DIRECTION[e.key];
      if (!dir || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const from = focusedTile();
      if (!from || inScreen(from)) return;
      const to = nextTile(from, dir);
      if (!to) return;
      e.preventDefault();
      const target = focusTargetOf(to);
      target.focus({ preventScroll: true, focusVisible: true } as FocusOptions);
      to.scrollIntoView({
        block: "nearest",
        inline: "nearest",
        behavior: reduceMotion ? "auto" : "smooth",
      });
      show(to);
    };

    // The ring lives in page coordinates, so re-measure whenever the layout or a scroller moves under it.
    const onResize = () => {
      if (current.current) setBox(measure(current.current));
    };
    const layout = new ResizeObserver(onResize);
    layout.observe(document.body);

    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("pointerout", onPointerOut);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    document.addEventListener("scroll", onResize, { capture: true, passive: true });
    return () => {
      layout.disconnect();
      document.removeEventListener("scroll", onResize, { capture: true });
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [reduceMotion]);

  // Mounted on first use, so it starts on its first tile instead of flying in from the page origin.
  if (!box) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="tv-focus-ring"
      // Opacity is a CSS transition: animated through framer it flashed the old value for a frame when the fade ended.
      style={{ opacity: visible ? 1 : 0 }}
      initial={false}
      animate={{ x: box.x, y: box.y, width: box.w, height: box.h, borderRadius: box.radius }}
      transition={
        reduceMotion || box.snap
          ? { duration: 0 }
          : { type: "spring", stiffness: 520, damping: 40, mass: 0.7 }
      }
    />
  );
}
