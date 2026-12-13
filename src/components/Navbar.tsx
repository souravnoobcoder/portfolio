import { useEffect, useRef, useState } from "react";
import { Menu, X, FileText } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { navLinks, profile } from "../data/profile";
import { cn } from "../lib/cn";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");

  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const skipFocusRestore = useRef(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the nav link for the topmost section in view. Tracks the live
  // intersecting state of every observed section so the highlight is
  // deterministic and clears when none are in view (e.g. back at the hero).
  useEffect(() => {
    const visible = new Set<string>();
    const sections = navLinks
      .map((l) => document.querySelector(l.href))
      .filter((el): el is Element => el !== null);

    const recompute = () => {
      const topmost = navLinks.find((l) => visible.has(l.href));
      setActive(topmost ? topmost.href : "");
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const href = `#${entry.target.id}`;
          if (entry.isIntersecting) visible.add(href);
          else visible.delete(href);
        }
        recompute();
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );

    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  // Mobile menu: lock background scroll, move focus into the panel, keep Tab
  // within it and its toggle, close on Escape, and restore focus on close.
  useEffect(() => {
    if (!open) return;

    const previouslyFocused = toggleRef.current;
    // On the root: html has overflow-x: clip, so overflow on body never reaches the viewport.
    document.documentElement.style.overflow = "hidden";
    const wide = window.matchMedia("(min-width: 768px)");
    const onWide = () => wide.matches && setOpen(false);
    wide.addEventListener("change", onWide);

    const panel = panelRef.current;
    // The toggle sits outside the panel but must stay in the trap so Shift+Tab can reach it.
    const focusables = () =>
      [
        previouslyFocused,
        ...(panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []),
      ].filter((el): el is HTMLElement => el !== null);

    // Focus the first interactive element once the panel mounts.
    const raf = requestAnimationFrame(() => focusables()[1]?.focus());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown);
      document.documentElement.style.overflow = "";
      wide.removeEventListener("change", onWide);
      // A nav link was chosen: let the browser move to its section instead of back to the toggle.
      if (!skipFocusRestore.current) previouslyFocused?.focus();
      skipFocusRestore.current = false;
    };
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-150",
        scrolled
          ? "border-b border-line bg-bg"
          : "border-b border-transparent",
      )}
    >
      <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
        <a
          href="#top"
          className={cn(
            "font-display text-lg text-fg transition-opacity duration-300",
            // The hero already says the name; the bar takes over once it has scrolled away.
            scrolled ? "opacity-100" : "opacity-0 focus-visible:opacity-100",
          )}
          aria-label={`${profile.name}, back to top`}
        >
          {profile.name}
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                aria-current={active === link.href ? "true" : undefined}
                className={cn(
                  "relative px-3.5 py-2 text-[0.95rem] font-medium transition-colors",
                  active === link.href ? "text-fg" : "text-muted hover:text-fg",
                )}
              >
                {active === link.href ? (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-x-3.5 bottom-0.5 h-0.5 bg-fg"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative">{link.label}</span>
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a
            href={profile.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-10 items-center gap-2 rounded-[var(--radius-control)] border border-fg/40 px-4 text-sm font-semibold text-fg sm:inline-flex"
          >
            <FileText size={15} aria-hidden="true" />
            Resume
          </a>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] border border-fg/40 text-fg md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            ref={panelRef}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-b border-line bg-bg md:hidden"
          >
            <ul className="mx-auto flex w-full max-w-7xl flex-col px-5 pb-5 sm:px-8">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => {
                      skipFocusRestore.current = true;
                      setOpen(false);
                    }}
                    className="font-wide block border-b border-line py-3 text-xl font-semibold text-fg"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="mt-4 flex items-center gap-2 rounded-[var(--radius-control)] bg-fg px-4 py-3 text-base font-semibold text-bg"
                >
                  <FileText size={16} aria-hidden="true" />
                  Resume
                </a>
              </li>
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
