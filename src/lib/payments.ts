/**
 * Site-wide switch for taking money. Off unless `PAYMENTS_ENABLED` is exactly
 * "true", so a missing or mistyped variable can never turn payments on.
 *
 * Server-only on purpose (no NEXT_PUBLIC_ prefix). Artwork pages read it when
 * they render, so changing it in Vercel needs a redeploy to take effect.
 *
 * While off, for-sale pieces show "Price on request / Inquire" and
 * /api/checkout refuses. The Stripe webhook deliberately ignores this switch:
 * a checkout that was already open must still mark its piece sold.
 */
export const paymentsEnabled = process.env.PAYMENTS_ENABLED === "true";
