/**
 * A photo print taped to the cardboard: white mat, a strip of masking tape
 * across the top, and a slight tilt. Tilts come from a fixed list indexed by
 * position so a row of photos alternates rather than all leaning one way.
 */

const TILTS = [-2.5, 1.8, -1.2, 2.6, -1.8, 1.1];

type Props = {
  index?: number;
  /** Straighten and lift on hover — for photos that are links. */
  interactive?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function tiltFor(index: number): number {
  return TILTS[index % TILTS.length];
}

export default function TapedPhoto({
  index = 0,
  interactive = false,
  className = "",
  children,
}: Props) {
  return (
    <div
      className={[
        "tape rotate-(--tilt) bg-white p-2 sm:p-2.5 pb-3 shadow-[3px_5px_0_rgba(16,19,46,0.22)]",
        interactive
          ? "transition-transform duration-300 group-hover:rotate-0 group-hover:scale-[1.02]"
          : "",
        className,
      ].join(" ")}
      // A custom property rather than an inline transform, so the hover
      // class can still straighten it.
      style={{ "--tilt": `${tiltFor(index)}deg` } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
