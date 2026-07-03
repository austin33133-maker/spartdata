"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { StudioIconRail } from "./StudioIconRail";
import { StudioHeader } from "./StudioHeader";
import { StudioComposeDock } from "./StudioComposeDock";
import { CreationOverlay } from "@/components/creation/CreationOverlay";
import { CreationEngineProvider, isStudioBrowseEnginePath } from "@/lib/creation-engine-context";
import { ShellLayoutProvider, useShellLayout } from "@/lib/shell-layout";
import { PromoModal } from "@/components/platform/PromoModal";
import { ExitIntentModal } from "@/components/platform/ExitIntentModal";
import { WelcomeModal } from "@/components/platform/WelcomeModal";
import { useAuth } from "@/lib/auth-context";
import { StudioBrowseProvider, useStudioBrowseContext } from "@/lib/studio-browse-context";

interface StudioShellProps {
  children: React.ReactNode;
  showCompose?: boolean;
  showHeader?: boolean;
  showCreationDock?: boolean;
  showPromoModal?: boolean;
  showWelcomeModal?: boolean;
  showExitIntent?: boolean;
  immersive?: boolean;
}

const COMPOSE_PATHS = [
  "/inspiration",
  "/models",
  "/image-model",
  "/gallery",
  "/workflows",
  "/video-effect",
];

function showComposeOnPath(pathname: string): boolean {
  if (pathname === "/") return false;
  if (pathname.startsWith("/admin")) return false;
  if (pathname.startsWith("/login") || pathname.startsWith("/register")) return false;
  if (pathname.startsWith("/ai-tool/image-generator")) return false;
  if (pathname.startsWith("/ai-tool/video-generator")) return false;
  if (pathname.startsWith("/canvas")) return false;
  if (pathname.startsWith("/me/")) return false;
  if (pathname.startsWith("/inspiration/") && pathname !== "/inspiration") return false;
  return COMPOSE_PATHS.some(
    (p) => pathname === p || (p !== "/" && pathname.startsWith(`${p}/`))
  );
}

function StudioShellFrame({
  children,
  showCompose,
  showHeader,
  dockEnabled,
  showPromoModal,
  showWelcomeModal,
  showExitIntent,
  isAuthPage,
  immersive,
  homeBrowseDock,
  browseOverlay,
  contentDockPadding,
}: {
  children: React.ReactNode;
  showCompose: boolean;
  showHeader: boolean;
  dockEnabled: boolean;
  showPromoModal: boolean;
  showWelcomeModal: boolean;
  showExitIntent: boolean;
  isAuthPage: boolean;
  immersive?: boolean;
  homeBrowseDock?: boolean;
  browseOverlay?: boolean;
  contentDockPadding?: boolean;
}) {
  const { isLoggedIn } = useAuth();
  const { sidebarOpen, closeSidebar } = useShellLayout();

  return (
    <div className={cn("studio-app", immersive && "studio-app-immersive")}>
      {sidebarOpen && !immersive && (
        <button
          type="button"
          aria-label="关闭菜单"
          className="fixed inset-0 z-40 bg-black/20 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {!immersive && (
        <div
          className={cn(
            "fixed inset-y-0 left-0 z-50 transition-transform duration-200 lg:static lg:translate-x-0",
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <StudioIconRail onNavigate={closeSidebar} />
        </div>
      )}

      <div className="studio-main">
        {showHeader && <StudioHeader />}
        <main
          className={cn(
            "studio-content",
            immersive && "studio-content-immersive",
            showCompose && "studio-content-with-compose",
            (dockEnabled || contentDockPadding) && "studio-content-with-dock"
          )}
        >
          {children}
        </main>
      </div>

      {showCompose && <StudioComposeDock homeBrowse={homeBrowseDock} />}
      {browseOverlay && (
        <Suspense fallback={null}>
          <CreationOverlay compact hideDock />
        </Suspense>
      )}
      {dockEnabled && (
        <>
          <StudioComposeDock generatorEngine />
          <Suspense fallback={null}>
            <CreationOverlay compact={false} hideDock />
          </Suspense>
        </>
      )}
      {showPromoModal && !isAuthPage && !isLoggedIn && <PromoModal />}
      {showExitIntent && !isAuthPage && <ExitIntentModal />}
      {showWelcomeModal && !isAuthPage && <WelcomeModal />}
    </div>
  );
}

export function StudioShell({
  children,
  showCompose,
  showHeader = true,
  showCreationDock,
  showPromoModal = false,
  showWelcomeModal = false,
  showExitIntent = false,
  immersive = false,
}: StudioShellProps) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isBrowseEngine = isStudioBrowseEnginePath(pathname);
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isGenerator =
    pathname.startsWith("/ai-tool/image-generator") ||
    pathname.startsWith("/ai-tool/video-generator");
  const dockDisabled = showCreationDock === false;
  const dockEnabled = isGenerator && !isAuthPage && !dockDisabled;
  const pathCompose = showCompose ?? showComposeOnPath(pathname);
  const needsEngine = (isGenerator || isBrowseEngine) && !isAuthPage;

  const frame = (
    <StudioShellInner
      showCompose={pathCompose}
      showHeader={showHeader}
      dockEnabled={dockEnabled}
      showPromoModal={showPromoModal}
      showWelcomeModal={showWelcomeModal}
      showExitIntent={showExitIntent}
      isAuthPage={isAuthPage}
      immersive={immersive}
      isHome={isHome}
      browseOverlay={isBrowseEngine}
    >
      {children}
    </StudioShellInner>
  );

  if (!needsEngine) {
    return <ShellLayoutProvider>{frame}</ShellLayoutProvider>;
  }

  return (
    <ShellLayoutProvider>
      <CreationEngineProvider>{frame}</CreationEngineProvider>
    </ShellLayoutProvider>
  );
}

function StudioShellWithBrowse({
  children,
  showCompose,
  showHeader,
  dockEnabled,
  showPromoModal,
  showWelcomeModal,
  showExitIntent,
  isAuthPage,
  immersive,
  browseOverlay,
}: {
  children: React.ReactNode;
  showCompose: boolean;
  showHeader: boolean;
  dockEnabled: boolean;
  showPromoModal: boolean;
  showWelcomeModal: boolean;
  showExitIntent: boolean;
  isAuthPage: boolean;
  immersive?: boolean;
  browseOverlay?: boolean;
}) {
  // d.design：首屏居中创作框；滚动后 hero 折叠 + 底部 Dock
  const browse = useStudioBrowseContext();
  const homeBrowseDock = Boolean(browse?.browseMode);
  const composeVisible = homeBrowseDock;
  const contentDockPadding = homeBrowseDock;

  return (
    <StudioShellFrame
      showCompose={composeVisible}
      showHeader={showHeader}
      dockEnabled={dockEnabled}
      showPromoModal={showPromoModal}
      showWelcomeModal={showWelcomeModal}
      showExitIntent={showExitIntent}
      isAuthPage={isAuthPage}
      immersive={immersive}
      homeBrowseDock={homeBrowseDock}
      browseOverlay={browseOverlay}
      contentDockPadding={contentDockPadding}
    >
      {children}
    </StudioShellFrame>
  );
}

function StudioShellInner({
  children,
  showCompose,
  showHeader,
  dockEnabled,
  showPromoModal,
  showWelcomeModal,
  showExitIntent,
  isAuthPage,
  immersive,
  isHome,
  browseOverlay,
}: {
  children: React.ReactNode;
  showCompose: boolean;
  showHeader: boolean;
  dockEnabled: boolean;
  showPromoModal: boolean;
  showWelcomeModal: boolean;
  showExitIntent: boolean;
  isAuthPage: boolean;
  immersive?: boolean;
  isHome: boolean;
  browseOverlay?: boolean;
}) {
  if (isHome) {
    return (
      <StudioBrowseProvider>
        <StudioShellWithBrowse
          showCompose={showCompose}
          showHeader={showHeader}
          dockEnabled={dockEnabled}
          showPromoModal={showPromoModal}
          showWelcomeModal={showWelcomeModal}
          showExitIntent={showExitIntent}
          isAuthPage={isAuthPage}
          immersive={immersive}
          browseOverlay={browseOverlay}
        >
          {children}
        </StudioShellWithBrowse>
      </StudioBrowseProvider>
    );
  }

  return (
    <StudioShellFrame
      showCompose={showCompose}
      showHeader={showHeader}
      dockEnabled={dockEnabled}
      showPromoModal={showPromoModal}
      showWelcomeModal={showWelcomeModal}
      showExitIntent={showExitIntent}
      isAuthPage={isAuthPage}
      immersive={immersive}
      browseOverlay={browseOverlay}
    >
      {children}
    </StudioShellFrame>
  );
}
