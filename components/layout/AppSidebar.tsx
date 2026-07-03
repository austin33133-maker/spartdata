"use client";

import { PlatformShell } from "@/components/platform";

/** @deprecated Use PlatformShell directly */
export function StudioLayout({ children }: { children: React.ReactNode }) {
  return <PlatformShell showFloatingPrompt={false}>{children}</PlatformShell>;
}

/** @deprecated Sidebar removed — unified PlatformSidebar in PlatformShell */
export function AppSidebar() {
  return null;
}
