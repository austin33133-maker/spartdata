"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { PlatformShell } from "@/components/platform";
import { useAuthModal } from "@/lib/auth-modal-context";
import { setAuthReturnPath } from "@/lib/auth-return";

function LoginInner() {
  const { openAuth } = useAuthModal();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");

  useEffect(() => {
    const returnPath = next && next.startsWith("/") ? next : undefined;
    if (returnPath) setAuthReturnPath(returnPath);
    openAuth("login", returnPath);
  }, [openAuth, next]);

  return <div className="min-h-[50vh]" />;
}

/** /login — Studio shell + auth modal; ?next=/admin for admin return. */
export default function LoginPage() {
  return (
    <PlatformShell showPromoModal={false} showWelcomeModal={false} showExitIntent={false}>
      <Suspense fallback={<div className="min-h-[50vh]" />}>
        <LoginInner />
      </Suspense>
    </PlatformShell>
  );
}
