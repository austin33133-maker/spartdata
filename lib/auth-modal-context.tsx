"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { AuthModal } from "@/components/platform/AuthModal";
import { setAuthReturnPath } from "./auth-return";

export type AuthMode = "login" | "register";

const OPEN_EVENT = "spart:auth-open";

interface AuthModalContextValue {
  openAuth: (mode?: AuthMode, nextPath?: string) => void;
  closeAuth: () => void;
}

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

export function AuthModalProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AuthMode>("login");

  const openAuth = useCallback((nextMode: AuthMode = "login", nextPath?: string) => {
    if (nextPath) setAuthReturnPath(nextPath);
    setMode(nextMode);
    setOpen(true);
  }, []);

  const closeAuth = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<{ mode?: AuthMode; nextPath?: string }>).detail;
      openAuth(detail?.mode ?? "login", detail?.nextPath);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, [openAuth]);

  return (
    <AuthModalContext.Provider value={{ openAuth, closeAuth }}>
      {children}
      <AuthModal open={open} mode={mode} onClose={closeAuth} onModeChange={setMode} />
    </AuthModalContext.Provider>
  );
}

export function useAuthModal() {
  const ctx = useContext(AuthModalContext);
  if (!ctx) throw new Error("useAuthModal must be used within AuthModalProvider");
  return ctx;
}

/** Open Studio auth modal from anywhere (no full-page redirect). */
export function openAuthModal(mode: AuthMode = "login", nextPath?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(OPEN_EVENT, { detail: { mode, nextPath } })
  );
}
