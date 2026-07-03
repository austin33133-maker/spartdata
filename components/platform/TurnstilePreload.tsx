"use client";

import { useEffect } from "react";
import { preloadTurnstileAssets } from "@/components/platform/TurnstileWidget";

/** Warm Turnstile script + site key on first paint — register modal opens faster. */
export function TurnstilePreload() {
  useEffect(() => {
    void preloadTurnstileAssets();
  }, []);
  return null;
}
