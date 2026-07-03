"use client";

import { useEffect } from "react";
import { PlatformShell } from "@/components/platform";
import { useAuthModal } from "@/lib/auth-modal-context";

/** /register — Studio shell + register modal. */
export default function RegisterPage() {
  const { openAuth } = useAuthModal();

  useEffect(() => {
    openAuth("register");
  }, [openAuth]);

  return (
    <PlatformShell showPromoModal={false} showWelcomeModal={false} showExitIntent={false}>
      <div className="min-h-[50vh]" />
    </PlatformShell>
  );
}
