import { profile, socials } from "../../data/profile";
import { cn } from "../../lib/cn";

// Same order as the keys on a remote: red, green, yellow, blue.
const keys = [
  { color: "bg-key-red", label: "Email", detail: profile.email, href: `mailto:${profile.email}`, external: false },
  { color: "bg-key-green", label: "Resume", detail: "PDF, one page", href: profile.resumeUrl, external: true },
  ...socials.map((s, i) => ({
    color: i === 0 ? "bg-key-yellow" : "bg-key-blue",
    label: s.label,
    detail: s.handle,
    href: s.href,
    external: true,
  })),
];

/**
 * The colour-key legend a broadcast UI shows along the bottom of the screen,
 * used for the four ways to reach me. Must sit on a `.screen` surface.
 */
export function KeyLegend({ large = false, className }: { large?: boolean; className?: string }) {
  return (
    <ul
      aria-label="Contact"
      className={cn(
        large
          ? "flex flex-wrap justify-between gap-x-12 gap-y-6"
          : "grid grid-cols-2 gap-x-6 sm:flex sm:flex-wrap",
        className,
      )}
    >
      {keys.map((k) => (
        <li key={k.label} className="min-w-0">
          <a
            href={k.href}
            {...(k.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={cn(
              "group inline-flex max-w-full gap-3 text-fg",
              large ? "items-start" : "min-h-11 items-center text-sm font-medium",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "shrink-0 rounded-[4px]",
                large ? "mt-1.5 h-4 w-7" : "h-3 w-5",
                k.color,
              )}
            />
            {large ? (
              <span className="min-w-0">
                <span className="font-wide block text-xl font-semibold underline-offset-4 group-hover:underline">
                  {k.label}
                </span>
                <span className="block break-all text-sm text-muted">{k.detail}</span>
              </span>
            ) : (
              <span className="underline-offset-4 group-hover:underline">{k.label}</span>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
