import { Section } from "./ui/Section";
import { education } from "../data/profile";

export function Education() {
  return (
    <Section id="education" title="Education">
      <div className="grid gap-x-10 gap-y-2 md:grid-cols-[11rem_minmax(0,1fr)]">
        <p className="tabular font-semibold text-fg">{education.period}</p>
        <div>
          <p className="font-wide text-2xl font-bold leading-tight text-fg">{education.degree}</p>
          <p className="mt-1 text-lg text-muted">
            {[education.school, education.detail].filter(Boolean).join(", ")}
          </p>
        </div>
      </div>
    </Section>
  );
}
