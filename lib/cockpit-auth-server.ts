import { readFileSync, existsSync } from "node:fs";

const TOKEN_KEY = "newapi_tools_token";
const EXPIRY_KEY = "newapi_tools_token_expiry";

function loadToolPassword(): string | null {
  if (process.env.NEWAPI_TOOL_ADMIN_PASSWORD) {
    return process.env.NEWAPI_TOOL_ADMIN_PASSWORD;
  }
  for (const envFile of [
    process.env.NEWAPI_TOOL_ENV,
    "/opt/spartdata-web/.env.cockpit",
    "/opt/newapi-tools/.env",
  ]) {
    if (!envFile || !existsSync(envFile)) continue;
    for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#") || !trimmed.startsWith("ADMIN_PASSWORD=")) continue;
      return trimmed.slice("ADMIN_PASSWORD=".length).trim();
    }
  }
  return null;
}

function toolBaseUrl(): string {
  return (process.env.NEWAPI_TOOL_INTERNAL_URL || "http://127.0.0.1:1145").replace(/\/$/, "");
}

export interface CockpitLoginResult {
  token: string;
  expiresAtMs: number;
  tokenKey: typeof TOKEN_KEY;
  expiryKey: typeof EXPIRY_KEY;
}

/** Server-side login to NewAPI-Tool for embedded admin cockpit. */
export async function loginCockpitTool(): Promise<CockpitLoginResult | null> {
  const password = loadToolPassword();
  if (!password) return null;

  try {
    const res = await fetch(`${toolBaseUrl()}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ password }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const body = (await res.json()) as {
      success?: boolean;
      token?: string;
      expires_at?: string;
    };
    if (!body.success || !body.token) return null;

    const expiresAtMs = body.expires_at
      ? Date.parse(body.expires_at)
      : Date.now() + 24 * 60 * 60 * 1000;

    return {
      token: body.token,
      expiresAtMs,
      tokenKey: TOKEN_KEY,
      expiryKey: EXPIRY_KEY,
    };
  } catch {
    return null;
  }
}
