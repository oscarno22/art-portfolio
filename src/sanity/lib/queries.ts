import { groq } from "next-sanity";

export const artworkFields = groq`
  _id,
  title,
  slug,
  mainImage { ..., asset->{ _id, metadata { dimensions { width, height } } } },
  medium,
  dimensions,
  year,
  category->{ title, slug },
  description,
  featured,
  status,
  price
`;

export const allArtworksQuery = groq`
  *[_type == "artwork"] | order(_createdAt desc) {
    ${artworkFields}
  }
`;

export const featuredArtworksQuery = groq`
  *[_type == "artwork" && featured == true] | order(_createdAt desc) {
    ${artworkFields}
  }
`;

export const artworkBySlugQuery = groq`
  *[_type == "artwork" && slug.current == $slug][0] {
    ${artworkFields}
  }
`;

export const artworksByCategoryQuery = groq`
  *[_type == "artwork" && category->slug.current == $category] | order(_createdAt desc) {
    ${artworkFields}
  }
`;

export const allCategoriesQuery = groq`
  *[_type == "category"] | order(title asc) {
    _id, title, slug, description
  }
`;

export const artworkForCheckoutQuery = groq`
  *[_type == "artwork" && slug.current == $slug][0] {
    _id, title, price, status,
    "imageUrl": mainImage.asset->url
  }
`;

/**
 * "My Art in a Box" stops from `$today` on, soonest first. Pass `$today` as
 * YYYY-MM-DD in Matthews time (see todayInMatthews in src/lib/stops.ts);
 * date fields are stored the same way, so string comparison is date order.
 */
export const upcomingStopsQuery = groq`
  *[_type == "stop" && date >= $today] | order(date asc) [0...6] {
    _id, date, place, time, maybe, address, note
  }
`;

export const siteSettingsQuery = groq`
  *[_type == "siteSettings"][0] {
    artInABoxImage { ..., asset->{ _id, metadata { dimensions { width, height } } } },
    artInABoxText
  }
`;
