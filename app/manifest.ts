import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Spart Data — AI 創作ワークスペース",
    short_name: "Spart",
    description: "複数モデル · 日本語ワークフロー · AWS 東京リージョン",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ff6a00",
    lang: "ja",
    icons: [
      {
        src: "/brand/spart-mark.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
