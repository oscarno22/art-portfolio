// Pure environment rules, kept free of imports so they can be checked with
// plain Node. See "Environments" in README.md.
//
//   main     → Vercel "production" → production Sanity project, Stripe (live once launched)
//   branches → Vercel "preview"    → art-portfolio-preview Sanity project, Stripe test mode
//   laptop   → no VERCEL_ENV        → whatever .env.local points at, Stripe test mode

type RawEnv = Record<string, string | undefined>;

export type Deployment = "production" | "preview" | "local";

export function deploymentOf(raw: RawEnv): Deployment {
  if (raw.VERCEL_ENV === "production") return "production";
  if (raw.VERCEL_ENV === "preview") return "preview";
  return "local"; // includes `vercel dev` (VERCEL_ENV=development)
}

/**
 * Live Stripe keys are only allowed on the production deployment. Preview
 * builds run unreviewed branch code, including Dependabot PRs that pull in
 * new npm packages, so a live key there could take real payments or leak.
 * There is deliberately no override: change this code if you ever truly need it.
 */
export function stripeKeyProblem(
  key: string | undefined,
  raw: RawEnv
): string | null {
  const live = key?.startsWith("sk_live_") || key?.startsWith("rk_live_");
  if (live && deploymentOf(raw) !== "production") {
    return `Live Stripe keys are only allowed on the production deployment (this is ${deploymentOf(raw)}). Use test-mode keys here.`;
  }
  return null;
}

/**
 * Base URL for links built outside a request (e.g. the sale email).
 * NEXT_PUBLIC_SITE_URL wins; Preview leaves it unset and falls back to the
 * branch's stable alias, which Vercel exposes as VERCEL_BRANCH_URL (no scheme).
 */
export function resolveSiteUrl(raw: RawEnv): string {
  if (raw.NEXT_PUBLIC_SITE_URL) return raw.NEXT_PUBLIC_SITE_URL;
  if (deploymentOf(raw) === "preview" && raw.VERCEL_BRANCH_URL) {
    return `https://${raw.VERCEL_BRANCH_URL}`;
  }
  if (raw.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${raw.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "";
}

/** Header badge text, or null on the production deployment. */
export function environmentBadge(
  raw: RawEnv
): { label: string; title: string } | null {
  switch (deploymentOf(raw)) {
    case "production":
      return null;
    case "preview":
      return {
        label: "Preview",
        title: "Branch preview: preview Sanity project and Stripe test mode",
      };
    case "local":
      return { label: "Local", title: "Local development" };
  }
}
