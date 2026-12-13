import { Section } from "./ui/Section";
import { skillGroups } from "../data/profile";

export function Skills() {
  return (
    <Section id="skills" title="Toolkit">
      <dl className="-mt-4 gap-x-14 md:grid md:grid-cols-2">
        {skillGroups.map((group) => (
          <div
            key={group.title}
            className="grid content-start gap-1 border-b border-line py-4 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-5"
          >
            <dt className="font-semibold text-fg">{group.title}</dt>
            <dd className="text-muted">{group.skills.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
