import { NextRequest, NextResponse } from "next/server";
import type { AssetRecord } from "@/lib/asset-history";
import { appendUserAsset, mergeUserAssets, patchUserAsset, readUserAssets } from "@/lib/asset-store-server";
import { fetchSelfFromRequest } from "@/lib/studio-auth-server";

export async function GET(request: NextRequest) {
  const user = await fetchSelfFromRequest(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await readUserAssets(user.id);
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const user = await fetchSelfFromRequest(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  if (body.action === "merge" && Array.isArray(body.items)) {
    const items = await mergeUserAssets(user.id, body.items as AssetRecord[]);
    return NextResponse.json({ items });
  }

  const record = body as AssetRecord;
  if (!record?.url || !record?.type) {
    return NextResponse.json({ error: "Missing asset fields" }, { status: 400 });
  }

  const entry: AssetRecord = {
    id: record.id || `asset-${Date.now()}`,
    type: record.type,
    url: record.url,
    prompt: record.prompt || "",
    model: record.model || "",
    createdAt: record.createdAt || new Date().toISOString(),
    favorite: record.favorite,
    source: record.source,
    toolId: record.toolId,
    published: false,
  };

  const items = await appendUserAsset(user.id, entry);
  return NextResponse.json({ item: entry, items });
}

export async function PATCH(request: NextRequest) {
  const user = await fetchSelfFromRequest(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body?.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const patch: Partial<Pick<AssetRecord, "favorite" | "published" | "authorName" | "authorId">> = {};
  if (typeof body.published === "boolean") {
    if (body.published === true && body.confirmPublish !== true) {
      return NextResponse.json(
        { error: "Public publish requires explicit confirmation" },
        { status: 400 }
      );
    }
    patch.published = body.published;
    if (body.published) {
      patch.authorName = user.username;
      patch.authorId = user.id;
    } else {
      patch.authorName = undefined;
      patch.authorId = undefined;
    }
  }
  if (typeof body.favorite === "boolean") patch.favorite = body.favorite;

  const items = await patchUserAsset(user.id, body.id as string, patch);
  const item = items.find((r) => r.id === body.id);
  return NextResponse.json({ item, items });
}
