"use client";



import { useEffect, useState } from "react";

import Link from "next/link";

import { X, Gift, Zap } from "lucide-react";

import { useAuth } from "@/lib/auth-context";

import { useTranslations } from "@/lib/i18n";

import { BenefitGrid } from "./BenefitGrid";

import { DAILY_BONUS_QUOTA } from "@/lib/quota";

import { AUTH_LOGIN } from "@/lib/auth-routes";



const DISMISS_KEY = "spart_daily_widget_dismissed";



/** Marketing widget for guests only — quota grants come from New API, not localStorage. */

export function DailyLoginWidget() {

  const { isLoggedIn, loading } = useAuth();

  const { t, tf } = useTranslations();

  const [visible, setVisible] = useState(false);



  useEffect(() => {

    if (loading || isLoggedIn) return;

    if (!sessionStorage.getItem(DISMISS_KEY)) setVisible(true);

  }, [isLoggedIn, loading]);



  if (!visible || isLoggedIn) return null;



  return (

    <div className="modal-shell fixed bottom-24 right-5 z-50 w-[280px] overflow-hidden">

      <button

        type="button"

        onClick={() => {

          sessionStorage.setItem(DISMISS_KEY, "1");

          setVisible(false);

        }}

        className="absolute right-3 top-3 rounded-full p-1 text-slate-400 hover:bg-slate-100"

        aria-label="Close"

      >

        <X className="h-4 w-4" />

      </button>

      <div className="border-b border-hermes/10 bg-hermes-50/40 px-5 pb-4 pt-5">

        <div className="flex items-center gap-2 text-hermes">

          <Gift className="h-5 w-5" />

          <span className="text-[14px] font-bold">{t.promo.modalTitle}</span>

        </div>

        <p className="mt-2 text-[12px] leading-relaxed text-slate-600">

          {tf(t.auth.perkDaily, { daily: String(DAILY_BONUS_QUOTA) })}

        </p>

      </div>

      <div className="p-4">

        <BenefitGrid />

        <Link

          href={AUTH_LOGIN}

          className="mt-4 flex h-10 items-center justify-center gap-2 rounded-xl bg-hermes text-[13px] font-semibold text-white transition duration-150 hover:bg-hermes-700"

        >

          <Zap className="h-4 w-4" />

          {t.auth.submitLogin}

        </Link>

      </div>

    </div>

  );

}


