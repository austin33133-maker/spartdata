import { NextRequest, NextResponse } from "next/server";

import { proxyChat } from "@/lib/api";

import { checkV1RateLimit, extractBearerKey, validateApiKey } from "@/lib/v1-guard";



export async function POST(req: NextRequest) {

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



    const body = await req.json();

    const { status, data } = await proxyChat(body, apiKey);

    return NextResponse.json(data, { status });

  } catch (e) {

    return NextResponse.json(

      { error: { message: e instanceof Error ? e.message : "Proxy error" } },

      { status: 500 }

    );

  }

}



export async function GET() {

  return NextResponse.json({

    endpoints: ["/api/v1/chat/completions", "/api/v1/models", "/api/v1/generate"],

  });

}


