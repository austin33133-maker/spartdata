import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe-server";
import { grantPtLot } from "@/lib/pt-lots-server";

function metaUserId(meta: Record<string, string> | null | undefined): string | null {
  const raw = meta?.spart_user_id?.trim();
  return raw || null;
}

function metaPt(meta: Record<string, string> | null | undefined): number {
  const n = Number(meta?.spart_pt ?? 0);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

/**
 * Stripe webhook — grant pt lot (180-day expiry) after successful checkout.
 * Configure STRIPE_WEBHOOK_SECRET when Dashboard endpoint is live.
 */
export async function POST(request: NextRequest) {
  const stripe = await getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();

  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: "Stripe webhook not configured" }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 });
  }

  const rawBody = await request.text();

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as { metadata?: Record<string, string> };
      const userId = metaUserId(session.metadata);
      const pt = metaPt(session.metadata);
      if (userId && pt > 0) {
        await grantPtLot({
          userId,
          amount: pt,
          source: "purchase",
          note: `stripe:checkout:${session.metadata?.spart_sku ?? "unknown"}`,
        });
      }
      break;
    }
    case "payment_intent.succeeded": {
      const pi = event.data.object as { metadata?: Record<string, string> };
      const userId = metaUserId(pi.metadata);
      const pt = metaPt(pi.metadata);
      if (userId && pt > 0) {
        await grantPtLot({
          userId,
          amount: pt,
          source: "purchase",
          note: "stripe:payment_intent",
        });
      }
      break;
    }
    default:
      break;
  }

  return NextResponse.json({ received: true });
}

