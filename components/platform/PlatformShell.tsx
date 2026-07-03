"use client";

import { StudioShell } from "@/components/studio/StudioShell";

interface PlatformShellProps {
  children: React.ReactNode;
  showCreationDock?: boolean;
  showFloatingPrompt?: boolean;
  showCompose?: boolean;
  showHeader?: boolean;
  showPromoModal?: boolean;
  showWelcomeModal?: boolean;
  showExitIntent?: boolean;
}

/** Legacy wrapper — all pages use StudioShell */
export function PlatformShell(props: PlatformShellProps) {
  const dockOff = props.showCreationDock === false || props.showFloatingPrompt === false;
  return (
    <StudioShell
      showCompose={props.showCompose}
      showHeader={props.showHeader}
      showCreationDock={dockOff ? false : undefined}
      showPromoModal={props.showPromoModal}
      showWelcomeModal={props.showWelcomeModal}
      showExitIntent={props.showExitIntent}
    >
      {props.children}
    </StudioShell>
  );
}

export { StudioShell as AdminCanvasShell } from "@/components/studio/StudioShell";
