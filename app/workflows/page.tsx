"use client";

import { PlatformShell } from "@/components/platform";
import { StudioCatalogFeed } from "@/components/studio/StudioCatalogFeed";

export default function WorkflowsPage() {
  return (
    <PlatformShell showCompose={false} showCreationDock={false}>
      <StudioCatalogFeed tab="workflows" />
    </PlatformShell>
  );
}
