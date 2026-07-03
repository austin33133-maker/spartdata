/**
 * Stripe server helpers — lazy init when STRIPE_SECRET_KEY is set.
 */

import type Stripe from "stripe";
import { billingTopupUrl } from "./billing-routes";
import type { BillingSku } from "./stripe-catalog";

let stripeClient: Stripe | null | undefined;

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

export async function getStripe(): Promise<Stripe | null> {
  if (stripeClient !== undefined) return stripeClient;
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    stripeClient = null;
    return null;
  }
  const { default: StripeSdk } = await import("stripe");
  stripeClient = new StripeSdk(key, { typescript: true });
  return stripeClient;
}

export interface CheckoutSessionInput {
  sku: BillingSku;
  userId: number;
  userEmail?: string | null;
  locale: string;
  successPath?: string;
  cancelPath?: string;
}

function siteOrigin(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://www.spartdata.com").replace(/\/$/, "");
}

export async function createStripeCheckoutSession(input: CheckoutSessionInput) {
  const stripe = await getStripe();
  if (!stripe) {
    return {
      ok: false as const,
      fallback: "newapi" as const,
      url: billingTopupUrl(),
      message: "Stripe not configured — use New API top-up",
    };
  }

  const origin = siteOrigin();
  const successPath = input.successPath || "/me/billing?checkout=success";
  const cancelPath =
    input.cancelPath ||
    (input.sku.type === "plan" ? "/me/membership?checkout=cancel" : "/me/topup?checkout=cancel");

  const currency = input.sku.currency.toLowerCase();
  const mode = input.sku.recurring ? "subscription" : "payment";

  const lineItem: Stripe.Checkout.SessionCreateParams.LineItem =
    mode === "subscription"
      ? {
          price_data: {
            currency,
            unit_amount: input.sku.stripeUnitAmount,
            recurring: { interval: "month" },
            product_data: {
              name: input.sku.name,
              description: input.sku.description,
              metadata: {
                spart_lookup: input.sku.lookupKey,
                spart_pt: String(input.sku.pt),
                spart_type: input.sku.type,
              },
            },
          },
          quantity: 1,
        }
      : {
          price_data: {
            currency,
            unit_amount: input.sku.stripeUnitAmount,
            product_data: {
              name: input.sku.name,
              description: input.sku.description,
              metadata: {
                spart_lookup: input.sku.lookupKey,
                spart_pt: String(input.sku.pt),
                spart_type: input.sku.type,
              },
            },
          },
          quantity: 1,
        };

  const session = await stripe.checkout.sessions.create({
    mode,
    customer_email: input.userEmail || undefined,
    line_items: [lineItem],
    success_url: `${origin}${successPath}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}${cancelPath}`,
    locale: input.locale.startsWith("ja") ? "ja" : input.locale.startsWith("zh") ? "zh" : "auto",
    metadata: {
      spart_user_id: String(input.userId),
      spart_sku: input.sku.id,
      spart_lookup: input.sku.lookupKey,
      spart_pt: String(input.sku.pt),
      spart_type: input.sku.type,
      spart_usd: String(input.sku.usd),
    },
    payment_intent_data:
      mode === "payment"
        ? {
            metadata: {
              spart_user_id: String(input.userId),
              spart_pt: String(input.sku.pt),
            },
          }
        : undefined,
  });

  return {
    ok: true as const,
    sessionId: session.id,
    url: session.url,
  };
}
