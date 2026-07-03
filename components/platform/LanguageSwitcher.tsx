"use client";

import { Globe } from "lucide-react";
import { LOCALES, useTranslations, type LocaleCode } from "@/lib/i18n";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useTranslations();

  return (
    <div className="relative hidden md:block">
      <label className="sr-only" htmlFor="locale-select">
        {t.nav.language}
      </label>
      <div className="flex items-center gap-1 rounded-full border border-[#e8ecf1] bg-white py-1 pl-2 pr-1 shadow-sm">
        <Globe className="h-3.5 w-3.5 text-slate-400" />
        <select
          id="locale-select"
          value={locale}
          onChange={(e) => setLocale(e.target.value as LocaleCode)}
          className="max-w-[108px] cursor-pointer appearance-none bg-transparent py-1 pr-6 text-[11px] font-medium text-ink-700 outline-none"
        >
          {LOCALES.map((loc) => (
            <option key={loc.code} value={loc.code}>
              {loc.nativeName}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
