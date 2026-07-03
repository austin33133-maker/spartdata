import type { MetadataRoute } from "next";

const BASE = "https://www.spartdata.com";

const PUBLIC_PATHS = [
  "/",
  "/pricing",
  "/apis",
  "/ai-tool/image-generator",
  "/login",
  "/register",
  "/privacy",
  "/terms",
  "/company",
  "/tokushoho",
  "/contact",
  "/faq",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PUBLIC_PATHS.map((path) => ({
    url: `${BASE}${path === "/" ? "" : path}`,
    lastModified,
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" || path === "/pricing" ? 1 : 0.8,
  }));
}
