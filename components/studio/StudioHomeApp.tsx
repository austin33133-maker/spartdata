"use client";

import { PlatformShell } from "@/components/platform";
import { StudioHome } from "@/components/studio/StudioHome";

/** Homepage client tree — loaded after SSR skeleton paints. */
export function StudioHomeApp() {
  return (
    <PlatformShell
      showCompose={false}
      showHeader={false}
      showPromoModal
      showWelcomeModal
      showExitIntent
    >
      <StudioHome />
    </PlatformShell>
  );
}
