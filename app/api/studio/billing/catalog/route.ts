import { NextRequest, NextResponse } from "next/server";
import { getBillingCatalog, STRIPE_SUPPORTED_CURRENCIES } from "@/lib/stripe-catalog";

/** Public multi-currency catalog (USD anchor → local display). */
export async function GET(request: NextRequest) {
  const locale = request.nextUrl.searchParams.get("locale") || "en";
  const currencyParam = request.nextUrl.searchParams.get("currency")?.toUpperCase();

  const catalog = getBillingCatalog(locale);

  if (currencyParam && STRIPE_SUPPORTED_CURRENCIES.includes(currencyParam as (typeof STRIPE_SUPPORTED_CURRENCIES)[number])) {
    return NextResponse.json({ ...catalog, currency: currencyParam });
  }

  return NextResponse.json(catalog);
}
