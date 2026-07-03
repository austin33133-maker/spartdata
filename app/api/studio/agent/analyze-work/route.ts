import { NextResponse } from "next/server";
import { clientIp } from "@/lib/rate-limit";
import { checkRateLimitCombined } from "@/lib/rate-limit-combined";
import { analyzeWorkWithAgent, buildInstantWorkAnalysis } from "@/lib/work-agent-server";
import { getWorkById } from "@/lib/work-resolver";
import type { WorkItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = clientIp(request);
  const rl = checkRateLimitCombined(`agent:analyze:${ip}`, 30, 60_000);
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, message: `请求过于频繁，请 ${rl.retryAfterSec} 秒后重试` },
      { status: 429 }
    );
  }

  let body: { workId?: string; instantOnly?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid JSON" }, { status: 400 });
  }

  const workId = body.workId?.trim();
  if (!workId) {
    return NextResponse.json({ ok: false, message: "缺少 workId" }, { status: 400 });
  }

  const work = getWorkById(workId);
  if (!work) {
    return NextResponse.json({ ok: false, message: "作品不存在" }, { status: 404 });
  }

  if (body.instantOnly) {
    const instant = buildInstantWorkAnalysis(work);
    return NextResponse.json({ ok: true, work: slimWork(work), ...instant });
  }

  const instant = buildInstantWorkAnalysis(work);
  const ai = await analyzeWorkWithAgent(work);

  return NextResponse.json({
    ok: true,
    work: slimWork(work),
    analysis: ai.analysis,
    tags: ai.tags,
    source: ai.source,
    instant: instant.analysis,
  });
}

function slimWork(work: WorkItem) {
  return {
    id: work.id,
    title: work.title,
    author: work.author,
    authorId: work.authorId,
    likes: work.likes,
    modelId: work.modelId,
    modelName: work.modelName,
    category: work.category,
    tags: work.tags,
    params: work.params,
  };
}
