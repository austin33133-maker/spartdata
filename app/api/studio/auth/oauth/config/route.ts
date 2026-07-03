import { NextResponse } from "next/server";

import { parseOAuthProviders, type NewApiStatusPayload } from "@/lib/oauth-studio";
import { forwardNewApiGet } from "@/lib/studio-auth-proxy";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const upstream = await forwardNewApiGet("/api/status", request.headers.get("cookie"));
  const status = (await upstream.json().catch(() => ({}))) as NewApiStatusPayload & {
    success?: boolean;
    data?: NewApiStatusPayload;
  };

  const payload = status.data ?? status;
  const providers = parseOAuthProviders(payload);

  return NextResponse.json({ success: true, data: { providers } });
}
