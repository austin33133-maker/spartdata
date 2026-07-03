import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/admin.html",
          "/dashboard/",
          "/api/",
          "/embed/",
          "/train",
          "/client",
          "/ops.html",
          "/ops-hub.html",
          "/cn-test.html",
          "/launchpad.html",
        ],
      },
    ],
    sitemap: "https://www.spartdata.com/sitemap.xml",
  };
}
