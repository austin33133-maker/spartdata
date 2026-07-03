"use client";



import Link from "next/link";

import { usePathname } from "next/navigation";

import { LogIn, Zap } from "lucide-react";

import { cn } from "@/lib/utils";

import { SpartPotato } from "@/components/brand/SpartPotato";

import { useAuth } from "@/lib/auth-context";

import { useAuthModal } from "@/lib/auth-modal-context";

import { useTranslations } from "@/lib/i18n";

import { STUDIO_NAV, STUDIO_NAV_FOOTER, isStudioNavActive, studioNavLabel } from "./studio-nav";
import { pathHasInlineCompose, requestComposeFocus } from "@/lib/compose-modes";



function StudioRailAuth() {

  const { isLoggedIn, user } = useAuth();

  const { openAuth } = useAuthModal();

  const { formatUserQuota, t } = useTranslations();

  const balance = user?.quota ?? user?.credits ?? 0;



  if (!isLoggedIn) {

    return (

      <button

        type="button"

        onClick={() => openAuth("login")}

        title={t.nav.login}

        className="studio-rail-btn"

      >

        <LogIn className="h-[18px] w-[18px]" strokeWidth={1.8} />

        <span className="studio-rail-label">{t.nav.login}</span>

      </button>

    );

  }



  return (

    <Link href="/me/topup" title="积分" className="studio-rail-btn">

      <Zap className="h-[18px] w-[18px] fill-orange-500 text-orange-500" strokeWidth={1.8} />

      <span className="studio-rail-label tabular-nums">{formatUserQuota(balance)}</span>

    </Link>

  );

}



export function StudioIconRail({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t } = useTranslations();

  const renderItem = (item: (typeof STUDIO_NAV)[number]) => {
    const active = isStudioNavActive(item, pathname);
    const Icon = item.icon;
    const label = studioNavLabel(item, t);
    const inlineAgent = item.id === "agent" && pathHasInlineCompose(pathname);
    if (inlineAgent) {
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            requestComposeFocus("agent");
            onNavigate?.();
          }}
          title={label}
          className={cn(
            "studio-rail-btn relative",
            active && "studio-rail-btn-active",
            "studio-rail-agent-pulse"
          )}
        >
          <span className="agent-presence-dot" aria-hidden />
          {item.badge && <span className="studio-rail-badge">{item.badge}</span>}
          <Icon className="h-[18px] w-[18px]" strokeWidth={2.2} />
          <span className="studio-rail-label">{label}</span>
        </button>
      );
    }

    return (
      <Link
        key={item.id}
        href={item.href}
        onClick={onNavigate}
        title={label}
        className={cn(
          "studio-rail-btn relative",
          active && "studio-rail-btn-active",
          item.id === "agent" && "studio-rail-agent-pulse"
        )}
      >
        {item.id === "agent" && <span className="agent-presence-dot" aria-hidden />}
        {item.badge && <span className="studio-rail-badge">{item.badge}</span>}
        <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.2 : 1.8} />
        <span className="studio-rail-label">{label}</span>
      </Link>
    );
  };

  return (
    <aside className="studio-rail">
      <Link href="/" className="studio-rail-logo" onClick={onNavigate} aria-label={t.nav.home}>
        <SpartPotato size="sm" alive />
      </Link>



      <nav className="studio-rail-nav">{STUDIO_NAV.map(renderItem)}</nav>



      <div className="studio-rail-footer">

        <StudioRailAuth />

        {STUDIO_NAV_FOOTER.map(renderItem)}

      </div>

    </aside>

  );

}


