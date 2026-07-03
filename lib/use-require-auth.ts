"use client";

import { useEffect } from "react";
import { useAuth } from "./auth-context";
import { goToLogin } from "./auth-return";

/** Redirect to New API login when session is absent (after auth bootstrap). */
export function useRequireAuth(nextPath?: string) {
  const { isLoggedIn, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (!isLoggedIn) {
      const path =
        nextPath || (typeof window !== "undefined" ? `${window.location.pathname}${window.location.search}` : "/");
      goToLogin(path);
    }
  }, [isLoggedIn, loading, nextPath]);

  return { isLoggedIn, loading, ready: !loading && isLoggedIn };
}
