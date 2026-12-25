# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Art portfolio site for a Matthews, NC mixed-media/painting artist (Dink Nolen III) with an "Appalachian low-country punk" aesthetic. The site is called **My Gallery**. Built to display work now, sell it later (Phase 2). Hosted on Vercel.

### Pages and look

Three pages, as the artist asked for: a splash (`/`), **About Me** (`/about`) and **My Art** (`/gallery` — the URL is kept because revalidation code points at it). Contact lives at the bottom of About Me (`/about#contact`); `/contact` redirects there from `next.config.ts`. Donations were removed on purpose. His email and Instagram (@dink3rd) are constants in `src/lib/site.ts`.

Everything should look DIY: cardboard background, cut-out ransom-note letters, masking tape, paper scraps.

- `CutoutText` renders headings as cut-out letters. The letter styles come from a deterministic hash, so never use `Math.random` there; that would cause hydration mismatches.
- `TapedPhoto` is the white-matted, taped, tilted photo frame.
- `globals.css` holds the `tape`, `paper-scrap`, `stamp` and `torn-1..3` utilities and the font faces (`font-anton`, `font-bungee`, `font-typewriter`, `font-marker`).
- Keep body text in `ink` on `paper-scrap` panels. Only `ink` and `navy` are readable as small text directly on kraft.

### The Bruce

**The Bruce** is Dink's white Scion, his mobile gallery studio: he drives it to different spots as a pop-up gallery. Always call it "The Bruce" on the site and in the Studio. "My Art in a Box" is only its nickname, used once as an a.k.a. on About Me. Never shorten it to "the Box". Code names (`boxNow`, `artInABoxImage`, `#box`) keep the old wording because published content and links depend on them.

- Its photo and blurb come from the `siteSettings` singleton, and the page has fallbacks for both.
- "I'm out right now" is the `boxNow` singleton, pinned at the top of the Studio so he can post it from his phone. Always check it with `isBoxOut` (`src/lib/stops.ts`): it shows only while `out` is on and `until` hasn't passed, so a forgotten check-in takes itself down. He types it in by hand; don't add location tracking.
- Upcoming stops are `stop` documents, shown in "Where's The Bruce?" on About Me and as a note on the splash. Keep that section to where the car is, with no taglines. The invite under it says "We can pull up on request" and links to `#contact`; it deliberately doesn't use an email link.
- He works a job, so stops are irregular. An empty list is the normal state and has its own copy.
- Stops filter on `date >= $today`, with `$today` taken in `America/New_York` (`src/lib/stops.ts`).
- `/` and `/about` render per visit, uncached, so a check-in is right the moment someone looks. They need both `dynamic = "force-dynamic"` and `fetchCache = "force-no-store"`: the first alone leaves `sanityFetch` results cached, because those fetches set their own revalidate time.

### Scrapbook

`siteSettings.scrapbook` holds photos of Dink, shows and flyers for About Me. The first photo is the portrait next to his bio and the rest fill the Scrapbook section. Photos of a single artwork belong in `artwork` instead.

### Payments are off

The owner turned payments off on 2026-12-25 while deciding how to handle the money. `src/lib/payments.ts` is the one switch: payments are on only when `PAYMENTS_ENABLED` is exactly `"true"`, and changing it needs a redeploy. While off, for-sale pieces show "Price on request / Inquire" and `/api/checkout` returns 503. Any new way to pay must check `paymentsEnabled` on the server too. The Stripe webhook ignores the switch on purpose, so a checkout that was already open still marks its piece sold.

## Stack

- **Next.js 16** (App Router) — see `AGENTS.md` for important notes on this version
- **TypeScript** with path alias `@/*` → `src/*`
- **Tailwind CSS** (v4, PostCSS-based — no `tailwind.config.js`)
- **Sanity.io** — CMS for artwork content; studio embedded at `/studio`
- `next-sanity`, `@sanity/image-url`, `sanity`

## Commands

```bash
npm run dev      # start dev server at localhost:3000
npm run build    # production build
npm run lint     # ESLint
```

## Environment variables

Copy `.env.local.example` → `.env.local` and fill in values. Required:

| Variable                             | Purpose                                                             |
| ------------------------------------ | ------------------------------------------------------------------- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`      | Sanity project ID (from sanity.io/manage)                           |
| `NEXT_PUBLIC_SANITY_DATASET`         | Defaults to `production`                                            |
| `SANITY_API_READ_TOKEN`              | Server-side draft/preview fetching                                  |
| `SANITY_API_WRITE_TOKEN`             | Server-only — sets artwork `status: "sold"` from the Stripe webhook |
| `PAYMENTS_ENABLED`                   | `true` to take payments; anything else, or unset, is off            |
| `STRIPE_SECRET_KEY`                  | Stripe secret key (sk*test*… until going live)                      |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (pk*test*…)                                  |
| `STRIPE_WEBHOOK_SECRET`              | Signing secret for `/api/webhooks/stripe`                           |
| `NEXT_PUBLIC_SITE_URL`               | Base URL used to build Stripe success/cancel redirect URLs          |
| `SANITY_REVALIDATE_SECRET`           | Shared secret for the Sanity → `/api/revalidate` webhook            |

## Sanity setup

First-time setup requires creating a Sanity project and connecting it:

```bash
npx sanity init --env   # creates project, writes NEXT_PUBLIC_SANITY_PROJECT_ID to .env.local
```

The embedded Sanity Studio runs at `http://localhost:3000/studio` (defined in `src/app/studio/[[...tool]]/page.tsx`). The studio config lives in `sanity.config.ts` at the project root.

## Architecture

```
src/
├── app/
│   ├── (site)/               # Public site — its layout renders <SanityLive />
│   │   ├── layout.tsx
│   │   ├── page.tsx          # Splash
│   │   ├── about/ gallery/ artwork/[slug]/ checkout/
│   ├── api/                  # Route handlers (outside the live subscription)
│   ├── studio/[[...tool]]/   # Embedded Sanity Studio (client component)
│   ├── layout.tsx            # Root layout — <html>/<body>, fonts
│   └── globals.css           # Color tokens, fonts, sharpie/tape/torn/stamp utilities
├── components/
│   ├── CutoutText.tsx        # Ransom-note cut-out lettering
│   ├── TapedPhoto.tsx        # Taped, tilted photo frame
│   └── styles.ts             # Shared class recipes (inputs, buttons, pills)
├── lib/
│   ├── payments.ts           # Payments on/off switch
│   ├── site.ts               # Contact email + Instagram
│   └── stops.ts              # Stop dates for The Bruce ("today" in Matthews)
└── sanity/
    ├── lib/
    │   ├── client.ts          # client (CDN) + freshClient (no CDN, authoritative)
    │   ├── live.ts            # sanityFetch + SanityLive (Live Content API)
    │   ├── image.ts           # urlFor() helper wrapping @sanity/image-url
    │   └── queries.ts         # All GROQ queries as named exports
    └── schemaTypes/
        ├── artwork.ts         # Main content type
        ├── category.ts        # Artwork categories
        ├── stop.ts            # Planned stops for The Bruce (date, place, optional time/address)
        ├── boxNow.ts          # Singleton — "I'm out right now" check-in
        ├── siteSettings.ts    # Singleton — pinned in src/sanity/structure.ts
        └── index.ts           # Re-exports schemaTypes array for sanity.config.ts
```

### Data fetching pattern

Render with `sanityFetch` from `@/sanity/lib/live`. It wraps the CDN client with the Live Content API, so published changes reach open pages without a refresh. Cached results are refreshed after 60 seconds (`fetchOptions` in `live.ts`), because live updates only arrive while someone has the site open. It returns `{ data, sourceMap, tags }` — destructure `data`. All queries live in `src/sanity/lib/queries.ts`; add new ones there rather than inline.

```ts
import { sanityFetch } from "@/sanity/lib/live";
import { allArtworksQuery } from "@/sanity/lib/queries";

const { data: artworks } = await sanityFetch({ query: allArtworksQuery });
```

Two deliberate exceptions:

- **`generateStaticParams`** uses the plain `client` with `perspective: "published"` — it runs at build time where a live subscription is meaningless.
- **`freshClient`** (no CDN) is for reads where staleness is a correctness bug, notably the checkout availability guard in `api/checkout/route.ts`. Never use `sanityFetch` in a route handler.

`<SanityLive />` renders in `src/app/(site)/layout.tsx`, **not** the root layout — over the embedded Studio it causes reload loops. Keep `/studio` and `/api` outside the `(site)` group.

### Images

Use `urlFor()` from `@/sanity/lib/image` to build Sanity CDN URLs. The `cdn.sanity.io` domain is whitelisted in `next.config.ts` for `next/image`.

```ts
import { urlFor } from "@/sanity/lib/image";
<Image src={urlFor(artwork.mainImage).width(800).url()} ... />
```

### Artwork schema fields

`artwork` documents have: `title`, `slug`, `mainImage` (with `alt`), `medium`, `dimensions`, `year`, `category` (ref), `description` (block), `featured` (bool), `status`, `price` (number).

`status` is a required enum — `"display"` (shown but not for sale), `"forSale"`, or `"sold"` — and is the single source of truth for availability. It replaced an earlier pair of `forSale`/`sold` booleans, which could encode the same state two different ways and hid the `sold` field exactly when it was needed to re-list a piece. Keep it one field: a purchase sets `status: "sold"`, and re-listing after a refund is one change in the Studio.

`price` is hidden only when `status` is `"display"` — it stays visible on sold pieces so it survives a re-list — and is required when `status` is `"forSale"`. The artwork page renders a branch for every status, including a "price on request" fallback, so no state renders blank.

## Deploying to Vercel

1. Push to GitHub and import the repo in Vercel.
2. Add the three env vars in Vercel's project settings.
3. In Sanity project settings → API → CORS origins, add the Vercel deployment URL.
4. In Sanity project settings → API → Tokens, the read token must be added as `SANITY_API_READ_TOKEN`.
