"use client";

import { PlatformShell } from "@/components/platform";
import { StudioCatalogFeed } from "@/components/studio/StudioCatalogFeed";

export default function VideoEffectPage() {
  return (
    <PlatformShell showCompose={false} showCreationDock={false}>
      <StudioCatalogFeed tab="video-effects" />
    </PlatformShell>
  );
}
