import { NextRequest, NextResponse } from "next/server";
import type { AssetRecord } from "@/lib/asset-history";
import { listPublishedGallery } from "@/lib/asset-store-server";
import type { WorkItem } from "@/lib/types";

function toWorkItem(asset: AssetRecord, index: number): WorkItem {
  const author = asset.authorName || "Creator";
  const authorId =
    asset.authorId || author.toLowerCase().replace(/\s+/g, "-");
  return {
    id: `pub-${asset.id}`,
    imageUrl: asset.url,
    title: asset.prompt.slice(0, 80) || "Untitled",
    author,
    authorId,
    likes: 12 + (index % 40),
    modelId: asset.model || "flux-2-pro",
    modelName: asset.model || "Flux.2 Pro",
    category: asset.type === "video" ? "视频" : "图像",
    categoryKey: asset.type === "video" ? "video" : "image",
    tags: [asset.type, asset.source || "studio"].filter(Boolean) as string[],
    params: {
      prompt: asset.prompt,
      negative: "",
      sampler: "DPM++ 2M",
      steps: 28,
      cfg: 7,
      seed: index,
      width: 1024,
      height: 1024,
    },
  };
}

export async function GET() {
  const items = await listPublishedGallery(120);
  const works = items.filter((a) => a.type === "image").map(toWorkItem);
  return NextResponse.json({ items: works, count: works.length });
}
