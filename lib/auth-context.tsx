"use client";



import {

  createContext,

  useCallback,

  useContext,

  useEffect,

  useRef,

  useState,

  type ReactNode,

} from "react";

import type { UserSession } from "./types";

import {

  claimDailyCheckinClient,

  fetchSelfNewApi,

  fetchUserToken,

  logoutNewApi,

} from "./newapi-auth";

import { consumeAuthReturnPath } from "./auth-return";

import {

  emitUserChanged,

  purgeLegacyUnscopedStorage,

  setActiveUserScope,

} from "./user-scoped-storage";

import { clearNewApiLocalUser, syncNewApiLocalUser } from "./newapi-session-bridge";



const STORAGE_KEY = "spartdata_session";

const BACKGROUND_SYNC_MS = 90_000;



interface ApplySessionOptions {

  redirectAfterLogin?: boolean;

  /** Skip daily check-in (background sync / page load). */

  light?: boolean;

}



interface AuthContextValue {

  user: UserSession | null;

  logout: () => Promise<void>;

  updateCredits: (delta: number) => void;

  syncQuotaFromServer: () => Promise<void>;

  setApiKey: (key: string) => void;

  refreshUser: () => Promise<void>;

  refreshApiKey: () => Promise<string | null>;

  signIn: (session: UserSession, options?: ApplySessionOptions) => Promise<void>;

  isLoggedIn: boolean;

  loading: boolean;

}



const AuthContext = createContext<AuthContextValue | null>(null);



function loadLocalSession(): UserSession | null {

  if (typeof window === "undefined") return null;

  try {

    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) return null;

    return normalizeSession(JSON.parse(raw) as UserSession);

  } catch {

    return null;

  }

}



function normalizeSession(session: UserSession): UserSession {

  const quota = session.quota ?? session.credits ?? 0;

  return { ...session, quota, credits: quota };

}



/** Persist profile only — API key stays in memory (fetched on demand). */

function saveLocalSession(user: UserSession | null) {

  if (typeof window === "undefined") return;

  if (!user) {

    localStorage.removeItem(STORAGE_KEY);

    return;

  }

  const { apiKey: _omit, ...safe } = user;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));

}



async function applyDailyCheckin(session: UserSession): Promise<UserSession> {

  const result = await claimDailyCheckinClient(session.id);

  if (!result?.claimed || result.quota == null) return session;

  return normalizeSession({ ...session, quota: result.quota, credits: result.quota });

}



async function enrichWithApiKey(session: UserSession, eager: boolean): Promise<UserSession> {

  if (session.apiKey || !eager) return session;

  const token = await fetchUserToken(session.id);

  if (!token) return session;

  return { ...session, apiKey: token };

}



export function AuthProvider({ children }: { children: ReactNode }) {

  const [user, setUser] = useState<UserSession | null>(null);

  const [loading, setLoading] = useState(true);

  const prevUserIdRef = useRef<string | null>(null);

  const lastBackgroundSyncRef = useRef(0);



  const switchUserScope = useCallback((next: UserSession | null) => {

    const prevId = prevUserIdRef.current;

    const nextId = next?.id ?? null;

    if (prevId !== nextId) {

      emitUserChanged(prevId, nextId);

    }

    setActiveUserScope(nextId);

    prevUserIdRef.current = nextId;

  }, []);



  const applySession = useCallback(

    async (session: UserSession | null, options?: ApplySessionOptions) => {

      if (!session) {

        switchUserScope(null);

        setUser(null);

        saveLocalSession(null);

        clearNewApiLocalUser();

        return;

      }



      const light = options?.light === true;

      const enriched = await enrichWithApiKey(session, !light);

      const withCheckin = light ? enriched : await applyDailyCheckin(enriched);

      const normalized = normalizeSession(withCheckin);

      switchUserScope(normalized);

      setUser(normalized);

      saveLocalSession(normalized);

      syncNewApiLocalUser(normalized);



      if (light && !normalized.apiKey) {

        void fetchUserToken(normalized.id).then((token) => {

          if (!token) return;

          setUser((prev) => {

            if (!prev || prev.id !== normalized.id) return prev;

            const next = { ...prev, apiKey: token };

            return next;

          });

        });

      }



      if (options?.redirectAfterLogin && typeof window !== "undefined") {

        const returnPath = consumeAuthReturnPath();

        if (returnPath) window.location.assign(returnPath);

      }

    },

    [switchUserScope]

  );



  const signIn = useCallback(

    async (session: UserSession, options?: ApplySessionOptions) => {

      await applySession(session, options);

    },

    [applySession]

  );



  const refreshUser = useCallback(

    async (opts?: { forceLogout?: boolean; background?: boolean }) => {

      const remote = await fetchSelfNewApi();

      if (remote.ok) {

        await applySession(remote.user, { light: true });

        return;

      }

      if (remote.reason === "unauthorized" && !opts?.background) {

        switchUserScope(null);

        setUser(null);

        saveLocalSession(null);

        clearNewApiLocalUser();

        return;

      }

      if (opts?.forceLogout) {

        switchUserScope(null);

        setUser(null);

        saveLocalSession(null);

        clearNewApiLocalUser();

      }

    },

    [applySession, switchUserScope]

  );



  useEffect(() => {

    let cancelled = false;

    purgeLegacyUnscopedStorage();



    const local = loadLocalSession();

    if (local) {

      setActiveUserScope(local.id);

      prevUserIdRef.current = local.id;

      setUser(normalizeSession(local));

    }



    setLoading(false);



    (async () => {

      const remote = await fetchSelfNewApi();

      if (cancelled) return;



      if (remote.ok) {

        await applySession(remote.user, { light: true });

        window.setTimeout(() => {

          if (!cancelled) {

            void applyDailyCheckin(remote.user).then((next) => {

              if (cancelled) return;

              const normalized = normalizeSession(next);

              setUser(normalized);

              saveLocalSession(normalized);

            });

          }

        }, 2500);

        return;

      }



      if (remote.reason === "unauthorized" && local) {

        return;

      }

    })();



    return () => {

      cancelled = true;

    };

  }, [applySession, switchUserScope]);



  useEffect(() => {

    const maybeSync = () => {

      if (typeof navigator !== "undefined" && !navigator.onLine) return;

      const now = Date.now();

      if (now - lastBackgroundSyncRef.current < BACKGROUND_SYNC_MS) return;

      lastBackgroundSyncRef.current = now;

      void refreshUser({ background: true });

    };



    const onVisible = () => {

      if (document.visibilityState === "visible") maybeSync();

    };



    document.addEventListener("visibilitychange", onVisible);

    window.addEventListener("online", maybeSync);

    return () => {

      document.removeEventListener("visibilitychange", onVisible);

      window.removeEventListener("online", maybeSync);

    };

  }, [refreshUser]);



  const logout = useCallback(async () => {

    switchUserScope(null);

    setUser(null);

    saveLocalSession(null);

    clearNewApiLocalUser();

    await logoutNewApi();

  }, [switchUserScope]);



  const updateCredits = useCallback((delta: number) => {

    setUser((prev) => {

      if (!prev) return prev;

      const base = prev.quota ?? prev.credits ?? 0;

      const nextQuota = Math.max(0, base + delta);

      const next = { ...prev, quota: nextQuota, credits: nextQuota };

      saveLocalSession(next);

      return next;

    });

  }, []);



  const setApiKey = useCallback((key: string) => {

    setUser((prev) => {

      if (!prev) return prev;

      return { ...prev, apiKey: key };

    });

  }, []);



  const refreshApiKey = useCallback(async () => {

    const token = await fetchUserToken(user?.id);

    if (token) {

      setApiKey(token);

    }

    return token;

  }, [setApiKey, user?.id]);



  const syncQuotaFromServer = useCallback(async () => {

    await refreshUser({ background: true });

  }, [refreshUser]);



  return (

    <AuthContext.Provider

      value={{

        user,

        logout,

        updateCredits,

        syncQuotaFromServer,

        setApiKey,

        refreshUser,

        refreshApiKey,

        signIn,

        isLoggedIn: !!user,

        loading,

      }}

    >

      {children}

    </AuthContext.Provider>

  );

}



export function useAuth() {

  const ctx = useContext(AuthContext);

  if (!ctx) throw new Error("useAuth must be used within AuthProvider");

  return ctx;

}

