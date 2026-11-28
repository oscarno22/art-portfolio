import Link from "next/link";
import { environmentBadge } from "@/lib/env-rules";

export default function Header() {
  // Server component: reads the deployment's env at render time. Production
  // gets no badge, so a preview or local build can't pass for the real site.
  const badge = environmentBadge(process.env);
  return (
    <header className="band border-b-2 border-ink px-6 sm:px-8 py-4 sm:py-6 flex flex-wrap items-center justify-between gap-y-3">
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="font-serif text-lg sm:text-xl tracking-wide text-paper hover:text-white transition-colors"
        >
          Dink Nolen III
        </Link>
        {badge && (
          <span
            title={badge.title}
            className="sharpie-flat bg-magenta px-2 py-0.5 text-[10px] uppercase tracking-widest text-paper"
          >
            {badge.label}
          </span>
        )}
      </div>
      <nav className="flex gap-6 sm:gap-8 text-sm text-paper/75">
        <Link href="/gallery" className="hover:text-white transition-colors">
          Work
        </Link>
        <Link href="/about" className="hover:text-white transition-colors">
          About
        </Link>
        <Link href="/contact" className="hover:text-white transition-colors">
          Contact
        </Link>
      </nav>
    </header>
  );
}
