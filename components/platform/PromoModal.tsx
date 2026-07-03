"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { SpartPotato } from "@/components/brand/SpartPotato";
import { useAuth } from "@/lib/auth-context";
import { useTranslations } from "@/lib/i18n";
import { openAuthModal } from "@/lib/auth-modal-context";
import { BenefitGrid, BenefitCta } from "./BenefitGrid";
import { DAILY_BONUS_QUOTA } from "@/lib/quota";

const PROMO_KEY = "spart_promo_modal_seen";

/** 首访欢迎广告屏 — 非 LibLib 对标，独立品牌欢迎体验 */
export function PromoModal() {
  const { isLoggedIn, loading } = useAuth();
  const { t, tf } = useTranslations();
  const [open, setOpen] = useState(false);
  const highlights = t.promo.modalHighlights ?? [];
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (loading || isLoggedIn) {
      setOpen(false);
      return;
    }
    if (sessionStorage.getItem(PROMO_KEY)) return;
    const id = window.setTimeout(() => setOpen(true), 2200);
    return () => clearTimeout(id);
  }, [isLoggedIn, loading]);

  useEffect(() => {
    if (!open || highlights.length < 2) return;
    const id = window.setInterval(() => setSlide((i) => (i + 1) % highlights.length), 4200);
    return () => clearInterval(id);
  }, [open, highlights.length]);

  const dismiss = () => {
    sessionStorage.setItem(PROMO_KEY, "1");
    setOpen(false);
  };

  if (!open || isLoggedIn) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/55 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-[440px] modal-shell overflow-hidden">
        <button
          type="button"
          onClick={dismiss}
          className="absolute right-4 top-4 z-10 rounded-full p-1.5 text-gray-400 hover:bg-gray-100"
          aria-label="关闭"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative bg-gradient-to-br from-[#fff8f0] via-white to-[#fff4ed] px-6 pb-2 pt-10 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center">
            <SpartPotato size="xl" alive />
          </div>
          <span className="mt-3 inline-flex rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold text-hermes shadow-sm">
            {t.promo.modalBadge}
          </span>
          <p className="mt-3 text-[22px] font-bold tracking-tight text-ink">{t.promo.modalTitle}</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {tf(t.promo.modalSub, { daily: String(DAILY_BONUS_QUOTA) })}
          </p>
          {highlights.length > 0 && (
            <p className="mt-4 min-h-[2.5rem] text-[13px] font-medium leading-snug text-hermes transition-opacity duration-500">
              {highlights[slide]}
            </p>
          )}
        </div>

        <div className="px-6 pb-6">
          <BenefitGrid className="mt-2" />
          <BenefitCta
            onClick={() => {
              dismiss();
              openAuthModal("login");
            }}
            label={t.promo.modalCta}
          />
          <button
            type="button"
            onClick={dismiss}
            className="mt-3 w-full text-center text-xs text-gray-400 hover:text-gray-600"
          >
            {t.promo.modalLater}
          </button>
        </div>
      </div>
    </div>
  );
}
