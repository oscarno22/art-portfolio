/**
 * Ransom-note lettering: every character is its own scrap of paper with its
 * own face, color, tilt and scissor-cut edge.
 *
 * The look is chosen by a deterministic hash of (seed, index, char) — never
 * Math.random — so the server and client render identical markup and the
 * same word always looks the same. Pass a different `seed` to give two
 * headings with the same text different letters.
 *
 * Screen readers get the plain text from a visually hidden span; the letter
 * scraps are aria-hidden.
 */

const FACES = [
  "font-anton",
  "font-bungee",
  "font-typewriter font-bold",
  "font-serif font-black italic",
  "font-marker",
];

// Each pairing clears WCAG AA (see the notes in globals.css).
const SWATCHES = [
  "bg-navy text-paper",
  "bg-paper text-ink",
  "bg-magenta text-paper",
  "bg-ink text-paper",
  "bg-teal text-paper",
  "bg-white text-ink",
  "bg-purple text-paper",
];

const EDGES = ["torn-1", "torn-2", "torn-3"];

const SIZES = {
  sm: "text-lg sm:text-xl",
  md: "text-2xl sm:text-3xl",
  lg: "text-3xl sm:text-5xl",
  xl: "text-5xl sm:text-7xl lg:text-8xl",
} as const;

/** FNV-1a — small, fast, and stable across server and browser. */
function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

type Props = {
  text: string;
  size?: keyof typeof SIZES;
  as?: "h1" | "h2" | "h3" | "span";
  seed?: string;
  className?: string;
  /** Center the words when they wrap. Default true. */
  center?: boolean;
};

export default function CutoutText({
  text,
  size = "lg",
  as: Tag = "span",
  seed = "",
  className = "",
  center = true,
}: Props) {
  let letterIndex = 0;
  let prevSwatch = -1;
  let prevFace = -1;

  const words = text.split(/\s+/).filter(Boolean);

  return (
    <Tag
      className={[
        "flex flex-wrap gap-x-[0.35em] gap-y-[0.15em] leading-none",
        center ? "justify-center" : "justify-start",
        SIZES[size],
        className,
      ].join(" ")}
    >
      <span className="sr-only">{text}</span>
      {words.map((word, w) => (
        // A word never breaks across lines; words wrap as units.
        <span
          key={w}
          aria-hidden="true"
          // drop-shadow on the word, not the letter: a letter's clip-path
          // would cut its own shadow off. Here it follows the torn edges and
          // keeps white scraps visible on white paper.
          className="inline-flex whitespace-nowrap drop-shadow-[1px_2px_0_rgba(16,19,46,0.35)]"
        >
          {Array.from(word).map((char) => {
            const i = letterIndex++;
            const h = hash(`${seed}:${i}:${char}`);

            // Nudge off a repeat so neighbours never share a color or face.
            let swatch = h % SWATCHES.length;
            if (swatch === prevSwatch) swatch = (swatch + 1) % SWATCHES.length;
            prevSwatch = swatch;

            let face = (h >>> 4) % FACES.length;
            if (face === prevFace) face = (face + 1) % FACES.length;
            prevFace = face;

            const edge = EDGES[(h >>> 8) % EDGES.length];
            const rotate = ((h >>> 12) % 13) - 6; // −6°…+6°
            const lift = (((h >>> 16) % 5) - 2) * 0.04; // −0.08em…+0.08em

            return (
              <span
                key={i}
                className={[
                  "inline-block px-[0.14em] pt-[0.1em] pb-[0.06em] -mx-[0.01em]",
                  FACES[face],
                  SWATCHES[swatch],
                  edge,
                ].join(" ")}
                style={{
                  transform: `translateY(${lift}em) rotate(${rotate}deg)`,
                }}
              >
                {char}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
