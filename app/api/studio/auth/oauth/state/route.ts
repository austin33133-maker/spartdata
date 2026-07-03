import { NextResponse } from "next/server";

import { forwardNewApiGet, passThroughSetCookies } from "@/lib/studio-auth-proxy";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const aff = url.searchParams.get("aff");
  const query = aff ? `aff=${encodeURIComponent(aff)}` : "";

  const upstream = await forwardNewApiGet("/api/oauth/state", request.headers.get("cookie"), query);
  const data = await upstream.json().catch(() => ({}));
  const res = NextResponse.json(data, { status: upstream.status });
  passThroughSetCookies(upstream, res);
  return res;
}
