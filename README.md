# Art Portfolio

An artist portfolio and e-commerce site for a Matthews, NC mixed-media/painting artist with an "Appalachian low-country punk" aesthetic. Built to display work now, sell it later (Phase 2).

## Stack

- **Next.js 16** (App Router) — hosted on Vercel
- **TypeScript** with path alias `@/*` → `src/*`
- **Tailwind CSS v4** (PostCSS-based)
- **Sanity.io** — CMS with embedded Studio at `/studio`
- **Stripe** — Checkout Sessions + webhook to mark artwork as sold

This site runs at **$0/month** — see [COSTS.md](COSTS.md) for the per-service breakdown and the
one gotcha (Sanity member roles) to watch when the trial converts to the Free plan.

## Architecture

![Architecture diagram](architecture.png)

Key data flows:

1. Server Components fetch published artworks via `sanityFetch` (Sanity Live Content API), so Studio edits appear on the site without a redeploy or refresh
2. The embedded Sanity Studio (`/studio`) manages artwork documents
3. Sanity webhooks hit `/api/revalidate` as a fallback if a visitor's live connection drops
4. Stripe Checkout Sessions handle purchases; Stripe webhooks hit `/api/webhooks/stripe` to set artwork `status: "sold"` via a server-only write token

## Getting Started

```bash
cp .env.local.example .env.local   # fill in required variables
npm install
npm run dev                         # localhost:3000, Studio at /studio
```

## Environments

Production is isolated: branch previews (including Dependabot PRs, which run new npm code at build time) never hold a production secret.

| Environment    | Deployed from                                      | Sanity                                                | Stripe                       | Header badge |
| -------------- | -------------------------------------------------- | ----------------------------------------------------- | ---------------------------- | ------------ |
| **Local**      | `npm run dev`                                      | whatever `.env.local` points at (use the preview one) | test mode                    | Local        |
| **Preview**    | every non-`main` branch, behind Vercel login (SSO) | project `art-portfolio-preview`, seeded copy          | test mode, its own keys      | Preview      |
| **Production** | `main`                                             | the real project, `production` dataset                | test now; live once launched | none         |

- **Every Vercel env var targets exactly one of Production or Preview.** Never copy a production secret into Preview. Sanity tokens cover a whole project, not one dataset, which is why previews get a separate project and not just a second dataset.
- **The guard.** [`src/lib/env-rules.ts`](src/lib/env-rules.ts) makes `getStripe()` throw if a live key (`sk_live_`/`rk_live_`) shows up anywhere but `VERCEL_ENV=production`. There is no override.
- **Preview leaves unset:** `NEXT_PUBLIC_SITE_URL` (falls back to the request origin or `VERCEL_BRANCH_URL`), `STRIPE_WEBHOOK_SECRET` (SSO answers Stripe's POST before the app does, so test webhooks locally with `stripe listen`), and `RESEND_API_KEY`/`ARTIST_EMAIL` unless you point `ARTIST_EMAIL` at yourself.
- **Sanity CORS** for the preview project: `http://localhost:3000` and `https://*-oscarno22s-projects.vercel.app` (allow credentials, for the embedded Studio).
- **Re-seeding preview content** (it drifts from production over time; re-seed whenever that matters):

  ```bash
  # with the production project in env
  npx sanity dataset export production prod.tar.gz
  # with the preview project in env
  npx sanity dataset import prod.tar.gz production --replace
  ```

- **CI** builds against the preview project: set `NEXT_PUBLIC_SANITY_PROJECT_ID` (and optionally `NEXT_PUBLIC_SANITY_DATASET`) as GitHub Actions _variables_. Project IDs are public, so they aren't secrets.

## Environment Variables

| Variable                             | Purpose                                              |
| ------------------------------------ | ---------------------------------------------------- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID`      | Sanity project ID                                    |
| `NEXT_PUBLIC_SANITY_DATASET`         | Defaults to `production`                             |
| `SANITY_API_READ_TOKEN`              | Server-side draft/preview fetching                   |
| `SANITY_API_WRITE_TOKEN`             | Marks artwork `sold` from Stripe webhook             |
| `STRIPE_SECRET_KEY`                  | Stripe secret key                                    |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key                               |
| `STRIPE_WEBHOOK_SECRET`              | Signing secret for `/api/webhooks/stripe`            |
| `NEXT_PUBLIC_SITE_URL`               | Base URL for Stripe redirect URLs                    |
| `SANITY_REVALIDATE_SECRET`           | Shared secret for Sanity → `/api/revalidate` webhook |

## Commands

```bash
npm run dev      # start dev server
npm run build    # production build
npm run lint     # ESLint
npm test         # unit tests (Node's built-in runner)
npm run format   # Prettier
```

## Project Structure

```
src/
├── app/
│   ├── studio/[[...tool]]/    # Embedded Sanity Studio
│   ├── api/
│   │   ├── checkout/          # Creates Stripe Checkout Sessions
│   │   ├── webhooks/stripe/   # Handles payment success, marks artwork sold
│   │   └── revalidate/        # ISR revalidation triggered by Sanity webhook
│   ├── layout.tsx
│   └── page.tsx
└── sanity/
    ├── lib/
    │   ├── client.ts          # CDN client + preview client
    │   ├── image.ts           # urlFor() helper
    │   └── queries.ts         # All GROQ queries
    └── schemaTypes/
        ├── artwork.ts         # title, slug, image, medium, dimensions, year,
        │                      # category, description, featured, status, price
        ├── category.ts
        └── index.ts
```

## Deploying to Vercel

1. Push to GitHub and import the repo in Vercel
2. Add environment variables in Vercel project settings, each scoped to Production **or** Preview (see [Environments](#environments))
3. In Sanity → API → CORS origins, add the Vercel deployment URL (production project) and the preview wildcard (preview project)
4. Set up Stripe webhook pointing to `https://<your-domain>/api/webhooks/stripe`
