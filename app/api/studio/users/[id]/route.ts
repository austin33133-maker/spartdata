import { NextRequest, NextResponse } from "next/server";
import { listPublishedByAuthor } from "@/lib/asset-store-server";
import { listCommunityModelsByUser } from "@/lib/community-models-store";
import type { WorkItem } from "@/lib/types";

function assetToWork(asset: Awaited<ReturnType<typeof listPublishedByAuthor>>[number], index: number): WorkItem {
  return {
    id: `pub-${asset.id}`,
    imageUrl: asset.url,
    title: asset.prompt.slice(0, 80) || "Untitled",
    author: asset.authorName || "Creator",
    authorId: asset.authorId || asset.authorName?.toLowerCase().replace(/\s+/g, "-") || "creator",
    likes: 8 + (index % 20),
    modelId: asset.model || "flux-2-pro",
    modelName: asset.model || "Flux.2 Pro",
    category: asset.type === "video" ? "视频" : "图像",
    categoryKey: asset.type === "video" ? "video" : "image",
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

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = decodeURIComponent(params.id);
  const [works, models] = await Promise.all([
    listPublishedByAuthor(id, 48),
    listCommunityModelsByUser(id, 24),
  ]);

  const authorName = works[0]?.authorName || models[0]?.author || id;

  return NextResponse.json({
    profile: {
      id,
      name: authorName,
      worksCount: works.length,
      modelsCount: models.length,
    },
    works: works.filter((w) => w.type === "image").map(assetToWork),
    models,
  });
}
