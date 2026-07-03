import { NextRequest, NextResponse } from "next/server";
import { listCommunityModelItems, publishCommunityModel } from "@/lib/community-models-store";
import { fetchSelfFromRequest } from "@/lib/studio-auth-server";

export async function GET() {
  const items = await listCommunityModelItems(80);
  return NextResponse.json({ items, count: items.length });
}

export async function POST(request: NextRequest) {
  const user = await fetchSelfFromRequest(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json().catch(() => null);
  if (!body?.name?.trim() || !body?.description?.trim()) {
    return NextResponse.json({ error: "Missing name or description" }, { status: 400 });
  }

  const type = body.type === "workflow" ? "workflow" : "lora";
  const item = await publishCommunityModel(user.id, user.username || "Creator", {
    name: body.name,
    type,
    description: body.description,
    triggerWords: body.triggerWords,
    baseModel: body.baseModel,
    cover: body.cover,
  });

  return NextResponse.json({ item });
}
