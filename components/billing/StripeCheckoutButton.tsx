"use client";

import { useState } from "react";
import Link from "next/link";
import { billingTopupUrl } from "@/lib/billing-routes";
import { TokushohoCheckoutConsent } from "./TokushohoCheckoutConsent";

const STRIPE_ENABLED = Boolean(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim());

export function StripeCheckoutButton({
  type,
  skuId,
  locale,
  label = "Stripe で支払う",
  className = "btn-primary flex-1 text-center text-[13px]",
}: {
  type: "plan" | "topup";
  skuId: string;
  locale: string;
  label?: string;
  className?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);

  if (!STRIPE_ENABLED) return null;

  async function handleCheckout() {
    if (!consent) {
      setError("特定商取引法表記の確認にチェックを入れてください");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/studio/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ type, id: skuId, locale, tokushohoConsent: true }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      if (data.fallback === "newapi") {
        window.location.href = billingTopupUrl();
        return;
      }
      setError(data.error || data.message || "Checkout failed");
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <TokushohoCheckoutConsent checked={consent} onChange={setConsent} />
      <button
        type="button"
        className={className}
        disabled={loading || !consent}
        onClick={handleCheckout}
      >
        {loading ? "Stripe へ…" : label}
      </button>
      {error && <p className="text-[11px] text-red-500">{error}</p>}
    </div>
  );
}

export function isStripeCheckoutEnabled(): boolean {
  return STRIPE_ENABLED;
}
