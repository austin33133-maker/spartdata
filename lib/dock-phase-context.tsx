"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { DockPhase } from "@/components/creation/CreationDock";

interface DockPhaseContextValue {
  phase: DockPhase;
  setPhase: (phase: DockPhase) => void;
  searchMenuOpen: boolean;
  setSearchMenuOpen: (open: boolean) => void;
  openSearchFocus: () => void;
  openExpanded: () => void;
  collapseToMini: () => void;
}

const DockPhaseContext = createContext<DockPhaseContextValue | null>(null);

export function DockPhaseProvider({
  children,
  initialPhase = "mini",
}: {
  children: ReactNode;
  initialPhase?: DockPhase;
}) {
  const [phase, setPhase] = useState<DockPhase>(initialPhase);
  const [searchMenuOpen, setSearchMenuOpen] = useState(false);

  const openSearchFocus = useCallback(() => {
    setPhase("focus");
    setSearchMenuOpen(true);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const openExpanded = useCallback(() => {
    setPhase("expanded");
    setSearchMenuOpen(false);
  }, []);

  const collapseToMini = useCallback(() => {
    setPhase("mini");
    setSearchMenuOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      phase,
      setPhase,
      searchMenuOpen,
      setSearchMenuOpen,
      openSearchFocus,
      openExpanded,
      collapseToMini,
    }),
    [phase, searchMenuOpen, openSearchFocus, openExpanded, collapseToMini]
  );

  return <DockPhaseContext.Provider value={value}>{children}</DockPhaseContext.Provider>;
}

export function useDockPhase() {
  return useContext(DockPhaseContext);
}
