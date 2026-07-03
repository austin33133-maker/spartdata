import { NextRequest, NextResponse } from "next/server";
import { fetchSelfFromRequest } from "@/lib/studio-auth-server";
import { resolveBillingSku, type BillingSkuType } from "@/lib/stripe-catalog";
import { createStripeCheckoutSession } from "@/lib/stripe-server";

export async function POST(request: NextRequest) {
  const user = await fetchSelfFromRequest(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: { type?: BillingSkuType; id?: string; locale?: string; tokushohoConsent?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.tokushohoConsent) {
    return NextResponse.json(
      { error: "特定商取引法表記（ポイント有効期限・払い戻し）への同意が必要です" },
      { status: 400 }
    );
  }

  const type = body.type;
  const id = body.id?.trim();
  const locale = body.locale || "en";

  if (!type || !id || (type !== "plan" && type !== "topup")) {
    return NextResponse.json({ error: "type and id required (plan|topup)" }, { status: 400 });
  }

  const sku = resolveBillingSku(type, id, locale);
  if (!sku) return NextResponse.json({ error: "Unknown SKU" }, { status: 404 });

  const result = await createStripeCheckoutSession({
    sku,
    userId: Number(user.id) || 0,
    userEmail: user.email,
    locale,
  });

  if (!result.ok) {
    return NextResponse.json(result, { status: 503 });
  }

  return NextResponse.json(result);
}
