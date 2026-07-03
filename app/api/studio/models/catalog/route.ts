import { NextResponse } from "next/server";

import { fetchStudioModelsCatalogServer } from "@/lib/newapi-channel-models-server";

export const dynamic = "force-dynamic";

/** Public Studio model list — mirrors enabled New API channel models (no login). */
export async function GET() {
  const catalog = await fetchStudioModelsCatalogServer();
  return NextResponse.json(catalog, {
    headers: {
      "Cache-Control": "public, max-age=30, stale-while-revalidate=60",
      "X-Model-Source": catalog.source,
    },
  });
}
