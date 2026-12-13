import { Section } from "./ui/Section";
import { experience } from "../data/profile";

export function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ol>
        {experience.map((job) => (
          <li
            key={`${job.company}-${job.period}`}
            className="grid gap-x-10 gap-y-3 border-b border-line py-9 first:pt-0 last:border-b-0 last:pb-0 md:grid-cols-[11rem_minmax(0,1fr)]"
          >
            <div className="text-sm text-muted">
              <p className="tabular text-base font-semibold text-fg">{job.period}</p>
              {job.location ? <p className="mt-1">{job.location}</p> : null}
              {job.employment ? <p>{job.employment}</p> : null}
              {job.current ? (
                <p className="mt-2 inline-flex items-center gap-2 font-semibold text-fg">
                  <span className="h-2 w-2 rounded-full bg-live" aria-hidden="true" />
                  Current role
                </p>
              ) : null}
            </div>

            <div>
              <h3 className="font-wide text-2xl font-bold leading-tight text-fg">
                {job.role}
                <span className="mt-1 block text-lg font-medium text-muted">{job.company}</span>
              </h3>
              <ul className="mt-5 max-w-[70ch] space-y-3">
                {job.bullets.map((bullet) => (
                  <li key={bullet} className="flex gap-3 text-fg/85">
                    <span className="mt-[0.65em] h-1.5 w-1.5 shrink-0 bg-fg/45" aria-hidden="true" />
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
