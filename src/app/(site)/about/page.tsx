import Image from "next/image";
import Header from "@/components/Header";
import CommissionForm from "@/components/CommissionForm";
import CutoutText from "@/components/CutoutText";
import TapedPhoto from "@/components/TapedPhoto";
import { sanityFetch } from "@/sanity/lib/live";
import { siteSettingsQuery, upcomingStopsQuery } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import {
  isSoon,
  mapUrl,
  stopDayLabel,
  todayInMatthews,
  type Stop,
} from "@/lib/stops";
import {
  CONTACT_EMAIL as EMAIL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
} from "@/lib/site";

// Re-render at least hourly so finished stops drop off on their own, even
// when no content changes.
export const revalidate = 3600;

const DEFAULT_BOX_TEXT =
  "The Bruce is a little white Scion, and now it's My Art in a Box: a mobile gallery studio that takes the work out of the house and parks it wherever folks are. Check below for where it'll be next.";

type Settings = {
  artInABoxImage?: {
    asset?: {
      _id: string;
      metadata?: { dimensions?: { width: number; height: number } };
    };
    alt?: string;
  };
  artInABoxText?: string;
} | null;

export default async function AboutPage() {
  const today = todayInMatthews();
  const [settingsResult, stopsResult] = await Promise.all([
    sanityFetch({ query: siteSettingsQuery }),
    sanityFetch({ query: upcomingStopsQuery, params: { today } }),
  ]);
  const settings = settingsResult.data as Settings;
  const stops = (stopsResult.data ?? []) as Stop[];

  const boxImage = settings?.artInABoxImage?.asset
    ? settings.artInABoxImage
    : null;
  const boxText = settings?.artInABoxText?.trim() || DEFAULT_BOX_TEXT;

  return (
    <main>
      <Header current="about" />

      <div className="px-5 sm:px-8 py-12 sm:py-16 max-w-3xl mx-auto">
        <CutoutText as="h1" text="ABOUT ME" size="lg" seed="about" />

        <div className="paper-scrap -rotate-[0.6deg] mt-10 px-6 sm:px-10 py-8">
          <p className="font-typewriter text-lg mb-5">Dink Nolen III</p>
          <div className="space-y-5 leading-relaxed">
            <p>
              Dink Nolen III is a mixed-media and painting artist based in
              Matthews, North Carolina, just outside Charlotte — a stretch of
              the state that sits at a rare crossroads, close enough to feel the
              pull of the Appalachian mountains to the west and the Low Country
              coast to the east. That geography lives in his work.
            </p>
            <p>
              His practice spans painting, collage, and mixed media, drawing on
              the textures and rhythms of the Carolinas — raw and layered,
              unhurried but alive. He calls it Appalachian low-country punk: a
              sensibility that finds beauty in weathered things and honest
              places.
            </p>
            <p>
              His work is rooted in a simple belief: that where you&apos;re from
              shapes what you make, and that the heart of the Carolinas is worth
              putting on canvas.
            </p>
          </div>
        </div>

        {/* ── My Art in a Box ─────────────────────────────────────── */}
        <section id="box" className="mt-24 scroll-mt-8">
          <CutoutText as="h2" text="MY ART IN A BOX" size="md" seed="box" />
          <p className="mt-4 text-center font-marker text-xl text-ink">
            (mobile gallery studio)
          </p>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-10 items-start">
            <div className="pt-3">
              {boxImage ? (
                <TapedPhoto index={1}>
                  <Image
                    src={urlFor(boxImage).width(800).url()}
                    alt={boxImage.alt ?? "My Art in a Box — the white Scion"}
                    width={boxImage.asset?.metadata?.dimensions?.width ?? 800}
                    height={boxImage.asset?.metadata?.dimensions?.height ?? 600}
                    className="w-full h-auto"
                  />
                </TapedPhoto>
              ) : (
                <div className="aspect-[4/3] border-[3px] border-dashed border-ink/60 bg-kraft-dim/40 flex items-center justify-center rotate-1">
                  <p className="font-marker text-xl text-ink">
                    photo goes here
                  </p>
                </div>
              )}
            </div>
            <div className="tape paper-scrap rotate-1 px-6 pt-8 pb-6 leading-relaxed whitespace-pre-line">
              {boxText}
            </div>
          </div>
        </section>

        {/* ── Where's the Box? ────────────────────────────────────── */}
        <section id="where" className="mt-20 scroll-mt-8">
          <CutoutText as="h2" text="WHERE'S THE BOX?" size="md" seed="where" />

          {stops.length > 0 ? (
            <ul className="mt-10 space-y-8">
              {stops.map((stop, i) => (
                <StopCard key={stop._id} stop={stop} today={today} index={i} />
              ))}
            </ul>
          ) : (
            <div className="tape paper-scrap -rotate-1 mt-10 mx-auto max-w-md px-6 pt-8 pb-6 text-center">
              <p className="font-marker text-xl leading-snug">
                The Box pops up when Dink&apos;s off work.
              </p>
              <p className="mt-2 font-typewriter">
                Nothing on the calendar right now — check back soon.
              </p>
            </div>
          )}

          <p className="mt-8 text-center leading-relaxed">
            Want the Box at your spot or event?{" "}
            <a
              href={`mailto:${EMAIL}?subject=${encodeURIComponent("My Art in a Box")}`}
              className="font-marker text-lg text-ink underline decoration-magenta decoration-[3px] underline-offset-4 hover:decoration-ink"
            >
              Email Dink
            </a>
          </p>
          <p className="mt-3 text-center leading-relaxed">
            Follow along on Instagram:{" "}
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-marker text-lg text-ink underline decoration-magenta decoration-[3px] underline-offset-4 hover:decoration-ink"
            >
              @{INSTAGRAM_HANDLE}
            </a>
          </p>
        </section>

        {/* ── Contact ─────────────────────────────────────────────── */}
        <section id="contact" className="mt-24 scroll-mt-8">
          <CutoutText as="h2" text="GET IN TOUCH" size="md" seed="contact" />

          <div className="paper-scrap rotate-[0.4deg] mt-10 px-6 sm:px-10 py-8">
            <p className="leading-relaxed">
              Interested in a piece, have a question about the work, or just
              want to say hello — reach out directly by email, or follow along
              on Instagram.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
              <a
                href={`mailto:${EMAIL}`}
                className="inline-block text-purple font-medium border-b-2 border-purple/40 pb-0.5 hover:border-magenta hover:text-magenta transition-colors"
              >
                {EMAIL}
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-purple font-medium border-b-2 border-purple/40 pb-0.5 hover:border-magenta hover:text-magenta transition-colors"
              >
                Instagram: @{INSTAGRAM_HANDLE}
              </a>
            </div>

            <div className="mt-10 pt-8 border-t-2 border-dashed border-ink/30">
              <p className="font-typewriter text-lg mb-2">Commission a piece</p>
              <p className="leading-relaxed mb-6">
                Interested in a custom work? Share what you have in mind and
                Dink will be in touch to discuss.
              </p>
              <CommissionForm />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function StopCard({
  stop,
  today,
  index,
}: {
  stop: Stop;
  today: string;
  index: number;
}) {
  const day = stopDayLabel(stop.date, today);
  const soon = isSoon(stop.date, today);

  return (
    <li
      className={`tape paper-scrap px-6 pt-7 pb-5 ${index % 2 ? "rotate-[0.8deg]" : "-rotate-[0.8deg]"}`}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {soon ? (
          <span className="stamp text-magenta text-lg">{day}</span>
        ) : (
          <span className="font-bungee text-lg text-navy">{day}</span>
        )}
        {stop.time && (
          <span className="font-typewriter text-ink">{stop.time}</span>
        )}
        {stop.maybe && (
          <span className="stamp text-teal text-[0.7rem] rotate-3">
            weather/work permitting
          </span>
        )}
      </div>
      <p className="mt-3 font-marker text-2xl text-ink leading-tight">
        {stop.place}
      </p>
      {stop.note && <p className="mt-1 text-navy">{stop.note}</p>}
      {stop.address && (
        <a
          href={mapUrl(stop.address)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block mt-2 font-typewriter text-sm text-purple underline underline-offset-4 hover:text-magenta"
        >
          {stop.address} — map →
        </a>
      )}
    </li>
  );
}
