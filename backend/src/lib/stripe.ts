import Stripe from "stripe";
import { getConfig } from "./config";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (_stripe) return _stripe;
  const config = getConfig();
  if (!config.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY not configured");
  }
  _stripe = new Stripe(config.STRIPE_SECRET_KEY, {
    apiVersion: "2025-02-24.acacia",
  });
  return _stripe;
}
