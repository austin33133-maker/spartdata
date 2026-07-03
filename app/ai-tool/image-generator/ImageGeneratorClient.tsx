"use client";

import { StudioShell } from "@/components/studio/StudioShell";
import { GeneratorCanvasWorkspace } from "@/components/creation/GeneratorCanvasWorkspace";
import { GeneratorCanvasErrorBoundary } from "@/components/creation/GeneratorCanvasErrorBoundary";

export default function ImageGeneratorClient() {
  return (
    <StudioShell showPromoModal={false} showHeader={false}>
      <GeneratorCanvasErrorBoundary>
        <GeneratorCanvasWorkspace />
      </GeneratorCanvasErrorBoundary>
    </StudioShell>
  );
}
