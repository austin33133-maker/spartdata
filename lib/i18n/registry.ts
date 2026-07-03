import type { LocaleCode, LocaleMeta, Translation } from "./types";
import { en } from "./messages/en";
import { ja } from "./messages/ja";
import { es } from "./messages/es";
import { zhCN } from "./messages/zh-CN";
import { zhTW } from "./messages/zh-TW";
import { ko } from "./messages/ko";
import { fr, de } from "./messages/fr-de";
import { ptBR, ru, it } from "./messages/pt-ru-it";

export const LOCALES: LocaleMeta[] = [
  { code: "en", label: "English", nativeName: "English", htmlLang: "en" },
  { code: "ja", label: "Japanese", nativeName: "日本語", htmlLang: "ja" },
  { code: "es", label: "Spanish", nativeName: "Español", htmlLang: "es" },
  { code: "zh-CN", label: "Chinese (Simplified)", nativeName: "简体中文", htmlLang: "zh-CN" },
  { code: "zh-TW", label: "Chinese (Traditional)", nativeName: "繁體中文", htmlLang: "zh-TW" },
  { code: "ko", label: "Korean", nativeName: "한국어", htmlLang: "ko" },
  { code: "fr", label: "French", nativeName: "Français", htmlLang: "fr" },
  { code: "de", label: "German", nativeName: "Deutsch", htmlLang: "de" },
  { code: "pt-BR", label: "Portuguese (Brazil)", nativeName: "Português (BR)", htmlLang: "pt-BR" },
  { code: "ru", label: "Russian", nativeName: "Русский", htmlLang: "ru" },
  { code: "it", label: "Italian", nativeName: "Italiano", htmlLang: "it" },
];

export const DEFAULT_LOCALE: LocaleCode = "ja";

const MESSAGES: Record<LocaleCode, Translation> = {
  en,
  ja,
  es,
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  ko,
  fr,
  de,
  "pt-BR": ptBR,
  ru,
  it,
};

export function getMessages(locale: LocaleCode): Translation {
  const localeMsg = MESSAGES[locale] ?? MESSAGES.en;
  if (locale === "en") return localeMsg;
  return {
    ...localeMsg,
    card: { ...en.card, ...localeMsg.card },
    creation: { ...en.creation, ...localeMsg.creation },
    modelInfo: { ...en.modelInfo, ...localeMsg.modelInfo },
    asset: { ...en.asset, ...localeMsg.asset },
    welcome: { ...en.welcome, ...localeMsg.welcome },
    home: { ...en.home, ...localeMsg.home },
    apps: { ...en.apps, ...localeMsg.apps },
    agent: { ...en.agent, ...localeMsg.agent },
    compose: { ...en.compose, ...localeMsg.compose },
  };
}

export function isLocaleCode(value: string): value is LocaleCode {
  return value in MESSAGES;
}

export function detectLocale(): LocaleCode {
  if (typeof navigator === "undefined") return DEFAULT_LOCALE;
  const lang = navigator.language;
  if (lang.startsWith("ja")) return "ja";
  if (lang.startsWith("es")) return "es";
  if (lang === "zh-TW" || lang === "zh-HK") return "zh-TW";
  if (lang.startsWith("zh")) return "zh-CN";
  if (lang.startsWith("ko")) return "ko";
  if (lang.startsWith("fr")) return "fr";
  if (lang.startsWith("de")) return "de";
  if (lang.startsWith("pt")) return "pt-BR";
  if (lang.startsWith("ru")) return "ru";
  if (lang.startsWith("it")) return "it";
  return DEFAULT_LOCALE;
}

export function interpolate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? `{${key}}`);
}
