import { Section } from "./ui/Section";
import { profile } from "../data/profile";

export function About() {
  return (
    <Section id="about" title="About">
      <div className="grid gap-x-12 gap-y-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <p className="max-w-[58ch] text-xl leading-normal text-fg sm:text-[1.375rem]">{profile.summary}</p>
        <p className="max-w-[58ch] text-lg text-muted">{profile.summaryMore}</p>
      </div>
    </Section>
  );
}
