import Stripe from "stripe";
import { stripeKeyProblem } from "@/lib/env-rules";

let cached: Stripe | null = null;

export function getStripe(): Stripe {
  if (cached) return cached;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not set");
  }
  const problem = stripeKeyProblem(key, process.env);
  if (problem) {
    throw new Error(problem);
  }
  cached = new Stripe(key);
  return cached;
}
