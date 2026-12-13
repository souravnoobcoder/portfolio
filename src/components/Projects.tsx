import { Fragment, useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Github, Pause, Play } from "lucide-react";
import { openSource, platforms, projects } from "../data/profile";
import { KeyLegend } from "./ui/KeyLegend";
import { cn } from "../lib/cn";

interface Show {
  title: string;
  blurb: string;
  cover: string;
  highlights: string[];
  footnote: string;
  demo?: string;
  repo?: string;
}

interface Row {
  label: string;
  note?: string;
  shows: Show[];
}

const rows: Row[] = [
  {
    label: "Client work",
    note: "Client and partner names are kept private.",
    shows: projects.map((p) => ({
      title: p.title,
      blurb: p.blurb,
      cover: p.cover,
      highlights: p.highlights,
      footnote: `${p.platforms.join(", ")}. ${p.tags.join(", ")}.`,
    })),
  },
  {
    label: "Open source",
    shows: openSource.map((o) => ({
      title: o.name,
      blurb: o.description,
      cover: o.cover,
      highlights: [],
      footnote: [...o.tags, o.license].filter(Boolean).join(", "),
      demo: o.demo,
      repo: o.href,
    })),
  },
];

const poster = (cover: string) => `/img/${cover}.jpg`;

// The billboard is hidden below sm, so the clip is only fetched where it shows and motion is welcome.
const clipQuery = "(min-width: 640px) and (prefers-reduced-motion: no-preference)";
// The billboard is hidden below sm; there the selection steps on a timer the length of a clip.
const timerQuery = "(max-width: 639.98px) and (prefers-reduced-motion: no-preference)";

function useMedia(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
  );
}

const rowSizes = rows.map((r) => r.shows.length);

type Direction = "left" | "right" | "up" | "down";

const KEYS: Record<string, { dir: Direction; code: string }> = {
  ArrowLeft: { dir: "left", code: "KEYCODE_DPAD_LEFT" },
  ArrowRight: { dir: "right", code: "KEYCODE_DPAD_RIGHT" },
  ArrowUp: { dir: "up", code: "KEYCODE_DPAD_UP" },
  ArrowDown: { dir: "down", code: "KEYCODE_DPAD_DOWN" },
};

export interface Position {
  row: number;
  /** The column each row was last on, so coming back to a row lands where you left it. */
  cols: number[];
}

/** Where a D-pad press lands. Rows wrap around sideways; null past the first or last row. */
export function move({ row, cols }: Position, dir: Direction, sizes: number[]): Position | null {
  if (dir === "up" || dir === "down") {
    const next = row + (dir === "down" ? 1 : -1);
    return next < 0 || next >= sizes.length ? null : { row: next, cols };
  }
  const size = sizes[row];
  const col = (cols[row] + (dir === "right" ? 1 : -1) + size) % size;
  return { row, cols: cols.map((c, i) => (i === row ? col : c)) };
}

const actionLink =
  "inline-flex h-11 items-center gap-2 rounded-[var(--radius-control)] px-4 text-sm font-semibold";

function Details({ show }: { show: Show }) {
  return (
    <div className="px-[var(--pad)] pb-4 pt-2 sm:pt-6 lg:pt-9">
      <h3 className="font-display text-balance text-[clamp(1.6rem,3.4cqw,2.6rem)] text-fg">
        {show.title}
      </h3>
      <p className="mt-4 max-w-[58ch] text-muted">{show.blurb}</p>

      {show.highlights.length > 0 ? (
        <ul className="mt-5 max-w-[58ch] space-y-2 text-[0.95rem]">
          {show.highlights.map((h) => (
            <li key={h} className="flex gap-3 text-fg/90">
              <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 bg-fg/50" aria-hidden="true" />
              {h}
            </li>
          ))}
        </ul>
      ) : null}

      {show.repo ? (
        <div className="mt-6 flex flex-wrap gap-3">
          {show.demo ? (
            <a
              href={show.demo}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(actionLink, "bg-fg text-bg")}
            >
              <ExternalLink size={16} aria-hidden="true" />
              Try the demo
            </a>
          ) : null}
          <a
            href={show.repo}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(actionLink, "border border-fg/40 text-fg")}
          >
            <Github size={16} aria-hidden="true" />
            View on GitHub
          </a>
        </div>
      ) : null}

      <p className="mt-5 text-sm text-faint">{show.footnote}</p>
    </div>
  );
}

function PlatformMatrix() {
  return (
    <>
      <table className="mt-12 w-full border-collapse border-b border-line text-left">
        <caption className="sr-only">Platforms each client project runs on</caption>
        <thead>
          <tr className="border-b border-fg/80 align-bottom text-xs sm:text-sm">
            <th scope="col" className="py-3 pr-3 font-semibold">
              Project
            </th>
            {platforms.map((p) => (
              <th key={p} scope="col" className="w-10 px-0.5 py-3 text-center text-[0.7rem] font-semibold sm:w-24 sm:text-sm">
                {p}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {projects.map((p) => (
            <Fragment key={p.title}>
            <tr className="border-t border-line">
              <th scope="row" className="font-wide py-4 pr-3 text-sm font-semibold text-fg sm:text-base">
                {p.title}
              </th>
              {platforms.map((pl) => {
                const state = !p.platforms.includes(pl)
                  ? "Not a target"
                  : p.inReview?.includes(pl)
                    ? "In store review"
                    : "Shipped";
                return (
                  <td key={pl} className="text-center">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "inline-block",
                        state === "Shipped" && "h-3.5 w-3.5 rounded-full bg-fg",
                        state === "In store review" && "h-3.5 w-3.5 rounded-full border-[2.5px] border-fg",
                        state === "Not a target" && "h-px w-3 bg-line",
                      )}
                    />
                    <span className="sr-only">{state}</span>
                  </td>
                );
              })}
            </tr>
            <tr>
              <td colSpan={platforms.length + 1} className="max-w-[70ch] pb-4 text-sm text-muted">
                <span className="block max-w-[70ch]">{p.blurb}</span>
              </td>
            </tr>
            </Fragment>
          ))}
        </tbody>
      </table>
      <p aria-hidden="true" className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-2">
          <span className="h-3 w-3 rounded-full bg-fg" />
          Shipped
        </span>
        {projects.some((p) => p.inReview?.length) ? (
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-full border-[2.5px] border-fg" />
            In store review
          </span>
        ) : null}
      </p>
    </>
  );
}

/**
 * The page's centrepiece: a TV screen you can drive. A billboard for the
 * selected title sits above rows of titles that a green focus frame moves along.
 */
export function Projects() {
  const [pos, setPos] = useState<Position>({ row: 0, cols: rows.map((_, i) => (i === 0 ? 1 : 0)) });
  // Until the visitor touches the screen it steps to the next title each time a clip ends.
  const [auto, setAuto] = useState(true);
  const [log, setLog] = useState<string | null>(null);
  const clipAllowed = useMedia(clipQuery);
  const stepOnTimer = useMedia(timerQuery) && auto;
  const [clipPaused, setClipPaused] = useState(false);
  const playClip = clipAllowed && !clipPaused;
  const tabs = useRef<(HTMLButtonElement | null)[][]>(rows.map(() => []));
  const baseId = useId();
  const panelId = `${baseId}-panel`;
  const hintId = `${baseId}-hint`;
  const tabId = (r: number, c: number) => `${baseId}-tab-${r}-${c}`;

  const col = pos.cols[pos.row];
  const selected = rows[pos.row].shows[col];

  const select = (row: number, c: number) => {
    setAuto(false);
    setPos((p) => ({ row, cols: p.cols.map((v, i) => (i === row ? c : v)) }));
  };

  const advance = () =>
    setPos((p) => {
      const last = p.cols[p.row] === rowSizes[p.row] - 1;
      const row = last ? (p.row + 1) % rows.length : p.row;
      return { row, cols: p.cols.map((v, i) => (i === row ? (last ? 0 : v + 1) : v)) };
    });

  useEffect(() => {
    if (!stepOnTimer) return;
    const id = setInterval(advance, 8000);
    return () => clearInterval(id);
  }, [stepOnTimer]);

  // Keeps the selected tile in view sideways. Not scrollIntoView: that would also drag the page to the
  // screen every time the selection steps on its own.
  useEffect(() => {
    const tab = tabs.current[pos.row][col];
    const scroller = tab?.offsetParent;
    if (!tab || !scroller) return;
    const edge = 16;
    const left = tab.offsetLeft - edge;
    const right = tab.offsetLeft + tab.offsetWidth + edge;
    if (left < scroller.scrollLeft) scroller.scrollTo({ left, behavior: "smooth" });
    else if (right > scroller.scrollLeft + scroller.clientWidth)
      scroller.scrollTo({ left: right - scroller.clientWidth, behavior: "smooth" });
  }, [pos.row, col]);

  const press = (from: Position, dir: Direction, source: string) => {
    const next = move(from, dir, rowSizes);
    if (!next) return null;
    setAuto(false);
    setPos(next);
    setLog(
      `${source}  ${rows[next.row].label.toLowerCase()} ${next.cols[next.row] + 1}/${rowSizes[next.row]}`,
    );
    return next;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const key = KEYS[e.key];
    if (!key || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const next = press(pos, key.dir, key.code);
    // Past the first or last row the key is left alone, so the page scrolls.
    if (!next) return;
    e.preventDefault();
    const tab = tabs.current[next.row][next.cols[next.row]];
    tab?.focus({ preventScroll: true });
    tab?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  return (
    <section id="work" aria-labelledby="work-heading" className="mx-auto w-full max-w-7xl px-5 pb-20 sm:px-8 lg:pb-28">
      <h2 id="work-heading" className="sr-only">
        Work
      </h2>

      <div
        data-screen
        onPointerDown={() => setAuto(false)}
        onFocus={() => setAuto(false)}
        className="screen @container overflow-hidden rounded-[var(--radius-screen)] [--gap:0.75rem] [--pad:1.25rem] [--tile-w:clamp(9.5rem,17cqw,13.5rem)] sm:[--pad:2rem] lg:[--pad:2.75rem]"
      >
        <div className="power-on flex flex-col">
          {/* Tabs come before their panel in the DOM; on wide screens the billboard is shown above them, as on a TV. */}
          <div className="space-y-5 py-6 lg:order-last lg:pt-0" onKeyDown={onKeyDown}>
            <p id={hintId} className="sr-only">
              Arrow keys move between titles and rows.
            </p>
            {rows.map((r, ri) => (
              <div key={r.label}>
                <p className="mb-1 flex flex-wrap items-baseline gap-x-3 px-[var(--pad)] text-sm">
                  <span className="font-semibold text-fg">{r.label}</span>
                  {r.note ? <span className="text-faint">{r.note}</span> : null}
                </p>
                <motion.div
                  layoutScroll
                  role="tablist"
                  aria-label={r.label}
                  aria-describedby={hintId}
                  className="relative ml-[calc(var(--pad)-8px)] overflow-x-auto py-2 pl-2 [scrollbar-width:none]"
                >
                  {ri === pos.row ? (
                    <motion.span
                      layoutId="screen-ring"
                      aria-hidden="true"
                      transition={{ type: "spring", stiffness: 520, damping: 40 }}
                      style={{ left: `calc(2px + ${col} * (var(--tile-w) + var(--gap)))` }}
                      className="screen-ring pointer-events-none absolute top-0.5 z-10 h-[calc(var(--tile-w)*0.5625+12px)] w-[calc(var(--tile-w)+12px)] rounded-[10px]"
                    />
                  ) : null}
                  <div className="flex w-max items-start gap-[var(--gap)] pr-[var(--pad)]">
                    {r.shows.map((s, ci) => {
                      const isSelected = ri === pos.row && ci === col;
                      return (
                        <button
                          key={s.title}
                          ref={(el) => {
                            tabs.current[ri][ci] = el;
                          }}
                          id={tabId(ri, ci)}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          aria-controls={panelId}
                          tabIndex={ci === pos.cols[ri] ? 0 : -1}
                          data-tile
                          data-tile-flat
                          onClick={(e) => {
                            select(ri, ci);
                            // Safari and Firefox on macOS don't focus a button on click; the arrow keys need it focused.
                            e.currentTarget.focus({ preventScroll: true });
                          }}
                          onFocus={() => select(ri, ci)}
                          className="group w-[var(--tile-w)] shrink-0 text-left"
                        >
                          <span className="block aspect-video overflow-hidden rounded-[5px] bg-surface">
                            <img
                              src={poster(s.cover)}
                              alt=""
                              className={cn(
                                "h-full w-full object-cover transition-opacity duration-300",
                                isSelected ? "opacity-100" : "opacity-60 group-hover:opacity-100",
                              )}
                            />
                          </span>
                          <span
                            className={cn(
                              "mt-2.5 block pr-2 text-sm font-medium leading-snug transition-colors",
                              isSelected ? "text-fg" : "text-muted group-hover:text-fg",
                            )}
                          >
                            {s.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              </div>
            ))}
          </div>

          <div
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId(pos.row, col)}
            className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,40%)] lg:items-center"
          >
            {/* Video black never matches the panel exactly, so the clip's top and bottom edges are faded out. */}
            <div className="relative hidden aspect-video overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_14%,black_86%,transparent)] sm:block lg:order-last">
              <AnimatePresence initial={false}>
                {playClip ? (
                  <motion.video
                    key={selected.cover}
                    src={`/video/${selected.cover}.mp4`}
                    autoPlay
                    muted
                    loop={!auto}
                    onEnded={advance}
                    playsInline
                    aria-hidden="true"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <motion.img
                    key={selected.cover}
                    src={poster(selected.cover)}
                    alt=""
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
              </AnimatePresence>
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-transparent lg:via-20% lg:bg-gradient-to-r"
              />
              {clipAllowed && (
                <button
                  type="button"
                  onClick={() => {
                    setAuto(false);
                    setClipPaused((p) => !p);
                  }}
                  aria-label={clipPaused ? "Play cover clips" : "Pause cover clips"}
                  className="absolute bottom-[16%] right-4 rounded-full p-2 text-faint transition-colors hover:text-fg focus-visible:text-fg"
                >
                  {clipPaused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
                </button>
              )}
            </div>
            {/* Every title's details share one grid cell, so the billboard keeps the tallest height and the rows below never move. */}
            <div className="grid">
              {rows.flatMap((r, ri) =>
                r.shows.map((s, ci) => (
                  <div
                    key={s.title}
                    // A fading-out block stays visible until its transition ends; inert keeps its links out of reach meanwhile.
                    {...(ri === pos.row && ci === col ? {} : { inert: "" })}
                    className={cn(
                      "transition-[opacity,visibility] duration-300 [grid-area:1/1]",
                      ri === pos.row && ci === col
                        ? "visible opacity-100"
                        : "pointer-events-none invisible opacity-0",
                    )}
                  >
                    <Details show={s} />
                  </div>
                )),
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t border-line px-[var(--pad)] py-2 lg:order-last">
            <p aria-hidden="true" className="font-mono text-xs text-faint">
              {log ?? (
                <>
                  <span className="hidden [@media(pointer:fine)]:inline">
                    Click a tile, then steer with the arrow keys
                  </span>
                  <span className="[@media(pointer:fine)]:hidden">Tap a tile, or swipe a row</span>
                </>
              )}
            </p>
            <KeyLegend />
          </div>
        </div>
      </div>

      <PlatformMatrix />
    </section>
  );
}
