import { NextRequest, NextResponse } from "next/server";

import { fetchStudioModelsCatalogServer } from "@/lib/newapi-channel-models-server";
import { fetchSelfFromRequest } from "@/lib/studio-auth-server";
import { cacheGet, cacheSet } from "@/lib/studio-cache";

const MODELS_TTL_SEC = Number(process.env.STUDIO_MODELS_CACHE_TTL_SEC || "45");

export async function GET(request: NextRequest) {
  const user = await fetchSelfFromRequest(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const cacheKey = `models:user:${user.id}`;
  const cached = cacheGet<{
    userId: string;
    source: string;
    image: unknown;
    video: unknown;
    chat: unknown;
    modelIds: string[];
  }>(cacheKey);
  if (cached) {
    return NextResponse.json(cached, {
      headers: { "X-Cache": "HIT", "Cache-Control": "private, max-age=15" },
    });
  }

  const catalog = await fetchStudioModelsCatalogServer();
  const body = {
    userId: user.id,
    source: catalog.source,
    image: catalog.image,
    video: catalog.video,
    chat: catalog.chat,
    modelIds: catalog.modelIds,
  };
  cacheSet(cacheKey, body, MODELS_TTL_SEC);

  return NextResponse.json(body, {
    headers: { "X-Cache": "MISS", "Cache-Control": "private, max-age=15" },
  });
}
