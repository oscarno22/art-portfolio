import Link from "next/link";
import CutoutText from "./CutoutText";

type Props = {
  /** Which nav link to mark as the current page. */
  current?: "about" | "art";
};

const NAV = [
  { key: "about", href: "/about", label: "About Me" },
  { key: "art", href: "/gallery", label: "My Art" },
] as const;

/** Strip across the top of every page except the splash. */
export default function Header({ current }: Props) {
  return (
    <header className="border-b-2 border-ink bg-kraft-dim/60 px-5 sm:px-8 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <Link
        href="/"
        className="inline-block transition-transform hover:-rotate-2"
      >
        <CutoutText text="MY GALLERY" size="sm" seed="header" />
      </Link>
      <nav className="flex gap-5 sm:gap-8 font-marker text-lg sm:text-xl text-ink">
        {NAV.map((item) => (
          <Link
            key={item.key}
            href={item.href}
            aria-current={current === item.key ? "page" : undefined}
            className={[
              "underline-offset-[6px] decoration-[3px] hover:underline",
              current === item.key
                ? "underline decoration-magenta"
                : "decoration-ink",
            ].join(" ")}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
