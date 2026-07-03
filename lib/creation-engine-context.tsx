"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  useCreationEngineInternal,
  type CreationEngineMode,
} from "@/lib/use-creation-engine";
import { createContext, useContext } from "react";

type CreationEngine = ReturnType<typeof useCreationEngineInternal>;

const CreationEngineContext = createContext<CreationEngine | null>(null);

function isBrowsePath(pathname: string): boolean {
  return pathname === "/" || pathname === "/inspiration";
}

function CreationEngineProviderInner({
  children,
  mode,
}: {
  children: ReactNode;
  mode: CreationEngineMode;
}) {
  const pathname = usePathname();
  const isVideo = pathname.startsWith("/ai-tool/video-generator");
  const isGenerator =
    isVideo || pathname.startsWith("/ai-tool/image-generator");
  const isBrowse = isBrowsePath(pathname);

  const engine = useCreationEngineInternal({
    defaultTab: isVideo ? "text-video" : "image",
    syncUrl: isGenerator && mode === "studio",
    mode: isBrowse ? "browse" : mode,
  });

  return (
    <CreationEngineContext.Provider value={engine}>{children}</CreationEngineContext.Provider>
  );
}

export function CreationEngineProvider({
  children,
  mode = "studio",
}: {
  children: ReactNode;
  mode?: CreationEngineMode;
}) {
  return (
    <Suspense fallback={null}>
      <CreationEngineProviderInner mode={mode}>{children}</CreationEngineProviderInner>
    </Suspense>
  );
}

export function useCreationEngine(): CreationEngine {
  const ctx = useContext(CreationEngineContext);
  if (!ctx) {
    throw new Error("useCreationEngine must be used within CreationEngineProvider");
  }
  return ctx;
}

export function useOptionalCreationEngine(): CreationEngine | null {
  return useContext(CreationEngineContext);
}

export function isStudioBrowseEnginePath(pathname: string): boolean {
  return isBrowsePath(pathname);
}
