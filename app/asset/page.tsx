"use client";

import { Suspense } from "react";
import { AssetLibraryPage } from "@/components/asset/AssetLibraryPage";

export default function AssetPage() {
  return (
    <Suspense fallback={null}>
      <AssetLibraryPage />
    </Suspense>
  );
}
