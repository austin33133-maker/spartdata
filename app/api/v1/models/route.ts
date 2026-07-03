import { NextRequest, NextResponse } from "next/server";

import { proxyModels } from "@/lib/api";

import { checkV1RateLimit, extractBearerKey, validateApiKey } from "@/lib/v1-guard";



export async function GET(req: NextRequest) {

  try {

    const apiKey = extractBearerKey(req.headers.get("authorization"));

    const keyErr = validateApiKey(apiKey);

    if (keyErr) {

      return NextResponse.json({ error: { message: keyErr } }, { status: 401 });

    }



    const rl = checkV1RateLimit(req, apiKey);

    if (!rl.ok) {

      return NextResponse.json(

        { error: { message: "Rate limit exceeded" } },

        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }

      );

    }



    const { status, data } = await proxyModels(apiKey);

    return NextResponse.json(data, { status });

  } catch (e) {

    return NextResponse.json(

      { error: { message: e instanceof Error ? e.message : "Proxy error" } },

      { status: 500 }

    );

  }

}


