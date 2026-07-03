import type { Metadata } from "next";
import { Inter, Noto_Sans_JP } from "next/font/google";
import { AuthProvider } from "@/lib/auth-context";
import { AuthModalProvider } from "@/lib/auth-modal-context";
import { CanonicalHostRedirect } from "@/components/platform/CanonicalHostRedirect";
import { ChunkLoadRecovery } from "@/components/platform/ChunkLoadRecovery";
import { NetworkStatusBanner } from "@/components/platform/NetworkStatusBanner";
import { LocaleProvider } from "@/lib/i18n";
import { rootSiteMetadata } from "@/lib/site-metadata";
import { GlobalAssistDock } from "@/components/support/GlobalAssistDock";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const notoSansJp = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-noto-jp",
});

export const metadata: Metadata = rootSiteMetadata;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" suppressHydrationWarning className={`${inter.variable} ${notoSansJp.variable}`}>      <head>
        <meta httpEquiv="Cache-Control" content="no-cache, no-store, must-revalidate" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var K="spart_chunk_retry",R=/Loading chunk|ChunkLoadError|Failed to fetch dynamically imported module|Importing a module script failed/i;function bust(){var n=+(sessionStorage.getItem(K)||0);if(n>=3)return;sessionStorage.setItem(K,String(n+1));var u=new URL(location.href);u.searchParams.set("_cb",Date.now());location.replace(u.toString());}window.addEventListener("error",function(e){if(R.test(e.message||""))bust();},true);window.addEventListener("unhandledrejection",function(e){var m=(e.reason&&e.reason.message)||String(e.reason||"");if(R.test(m))bust();});window.addEventListener("load",function(){setTimeout(function(){sessionStorage.removeItem(K);},4000);});})();`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var h=location.hostname,m={\"spartdata.com\":\"www.spartdata.com\",\"spartdata.ai\":\"www.spartdata.ai\"};if(m[h])location.replace(\"https://\"+m[h]+location.pathname+location.search+location.hash);})();`,
          }}
        />
      </head>
      <body className={`${notoSansJp.className} min-h-screen antialiased text-ja`}>
        <ChunkLoadRecovery />
        <NetworkStatusBanner />
        <CanonicalHostRedirect />
        <LocaleProvider>
          <AuthProvider>
            <AuthModalProvider>
              <ToastProvider>
                {children}
                <GlobalAssistDock />
              </ToastProvider>
            </AuthModalProvider>
          </AuthProvider>
        </LocaleProvider>      </body>
    </html>
  );
}
