import { KeyLegend } from "./ui/KeyLegend";
import { profile } from "../data/profile";

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="mx-auto w-full max-w-7xl px-5 pb-16 sm:px-8">
      <div className="screen rounded-[var(--radius-screen)] px-6 py-12 sm:px-10 sm:py-16 lg:px-14">
        <h2
          id="contact-heading"
          className="font-display max-w-[18ch] text-balance text-[clamp(2.1rem,5.4vw,4.25rem)]"
        >
          Hiring for Android or TV? Email me.
        </h2>
        <p className="mt-5 text-lg text-muted">{profile.available}.</p>
        <KeyLegend large className="mt-12 border-t border-line pt-8" />
      </div>
    </section>
  );
}
