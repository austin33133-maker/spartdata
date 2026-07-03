"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { PlatformShell } from "@/components/platform";
import { StudioCatalogFeed } from "@/components/studio/StudioCatalogFeed";

function ImageModelContent() {
  const searchParams = useSearchParams();
  const searchQuery = searchParams.get("q") ?? "";

  return <StudioCatalogFeed tab="models" searchQuery={searchQuery} />;
}

export default function ImageModelPage() {
  return (
    <PlatformShell showCompose={false} showCreationDock={false}>
      <Suspense fallback={null}>
        <ImageModelContent />
      </Suspense>
    </PlatformShell>
  );
}
