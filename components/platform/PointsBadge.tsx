"use client";

import Link from "next/link";
import { Zap } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useTranslations } from "@/lib/i18n";
import { openAuthModal } from "@/lib/auth-modal-context";
import { DAILY_BONUS_QUOTA, formatQuota } from "@/lib/quota";

/** 顶部积分 — 点击进入加油包页 */
export function PointsBadge() {
  const { user, isLoggedIn } = useAuth();
  const { locale, formatUserQuota } = useTranslations();
  const balance = user?.quota ?? user?.credits ?? 0;

  if (!isLoggedIn) {
    return (
      <button
        type="button"
        onClick={() => openAuthModal("login")}
        className="studio-balance-pill"
      >
        <Zap className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
        {formatQuota(DAILY_BONUS_QUOTA, locale)}
      </button>
    );
  }

  return (
    <Link href="/me/topup" className="studio-balance-pill" title="购买加油包">
      <Zap className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
      {formatUserQuota(balance)}
    </Link>
  );
}
