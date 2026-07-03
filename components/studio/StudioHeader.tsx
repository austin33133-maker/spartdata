"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Crown, Menu, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useAuthModal } from "@/lib/auth-modal-context";
import { adminNavPath, isAdminUser } from "@/lib/admin-routes";
import { AdminNavLink } from "@/components/platform/AdminNavLink";
import { PointsBadge } from "@/components/platform/PointsBadge";
import { LanguageSwitcher } from "@/components/platform/LanguageSwitcher";
import { useShellLayout } from "@/lib/shell-layout";
import { pathHasInlineCompose, requestComposeFocus } from "@/lib/compose-modes";

export function StudioHeader() {
  const pathname = usePathname();
  const { user, isLoggedIn } = useAuth();
  const { openAuth } = useAuthModal();
  const { toggleSidebar } = useShellLayout();
  const inlineCompose = pathHasInlineCompose(pathname);

  return (
    <header className="studio-header">
      <button
        type="button"
        className="studio-header-menu lg:hidden"
        onClick={toggleSidebar}
        aria-label="菜单"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="hidden items-center gap-2 lg:flex">
        {inlineCompose ? (
          <button
            type="button"
            className="agent-header-status"
            onClick={() => requestComposeFocus("agent")}
          >
            <span className="agent-presence-dot" />
            <Sparkles className="h-3.5 w-3.5 text-hermes" />
            Agent 在线
          </button>
        ) : (
          <Link href="/canvas" className="agent-header-status">
            <span className="agent-presence-dot" />
            <Sparkles className="h-3.5 w-3.5 text-hermes" />
            Agent 在线
          </Link>
        )}
        <span className="text-[13px] font-medium text-slate-400">·</span>
        <span className="text-[13px] font-medium text-slate-500">智能体驱动</span>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <LanguageSwitcher />
        <Link href="/me/membership" className="studio-header-link hidden sm:inline-flex">
          <Crown className="h-3.5 w-3.5 text-amber-500" />
          会员
        </Link>
        {isLoggedIn && isAdminUser(user) && (
          <AdminNavLink path={adminNavPath("cockpit")} className="studio-header-link hidden md:inline-flex">
            管理
          </AdminNavLink>
        )}
        <PointsBadge />
        {isLoggedIn ? (
          <Link href="/me/settings" className="studio-header-user">
            {user?.username || user?.email?.split("@")[0] || "账户"}
          </Link>
        ) : (
          <button type="button" onClick={() => openAuth("login")} className="studio-header-login">
            登录
          </button>
        )}
      </div>
    </header>
  );
}
