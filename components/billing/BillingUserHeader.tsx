"use client";

import Link from "next/link";
import { ChevronRight, Zap } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useTranslations } from "@/lib/i18n";
import { SpartPotato } from "@/components/brand/SpartPotato";
import { cn } from "@/lib/utils";

export function BillingUserHeader({
  showMembershipLink = true,
  className,
}: {
  showMembershipLink?: boolean;
  className?: string;
}) {
  const { user, isLoggedIn } = useAuth();
  const { formatUserQuota } = useTranslations();
  const balance = user?.quota ?? user?.credits ?? 0;
  const displayName = user?.username || user?.email?.split("@")[0] || "访客";

  return (
    <div className={cn("studio-billing-header", className)}>
      <div className="flex min-w-0 items-center gap-3">
        <SpartPotato
          size="sm"
          href="/me/membership"
          linkLabel={isLoggedIn ? "我的会员形象" : "开通会员"}
        />
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-ink">{displayName}</p>
          {showMembershipLink && (
            <Link
              href="/me/membership"
              className="inline-flex items-center gap-0.5 text-[12px] text-slate-500 hover:text-hermes"
            >
              会员详情
              <ChevronRight className="h-3 w-3" />
            </Link>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link href="/me/topup" className="studio-balance-pill" title="查看余额与消费记录">
          <Zap className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
          {formatUserQuota(balance)}
        </Link>
        <Link href="/me/billing" className="studio-billing-ghost hidden sm:inline-flex">
          消费记录
        </Link>
        <Link href="/me/topup" className="studio-billing-cta hidden sm:inline-flex">
          购买加油包
        </Link>
      </div>
    </div>
  );
}
