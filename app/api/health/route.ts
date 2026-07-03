import { NextResponse } from "next/server";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

export const dynamic = "force-dynamic";

function resolveMysqlBackend(): boolean {
  const backend = process.env.NEWAPI_DB_BACKEND?.trim().toLowerCase();
  if (backend === "mysql") return true;
  if (backend === "sqlite") return false;
  // Infer mysql when credentials are present (PM2 may load before sync script runs).
  return Boolean(process.env.NEWAPI_MYSQL_PASSWORD?.trim());
}

function mysqlPing(): boolean {
  const pass = process.env.NEWAPI_MYSQL_PASSWORD?.trim();
  if (!pass) return false;
  const script =
    process.env.NEWAPI_MYSQL_QUERY_SCRIPT ||
    "/opt/spartdata-web/deploy/phase2-mysql-query.py";
  try {
    const out = execFileSync("python3", [script, "SELECT 1 AS ok"], {
      encoding: "utf8",
      timeout: 8000,
      env: {
        ...process.env,
        MYSQL_HOST: process.env.NEWAPI_MYSQL_HOST || "127.0.0.1",
        MYSQL_PORT: process.env.NEWAPI_MYSQL_PORT || "3307",
        MYSQL_USER: process.env.NEWAPI_MYSQL_USER || "spartapi",
        MYSQL_PASSWORD: pass,
        MYSQL_DATABASE: process.env.NEWAPI_MYSQL_DATABASE || "spartdata_newapi",
      },
    });
    return out.includes("ok");
  } catch {
    return false;
  }
}

export async function GET() {
  const dbPath = process.env.NEWAPI_DB_PATH || "/opt/spartdata-newapi/data/one-api.db";
  const useMysql = resolveMysqlBackend();
  const dbPing = useMysql ? mysqlPing() : existsSync(dbPath);
  const dbOk = useMysql
    ? Boolean(process.env.NEWAPI_MYSQL_PASSWORD?.trim()) && dbPing
    : dbPing;

  let newApiOk = false;
  try {
    const base =
      process.env.NEWAPI_INTERNAL_URL?.replace(/\/$/, "") || "http://127.0.0.1:3000";
    const res = await fetch(`${base}/api/status`, {
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    newApiOk = res.ok;
  } catch {
    newApiOk = false;
  }

  const ok = dbOk && newApiOk;
  return NextResponse.json(
    {
      ok,
      service: "spartdata-web",
      checks: {
        newapi_db: dbOk,
        newapi_db_backend: useMysql ? "mysql" : "sqlite",
        newapi_db_ping: dbPing,
        newapi_http: newApiOk,
      },
      ts: new Date().toISOString(),
    },
    { status: ok ? 200 : 503 }
  );
}
