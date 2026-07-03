"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { useTranslations } from "@/lib/i18n";
import {
  HOT_SEARCH_TAGS,
  HOT_ACTIVITIES,
  HOT_AI_APPS,
} from "@/lib/search-discovery";
import { ThemeCover } from "@/components/brand/ThemeCover";
import { resolveModelTheme } from "@/lib/spart-themes";
import { openAuthModal } from "@/lib/auth-modal-context";

interface SearchMegaMenuProps {
  query: string;
  onQueryChange: (value: string) => void;
}

export function SearchMegaMenu({ query, onQueryChange }: SearchMegaMenuProps) {
  const { t } = useTranslations();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    const base = pathname === "/" || pathname.startsWith("/inspiration") ? "/" : pathname;
    router.push(`${base}?q=${encodeURIComponent(query.trim())}`);
  };

  const onActivityClick = (href: string) => {
    setOpen(false);
    if (href === "/login") {
      openAuthModal("login");
      return;
    }
    router.push(href);
  };

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[760px] flex-1">
      <form onSubmit={submit}>
        <div className="relative">
          <Search className="absolute left-5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onFocus={() => setOpen(true)}
            placeholder={t.nav.search}
            className="input-field h-12 rounded-full pl-12 pr-5 shadow-premium"
          />
        </div>
      </form>

      {open && (
        <div className="modal-shell absolute left-0 right-0 top-[calc(100%+10px)] z-50 overflow-hidden">
          <div className="grid max-h-[min(70vh,520px)] gap-0 overflow-y-auto md:grid-cols-[1fr_240px_280px]">
            {/* Hot tags */}
            <section className="border-b border-[var(--border)] p-5 md:border-b-0 md:border-r">
              <h3 className="text-[13px] font-bold text-ink">{t.search.hotTags}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {HOT_SEARCH_TAGS.map((tag) => (
                  <Link
                    key={tag.label}
                    href={tag.href}
                    onClick={() => setOpen(false)}
                    className="chip text-[12px]"
                  >
                    {tag.label}
                  </Link>
                ))}
              </div>
            </section>

            {/* Hot activities */}
            <section className="border-b border-[var(--border)] p-5 md:border-b-0 md:border-r">
              <h3 className="text-[13px] font-bold text-ink">{t.search.hotActivities}</h3>
              <ul className="mt-3 space-y-1">
                {HOT_ACTIVITIES.map((item) => (
                  <li key={item.title}>
                    <button
                      type="button"
                      onClick={() => onActivityClick(item.href)}
                      className="flex w-full items-start gap-2.5 rounded-xl px-2 py-2.5 text-left transition hover:bg-[var(--bg-subtle)]"
                    >
                      <span className="text-lg leading-none">{item.emoji}</span>
                      <span>
                        <span className="block text-[13px] font-semibold text-ink">{item.title}</span>
                        <span className="block text-[11px] text-slate-500">{item.sub}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            {/* Hot AI apps */}
            <section className="p-5">
              <h3 className="text-[13px] font-bold text-ink">{t.search.hotApps}</h3>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {HOT_AI_APPS.map((app) => (
                  <Link
                    key={app.title}
                    href={app.href}
                    onClick={() => setOpen(false)}
                    className="surface-card group overflow-hidden hover:shadow-md"
                  >
                    <div className="relative aspect-square overflow-hidden">
                      <ThemeCover
                        theme={resolveModelTheme(app.title, "image", app.title)}
                        label={app.title}
                        className="absolute inset-0 h-full w-full"
                      />
                    </div>
                    <div className="px-2.5 py-2">
                      <p className="truncate text-[11px] font-semibold text-ink">{app.title}</p>
                      <p className="text-[10px] text-slate-400">{app.views}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
