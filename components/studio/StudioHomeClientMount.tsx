"use client";

import { useEffect } from "react";
import { StudioHomeApp } from "./StudioHomeApp";

/** Homepage client tree — replaces SSR skeleton once hydrated. */
export function StudioHomeClientMount() {
  useEffect(() => {
    document.documentElement.classList.add("studio-hydrated");
  }, []);

  return (
    <div className="studio-client-root">
      <StudioHomeApp />
    </div>
  );
}
