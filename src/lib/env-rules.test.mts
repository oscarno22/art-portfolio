// Run with `npm test` (Node's built-in runner; Node strips the types).
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  deploymentOf,
  environmentBadge,
  resolveSiteUrl,
  stripeKeyProblem,
} from "./env-rules.ts";

test("live Stripe keys are refused everywhere but production", () => {
  assert.ok(stripeKeyProblem("sk_live_x", { VERCEL_ENV: "preview" }));
  assert.ok(stripeKeyProblem("sk_live_x", {}));
  assert.ok(stripeKeyProblem("rk_live_x", { VERCEL_ENV: "development" }));
  assert.equal(
    stripeKeyProblem("sk_live_x", { VERCEL_ENV: "production" }),
    null
  );
});

test("test-mode Stripe keys are fine anywhere", () => {
  assert.equal(stripeKeyProblem("sk_test_x", { VERCEL_ENV: "preview" }), null);
  assert.equal(stripeKeyProblem("sk_test_x", {}), null);
});

test("site URL: explicit wins, preview falls back to the branch alias", () => {
  assert.equal(
    resolveSiteUrl({
      NEXT_PUBLIC_SITE_URL: "https://x.com",
      VERCEL_ENV: "preview",
      VERCEL_BRANCH_URL: "b",
    }),
    "https://x.com"
  );
  assert.equal(
    resolveSiteUrl({
      VERCEL_ENV: "preview",
      VERCEL_BRANCH_URL: "a-git-b.vercel.app",
    }),
    "https://a-git-b.vercel.app"
  );
  assert.equal(resolveSiteUrl({}), "");
});

test("badge shows everywhere but production", () => {
  assert.equal(deploymentOf({}), "local");
  assert.equal(environmentBadge({ VERCEL_ENV: "production" }), null);
  assert.equal(environmentBadge({ VERCEL_ENV: "preview" })?.label, "Preview");
  assert.equal(environmentBadge({})?.label, "Local");
});
