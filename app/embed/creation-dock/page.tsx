"use client";

import { CreationOverlay } from "@/components/creation/CreationOverlay";
import { CreationEngineProvider } from "@/lib/creation-engine-context";

/** Iframe target for New API /dashboard — LibLib-style creation dock. */
export default function EmbedCreationDockPage() {
  return (
    <CreationEngineProvider mode="embed">
      <CreationOverlay embedded />
    </CreationEngineProvider>
  );
}
