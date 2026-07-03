import { NextResponse } from "next/server";

import { forwardNewApiGet, mergeSessionCookies, passThroughSetCookies, setStudioUserIdCookie } from "@/lib/studio-auth-proxy";
import { enrichStudioAuthData } from "@/lib/studio-checkin-server";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ provider: string }> };

export async function GET(request: Request, context: RouteContext) {
  const { provider } = await context.params;
  const url = new URL(request.url);
  const query = url.searchParams.toString();

  const upstream = await forwardNewApiGet(
    `/oauth/${encodeURIComponent(provider)}`,
    request.headers.get("cookie"),
    query
  );

  const data = (await upstream.json().catch(() => ({}))) as {
    success?: boolean;
    message?: string;
    data?: { id?: number; apiKey?: string; [key: string]: unknown };
  };

  if (data.success !== false && data.data?.id != null) {
    const userId = String(data.data.id);
    const sessionCookie = mergeSessionCookies(request.headers.get("cookie"), upstream);
    data.data = (await enrichStudioAuthData(
      sessionCookie,
      userId,
      data.data as Record<string, unknown>
    )) as typeof data.data;
  }

  const res = NextResponse.json(data, { status: upstream.status });
  passThroughSetCookies(upstream, res);
  if (data.success !== false && data.data?.id != null) {
    setStudioUserIdCookie(data.data.id, res);
  }
  return res;
}
