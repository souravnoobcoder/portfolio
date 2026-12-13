import type { ReactNode } from "react";

interface SectionProps {
  id: string;
  title: string;
  children: ReactNode;
}

/** One page section: its title in a left rail, content beside it, a rule above. */
export function Section({ id, title, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="mx-auto w-full max-w-7xl px-5 sm:px-8">
      <div className="grid gap-x-12 gap-y-6 border-t border-fg/80 pb-20 pt-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:pb-28">
        <h2 id={`${id}-heading`} className="font-wide text-xl font-semibold text-fg">
          {title}
        </h2>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
