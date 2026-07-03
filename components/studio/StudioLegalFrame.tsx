"use client";

import { PlatformShell } from "@/components/platform";
import { StudioSiteFooter } from "./StudioSiteFooter";

export function StudioLegalFrame({ children }: { children: React.ReactNode }) {
  return (
    <PlatformShell showCreationDock={false}>
      <div className="studio-canvas">
        <div className="studio-canvas-inner max-w-3xl prose prose-slate">
          {children}
          <StudioSiteFooter />
        </div>
      </div>
    </PlatformShell>
  );
}
