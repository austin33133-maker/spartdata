import type { Metadata } from "next";

const SITE_URL = "https://www.spartdata.com";
const DEFAULT_TITLE = "Spart Data — AI Studio";
const DEFAULT_DESCRIPTION =
  "画像 · 動画 · ワークフロー · インスピレーション — AWS 東京で一つのアカウント。";

export function pageMetadata(
  path: string,
  title?: string,
  description?: string
): Metadata {
  const canonicalPath = path.startsWith("/") ? path : `/${path}`;
  const pageTitle = title ?? DEFAULT_TITLE;
  const pageDescription = description ?? DEFAULT_DESCRIPTION;
  const canonicalUrl = `${SITE_URL}${canonicalPath === "/" ? "" : canonicalPath}`;

  return {
    title: pageTitle,
    description: pageDescription,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      siteName: "Spart Data",
      title: pageTitle,
      description: pageDescription,
      locale: "ja_JP",
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
    },
  };
}

export const rootSiteMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s · Spart Data",
  },
  description: DEFAULT_DESCRIPTION,
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Spart Data",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    locale: "ja_JP",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
};
