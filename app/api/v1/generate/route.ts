import { NextRequest, NextResponse } from "next/server";

import { generateImage } from "@/lib/api";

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

    const { prompt, model } = body;

    const result = await generateImage(prompt, model || "gpt-4o", apiKey);

    return NextResponse.json({ data: [result] });

  } catch (e) {

    return NextResponse.json(

      { error: { message: e instanceof Error ? e.message : "Generate error" } },

      { status: 500 }

    );

  }

}


