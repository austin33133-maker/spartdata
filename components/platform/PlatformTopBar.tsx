"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Crown, Gift, Menu, Shield } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { adminNavPath, isAdminUser } from "@/lib/admin-routes";
import { AdminNavLink } from "@/components/platform/AdminNavLink";
import { useTranslations } from "@/lib/i18n";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { PointsBadge } from "./PointsBadge";
import { SearchMegaMenu } from "./SearchMegaMenu";
import { useAuthModal } from "@/lib/auth-modal-context";
import { useShellLayout } from "@/lib/shell-layout";
import { cn } from "@/lib/utils";

/** Spart Data Forge — sticky workspace header */
export function PlatformTopBar() {
  const { user, isLoggedIn, logout } = useAuth();
  const { openAuth } = useAuthModal();
  const { t } = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const { toggleSidebar } = useShellLayout();

  useEffect(() => {
    const main = document.querySelector("main");
    const onScroll = () => setScrolled((main?.scrollTop ?? window.scrollY) > 8);
    main?.addEventListener("scroll", onScroll);
    window.addEventListener("scroll", onScroll);
    return () => {
      main?.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);

  const inner = (
    <>
      <button
        type="button"
        onClick={toggleSidebar}
        className="btn-ghost min-h-[36px] min-w-[36px] p-1.5 lg:hidden"
        aria-label="Menu"
      >
        <Menu className="h-4 w-4" />
      </button>
      <SearchMegaMenu query={query} onQueryChange={setQuery} />
      <div className="flex shrink-0 items-center gap-1.5">
        <LanguageSwitcher />
        <Link href="/activity/1" className="btn-ghost hidden min-h-[36px] gap-1 px-2 text-[11px] lg:flex">
          <Gift className="h-3.5 w-3.5 text-hermes" />
          {t.nav.invite}
        </Link>
        <Link href="/viphome" className="btn-ghost hidden min-h-[36px] gap-1 px-2 text-[11px] md:flex">
          <Crown className="h-3.5 w-3.5 text-amber-600" />
          {t.nav.member}
        </Link>
        {isLoggedIn && isAdminUser(user) && (
          <AdminNavLink
            path={adminNavPath("cockpit")}
            className="btn-ghost hidden min-h-[36px] gap-1 px-2 text-[11px] font-medium text-hermes md:inline-flex"
          >
            <Shield className="h-3.5 w-3.5" />
            {t.adminNav.section}
          </AdminNavLink>
        )}
        <PointsBadge />
        {isLoggedIn ? (
          <>
            <Link
              href="/me/settings"
              className="btn-secondary max-w-[120px] truncate px-3 py-1.5 text-[12px] font-medium"
              title={user?.username || user?.email}
            >
              {user?.username || user?.email?.split("@")[0] || "账户"}
            </Link>
            <button
              type="button"
              onClick={() => void logout().then(() => router.push("/"))}
              className="btn-ghost hidden min-h-[36px] px-2 text-[11px] sm:inline-flex"
            >
              退出
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => openAuth("login")}
            className="btn-primary min-h-[36px] px-4 text-[12px]"
          >
            {t.nav.login}
          </button>
        )}
      </div>
    </>
  );

  return (
    <header className={cn("shell-header", scrolled && "shell-header-scrolled")}>
      <div className="flex h-[var(--header-height)] items-center gap-3 px-4 md:gap-4 md:px-6">
        {inner}
      </div>
    </header>
  );
}

export function CampaignBanner() {
  return null;
}

export function PromoBanner() {
  return null;
}
