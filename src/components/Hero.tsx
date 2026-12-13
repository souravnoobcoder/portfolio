import { FileText, Mail } from "lucide-react";
import { profile } from "../data/profile";

const button =
  "inline-flex h-12 items-center gap-2.5 rounded-[var(--radius-control)] px-5 text-base font-semibold";

export function Hero() {
  return (
    <section id="top" className="mx-auto w-full max-w-7xl px-5 pb-8 pt-24 sm:px-8">
      <div className="grid items-end gap-x-12 gap-y-7 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div>
          <h1 className="font-display text-[clamp(2.9rem,7.2vw,5.75rem)] text-fg">{profile.name}</h1>
          <p className="font-wide mt-4 text-lg font-semibold text-fg sm:text-xl">
            {profile.role}, {profile.location}
          </p>
        </div>

        <div className="lg:pb-1">
          <p className="max-w-[46ch] text-pretty text-lg text-fg/90">{profile.heroTagline}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a href={`mailto:${profile.email}`} data-tile className={`${button} bg-fg text-bg`}>
              <Mail size={18} aria-hidden="true" />
              Email me
            </a>
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-tile
              className={`${button} border border-fg/40 text-fg`}
            >
              <FileText size={18} aria-hidden="true" />
              Resume (PDF)
            </a>
          </div>
          <p className="mt-5 inline-flex items-center gap-2.5 text-sm text-muted">
            <span className="h-2 w-2 rounded-full bg-live" aria-hidden="true" />
            {profile.available}
          </p>
        </div>
      </div>
    </section>
  );
}
