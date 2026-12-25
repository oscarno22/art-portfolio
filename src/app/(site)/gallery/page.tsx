import Image from "next/image";
import Header from "@/components/Header";
import CutoutText from "@/components/CutoutText";
import TapedPhoto from "@/components/TapedPhoto";
import { sanityFetch } from "@/sanity/lib/live";
import {
  allArtworksQuery,
  artworksByCategoryQuery,
  allCategoriesQuery,
} from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import { pillClass } from "@/components/styles";

type Artwork = {
  _id: string;
  title: string;
  slug: { current: string };
  mainImage?: {
    asset: {
      _id: string;
      metadata: { dimensions: { width: number; height: number } };
    };
    alt?: string;
  };
  medium?: string;
  year?: number;
  status?: "display" | "forSale" | "sold";
  price?: number;
};

type Category = {
  _id: string;
  title: string;
  slug: { current: string };
};

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;

  const [artworkResult, categoryResult] = await Promise.all([
    category
      ? sanityFetch({ query: artworksByCategoryQuery, params: { category } })
      : sanityFetch({ query: allArtworksQuery }),
    sanityFetch({ query: allCategoriesQuery }),
  ]);

  const artworks = (artworkResult.data ?? []) as Artwork[];
  const categories = (categoryResult.data ?? []) as Category[];

  return (
    <main>
      <Header current="art" />

      <div className="px-5 sm:px-8 py-12 max-w-7xl mx-auto">
        <div className="flex flex-col items-center gap-8 mb-14">
          <CutoutText as="h1" text="MY ART" size="lg" seed="gallery" />

          {categories.length > 0 && (
            <div className="flex gap-3 flex-wrap justify-center">
              <a href="/gallery" className={pillClass(!category)}>
                All
              </a>
              {categories.map((cat) => (
                <a
                  key={cat._id}
                  href={`/gallery?category=${cat.slug.current}`}
                  className={pillClass(category === cat.slug.current)}
                >
                  {cat.title}
                </a>
              ))}
            </div>
          )}
        </div>

        {artworks.length === 0 ? (
          <p className="paper-scrap mx-auto max-w-sm px-6 py-5 text-center font-typewriter">
            No works in this category yet.
          </p>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-x-10">
            {artworks.map((artwork, i) => {
              const w =
                artwork.mainImage?.asset?.metadata?.dimensions?.width ?? 600;
              const h =
                artwork.mainImage?.asset?.metadata?.dimensions?.height ?? 600;
              return (
                <a
                  key={artwork._id}
                  href={`/artwork/${artwork.slug.current}`}
                  className="group block break-inside-avoid pt-4 mb-12"
                >
                  <TapedPhoto index={i} interactive>
                    <div className="relative bg-paper-dim overflow-hidden">
                      {artwork.mainImage ? (
                        <Image
                          src={urlFor(artwork.mainImage).width(700).url()}
                          alt={artwork.mainImage.alt ?? artwork.title}
                          width={w}
                          height={h}
                          className="w-full h-auto"
                        />
                      ) : (
                        <div className="aspect-square flex items-center justify-center text-navy/60 text-sm italic">
                          No image yet
                        </div>
                      )}
                      {artwork.status === "sold" && (
                        <div className="absolute inset-0 bg-ink/35 flex items-center justify-center">
                          <span className="stamp bg-paper text-magenta text-xl sm:text-2xl -rotate-12">
                            Sold
                          </span>
                        </div>
                      )}
                    </div>
                    <p className="mt-3 px-1 font-typewriter text-ink text-base leading-snug">
                      {artwork.title}
                    </p>
                    {(artwork.medium || artwork.year) && (
                      <p className="px-1 text-sm text-navy/75 mt-0.5">
                        {[artwork.medium, artwork.year]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    )}
                  </TapedPhoto>
                </a>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
