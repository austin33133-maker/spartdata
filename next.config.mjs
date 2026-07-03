/** @type {import('next').NextConfig} */
const staticAssetPrefix =
  process.env.NODE_ENV === "production" ? "/s-assets/v2" : undefined;

const nextConfig = {
  output: "standalone",
  assetPrefix: staticAssetPrefix,
  compress: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "picsum.photos" },
    ],
  },
  async headers() {
    return [
      {
        source: "/showcase/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/brand/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, immutable",
          },
        ],
      },
      {
        source: "/s-assets/v2/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=2592000, immutable",
          },
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
          {
            key: "CDN-Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/((?!_next/static|showcase|brand|favicon).*)",
        headers: [
          {
            key: "Cache-Control",
            value: "private, no-cache, must-revalidate",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/create", destination: "/", permanent: true },
      { source: "/create/", destination: "/", permanent: true },
      { source: "/create-login", destination: "/login", permanent: false },
      { source: "/create-login/", destination: "/login", permanent: false },
      { source: "/signup", destination: "/register", permanent: true },
      { source: "/signup/", destination: "/register", permanent: true },
      { source: "/create-register", destination: "/register", permanent: false },
      { source: "/create-register/", destination: "/register", permanent: false },
      { source: "/video-generate/", destination: "/ai-tool/video-generator", permanent: true },
      { source: "/console/chat", destination: "/", permanent: false },
      { source: "/console/chat/", destination: "/", permanent: false },
      { source: "/console", destination: "/", permanent: false },
      { source: "/ops.html", destination: "/login?next=/admin", permanent: false },
      { source: "/founder.html", destination: "/admin", permanent: false },
      { source: "/founder", destination: "/admin", permanent: false },
      { source: "/admin.html", destination: "/admin", permanent: false },
      { source: "/ops-hub.html", destination: "/admin", permanent: false },
      { source: "/api-console.html", destination: "/admin", permanent: false },
      { source: "/gallery", destination: "/", permanent: false },
      { source: "/gallery/:path*", destination: "/", permanent: false },
      { source: "/inspiration", destination: "/", permanent: false },
      { source: "/inspiration/:path*", destination: "/", permanent: false },
      { source: "/skills", destination: "/", permanent: false },
      { source: "/skills/:path*", destination: "/", permanent: false },
      { source: "/workflows", destination: "/ai-tool/apps", permanent: false },
      { source: "/viphome", destination: "/me/membership", permanent: false },
      { source: "/pricing-api", destination: "/pricing", permanent: false },
      { source: "/about", destination: "/company", permanent: true },
    ];
  },
};

export default nextConfig;
