import { ArrowUp } from "lucide-react";
import { profile } from "../data/profile";

export function Footer() {
  return (
    <footer className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-5 pb-10 text-sm text-muted sm:px-8">
      <p>
        © {new Date().getFullYear()} {profile.name}
      </p>
      <a href="#top" className="inline-flex min-h-11 items-center gap-2 font-medium text-fg underline-offset-4 hover:underline">
        <ArrowUp size={15} aria-hidden="true" />
        Back to top
      </a>
    </footer>
  );
}
