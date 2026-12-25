import Image from "next/image";
import Link from "next/link";
import { sanityFetch } from "@/sanity/lib/live";
import {
  allArtworksQuery,
  boxNowQuery,
  featuredArtworksQuery,
  upcomingStopsQuery,
} from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import CutoutText from "@/components/CutoutText";
import TapedPhoto from "@/components/TapedPhoto";
import {
  isBoxOut,
  stopDayLabel,
  todayInMatthews,
  untilLabel,
  type BoxNow,
  type LiveBox,
  type Stop,
} from "@/lib/stops";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site";

// Rendered per visit, uncached: "I'm out right now" has to be true at the
// moment someone looks, and it expires at a set time with no content change.
export const dynamic = "force-dynamic";
// Needed as well: force-dynamic alone leaves sanityFetch's results cached,
// because those fetches set their own revalidate time.
export const fetchCache = "force-no-store";

const SPLASH_PHOTOS = 5;

type Artwork = {
  _id: string;
  title: string;
  slug: { current: string };
  mainImage?: { asset: object; alt?: string };
};

export default async function Splash() {
  const today = todayInMatthews();

  const [featuredResult, stopsResult, boxResult] = await Promise.all([
    sanityFetch({ query: featuredArtworksQuery }),
    sanityFetch({ query: upcomingStopsQuery, params: { today } }),
    sanityFetch({ query: boxNowQuery }),
  ]);

  let artworks = (featuredResult.data ?? []) as Artwork[];
  // Nothing marked Featured yet: show the newest pieces rather than nothing.
  if (artworks.length === 0) {
    const { data } = await sanityFetch({ query: allArtworksQuery });
    artworks = (data ?? []) as Artwork[];
  }
  artworks = artworks.filter((a) => a.mainImage).slice(0, SPLASH_PHOTOS);

  const nextStop = ((stopsResult.data ?? []) as Stop[])[0];
  const box = boxResult.data as BoxNow | null;

  return (
    <main className="flex-1 flex flex-col items-center px-5 pt-10 pb-16 sm:pt-14 overflow-x-hidden">
      {/* Out right now beats the next planned stop. */}
      {isBoxOut(box) ? (
        <BoxNowNote box={box} />
      ) : (
        nextStop && <NextStopNote stop={nextStop} today={today} />
      )}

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

function BoxNowNote({ box }: { box: LiveBox }) {
  return (
    <Link
      href="/about#where"
      className="tape paper-scrap mb-12 max-w-md -rotate-1 px-6 pt-7 pb-5 text-center font-typewriter hover:rotate-0 transition-transform"
    >
      <span className="stamp text-magenta text-lg">Out right now</span>
      <span className="block mt-4 text-base">The Bruce is parked at</span>
      <strong className="block mt-1 font-marker font-normal text-2xl text-ink leading-tight">
        {box.place}
      </strong>
      <span className="block mt-1">until {untilLabel(box.until)}</span>
      <span className="block mt-3 font-marker text-ink">come find it →</span>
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
          The Bruce is out at <strong>{stop.place}</strong>
          {stop.time ? `, ${stop.time}` : ""}
        </>
      ) : (
        <>
          Next stop for The Bruce: <strong>{day}</strong> · {stop.place}
        </>
      )}
      {stop.maybe && (
        <span className="block mt-1 text-xs text-navy">
          (weather/work permitting)
        </span>
      )}
      <span className="block mt-2 font-marker text-ink">
        where&apos;s The Bruce? →
      </span>
    </Link>
  );
}
