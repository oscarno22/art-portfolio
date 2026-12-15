import Image from "next/image";
import Link from "next/link";
import { sanityFetch } from "@/sanity/lib/live";
import {
  allArtworksQuery,
  featuredArtworksQuery,
  upcomingStopsQuery,
} from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import CutoutText from "@/components/CutoutText";
import TapedPhoto from "@/components/TapedPhoto";
import { stopDayLabel, todayInMatthews, type Stop } from "@/lib/stops";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site";

// Re-render at least hourly so "today" moves on and a finished stop drops
// off the note even when no content changes.
export const revalidate = 3600;

const SPLASH_PHOTOS = 5;

type Artwork = {
  _id: string;
  title: string;
  slug: { current: string };
  mainImage?: { asset: object; alt?: string };
};

export default async function Splash() {
  const today = todayInMatthews();

  const [featuredResult, stopsResult] = await Promise.all([
    sanityFetch({ query: featuredArtworksQuery }),
    sanityFetch({ query: upcomingStopsQuery, params: { today } }),
  ]);

  let artworks = (featuredResult.data ?? []) as Artwork[];
  // Nothing marked Featured yet: show the newest pieces rather than nothing.
  if (artworks.length === 0) {
    const { data } = await sanityFetch({ query: allArtworksQuery });
    artworks = (data ?? []) as Artwork[];
  }
  artworks = artworks.filter((a) => a.mainImage).slice(0, SPLASH_PHOTOS);

  const nextStop = ((stopsResult.data ?? []) as Stop[])[0];

  return (
    <main className="flex-1 flex flex-col items-center px-5 pt-10 pb-16 sm:pt-14 overflow-x-hidden">
      {nextStop && <NextStopNote stop={nextStop} today={today} />}

      <CutoutText as="h1" text="MY GALLERY" size="xl" seed="splash" />
      <p className="font-marker text-2xl sm:text-3xl text-ink mt-6 -rotate-2">
        by Dink Nolen III
      </p>

      {artworks.length > 0 && (
        <div className="mt-14 flex flex-wrap justify-center gap-x-5 gap-y-10 sm:gap-x-8 max-w-6xl">
          {artworks.map((artwork, i) => (
            <Link
              key={artwork._id}
              href={`/artwork/${artwork.slug.current}`}
              className="group block w-[44%] sm:w-48 lg:w-56"
            >
              <TapedPhoto index={i} interactive>
                <div className="aspect-[4/5] bg-paper-dim overflow-hidden">
                  <Image
                    src={urlFor(artwork.mainImage!)
                      .width(480)
                      .height(600)
                      .url()}
                    alt={artwork.mainImage!.alt ?? artwork.title}
                    width={480}
                    height={600}
                    className="w-full h-full object-cover"
                    priority={i < 2}
                  />
                </div>
              </TapedPhoto>
            </Link>
          ))}
        </div>
      )}

      <nav
        aria-label="Pages"
        className="mt-16 flex flex-col sm:flex-row items-center gap-10 sm:gap-16"
      >
        <SplashButton
          href="/about"
          text="ABOUT ME"
          caption="meet Dink →"
          tilt="-rotate-2"
        />
        <SplashButton
          href="/gallery"
          text="MY ART"
          caption="see the work →"
          tilt="rotate-2"
        />
      </nav>

      <p className="mt-16 font-typewriter text-sm text-ink text-center">
        Matthews, North Carolina
        <span aria-hidden="true"> · </span>
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4 decoration-2 hover:decoration-magenta"
        >
          @{INSTAGRAM_HANDLE} on Instagram
        </a>
      </p>
    </main>
  );
}

function SplashButton({
  href,
  text,
  caption,
  tilt,
}: {
  href: string;
  text: string;
  caption: string;
  tilt: string;
}) {
  return (
    <Link
      href={href}
      className={`tape paper-scrap block px-6 pt-7 pb-4 ${tilt} transition-transform duration-200 hover:rotate-0 hover:scale-105`}
    >
      <CutoutText text={text} size="lg" seed={`btn-${text}`} />
      <span
        aria-hidden="true"
        className="block mt-3 text-center font-marker text-lg text-ink"
      >
        {caption}
      </span>
    </Link>
  );
}

function NextStopNote({ stop, today }: { stop: Stop; today: string }) {
  const day = stopDayLabel(stop.date, today);
  const isToday = day === "TODAY";

  return (
    <Link
      href="/about#where"
      className="tape paper-scrap mb-12 max-w-md rotate-1 px-5 pt-5 pb-4 text-center font-typewriter text-sm sm:text-base hover:rotate-0 transition-transform"
    >
      {isToday ? (
        <>
          <span className="stamp text-magenta text-xs mr-2">Today</span>
          The Box is out at <strong>{stop.place}</strong>
          {stop.time ? `, ${stop.time}` : ""}
        </>
      ) : (
        <>
          Next Art in a Box stop: <strong>{day}</strong> · {stop.place}
        </>
      )}
      {stop.maybe && (
        <span className="block mt-1 text-xs text-navy">
          (weather/work permitting)
        </span>
      )}
      <span className="block mt-2 font-marker text-ink">
        where&apos;s the box? →
      </span>
    </Link>
  );
}
