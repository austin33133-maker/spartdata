import { NextResponse } from "next/server";

import {
  resolveTurnstileSiteKeyServer,
  turnstileConfigured,
} from "@/lib/turnstile-config";

export const dynamic = "force-dynamic";

/** Runtime Turnstile site key from server env (not build-inlined NEXT_PUBLIC). */
export async function GET(request: Request) {
  const host = request.headers.get("host")?.split(":")[0] ?? "";
  const siteKey = resolveTurnstileSiteKeyServer(host);
  return NextResponse.json({
    enabled: siteKey.length > 0,
    siteKey,
  });
}
