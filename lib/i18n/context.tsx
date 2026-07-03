"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_LOCALE,
  detectLocale,
  getMessages,
  interpolate,
  isLocaleCode,
} from "./registry";
import type { LocaleCode, Translation } from "./types";
import { formatQuota, NEW_USER_QUOTA, DAILY_BONUS_QUOTA, approxCreativeImages } from "../quota";
import { PROMO, lowestMemberDayPrice } from "../promotions";

const STORAGE_KEY = "spartdata_locale";

interface LocaleContextValue {
  locale: LocaleCode;
  setLocale: (code: LocaleCode) => void;
  t: Translation;
  /** Format string with {quota} replaced by formatted New API quota */
  tf: (template: string, extra?: Record<string, string>) => string;
  formatUserQuota: (quota: number) => string;
  quotaLabel: string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

function loadStoredLocale(): LocaleCode {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored && isLocaleCode(stored)) return stored;
  return detectLocale();
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>(DEFAULT_LOCALE);

  useEffect(() => {
    setLocaleState(loadStoredLocale());
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((code: LocaleCode) => {
    setLocaleState(code);
    localStorage.setItem(STORAGE_KEY, code);
  }, []);

  const t = useMemo(() => getMessages(locale), [locale]);

  const tf = useCallback(
    (template: string, extra?: Record<string, string>) =>
      interpolate(template, {
        quota: formatQuota(NEW_USER_QUOTA, locale),
        daily: formatQuota(DAILY_BONUS_QUOTA, locale),
        images: String(approxCreativeImages(DAILY_BONUS_QUOTA)),
        invite: formatQuota(PROMO.inviteBonusQuota, locale),
        pct: String(PROMO.memberFirstMonthOffPct),
        videoOff: String(PROMO.videoOffPct),
        memberOff: String(PROMO.memberFirstMonthOffPct),
        bonus: String(PROMO.bonusQuotaPct),
        price: lowestMemberDayPrice(locale),
        ...extra,
      }),
    [locale]
  );

  const formatUserQuota = useCallback(
    (quota: number) => formatQuota(quota, locale),
    [locale]
  );

  const value = useMemo(
    () => ({
      locale,
      setLocale,
      t,
      tf,
      formatUserQuota,
      quotaLabel: "pt",
    }),
    [locale, setLocale, t, tf, formatUserQuota]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used within LocaleProvider");
  return ctx;
}

/** Shorthand for translations */
export function useTranslations() {
  const { t, tf, formatUserQuota, locale, setLocale, quotaLabel } = useLocale();
  return { t, tf, formatUserQuota, locale, setLocale, quotaLabel };
}
