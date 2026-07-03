"use client";

import Link from "next/link";
import { LEGAL, legalEntityEnDisplay } from "@/lib/legal-config";
import { SITE } from "@/lib/data";
import { useAuth } from "@/lib/auth-context";
import { AUTH_LOGIN } from "@/lib/auth-routes";
import { cn } from "@/lib/utils";

interface HeaderProps {
  variant?: "marketing" | "tool";
}

export function Header({ variant = "marketing" }: HeaderProps) {
  const { user, isLoggedIn } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-hermes text-sm font-bold text-white">
            S
          </div>
          <span className="text-lg font-semibold text-gray-900">{SITE.name}</span>
        </Link>

        <nav className="flex items-center gap-6 text-sm">
          {variant === "tool" && (
            <Link href="/ai-tool/image-generator" className="text-gray-600 hover:text-hermes">
              創作
            </Link>
          )}
          <Link href="/me/membership" className="text-gray-600 hover:text-hermes">
            会員
          </Link>
          {isLoggedIn && user && (
            <span className="rounded-full bg-hermes-50 px-3 py-1 text-xs font-medium text-hermes-700">
              pt {user.credits}
            </span>
          )}
          {isLoggedIn ? (
            <Link
              href="/me/settings"
              className="rounded-lg bg-hermes px-4 py-1.5 text-white hover:bg-hermes-700"
            >
              {user?.username}
            </Link>
          ) : (
            <Link
              href={AUTH_LOGIN}
              className="rounded-lg bg-hermes px-4 py-1.5 text-white hover:bg-hermes-700"
            >
              ログイン
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

export function PromoBanner() {
  return (
    <div className="bg-gradient-to-r from-hermes to-hermes-700 py-2 text-center text-sm text-white">
      毎日ログインで pt 無料 · 3GB クラウド · 会員モデルお試し
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-gray-50 py-12">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="text-lg font-semibold">{SITE.name}</div>
            <p className="mt-2 text-sm text-gray-500">{SITE.tagline}</p>
          </div>
          <div>
            <h4 className="font-medium">製品</h4>
            <ul className="mt-2 space-y-1 text-sm text-gray-500">
              <li><Link href="/ai-tool/image-generator">画像生成</Link></li>
              <li><Link href="/apis">API</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium">サポート</h4>
            <ul className="mt-2 space-y-1 text-sm text-gray-500">
              <li><Link href="/contact">お問い合わせ</Link></li>
              <li><a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium">法務</h4>
            <ul className="mt-2 space-y-1 text-sm text-gray-500">
              <li><Link href="/terms">利用規約</Link></li>
              <li><Link href="/privacy">プライバシー</Link></li>
              <li><Link href="/tokushoho">特定商取引法</Link></li>
              <li><Link href="/company">会社概要</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-200 pt-8 text-center text-xs text-gray-400">
          © {new Date().getFullYear()} {legalEntityEnDisplay()} · {LEGAL.dataRegion} · {LEGAL.email}
        </div>
      </div>
    </footer>
  );
}

interface TabBarProps {
  tabs: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
}

export function TabBar({ tabs, active, onChange }: TabBarProps) {
  return (
    <div className="flex gap-1 border-b border-gray-200">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={cn(
            "px-4 py-2 text-sm font-medium transition",
            active === tab.id
              ? "border-b-2 border-hermes text-hermes"
              : "text-gray-500 hover:text-gray-800"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
