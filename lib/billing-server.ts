import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { classifyConsumptionLog, type ConsumptionCategory } from "./consumption-records";

const DB_PATH =
  process.env.NEWAPI_DB_PATH || "/opt/spartdata-newapi/data/one-api.db";

type Row = Record<string, string | number | null>;

function loadMysqlEnvFromFile(): void {
  if (process.env.NEWAPI_MYSQL_PASSWORD) return;
  const envFile = "/opt/spartdata-newapi/.env.mysql";
  if (!existsSync(envFile)) return;
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const eq = trimmed.indexOf("=");
    const k = trimmed.slice(0, eq).trim();
    const v = trimmed.slice(eq + 1).trim();
    if (!process.env[k]) process.env[k] = v;
  }
  if (process.env.MYSQL_PASSWORD && !process.env.NEWAPI_MYSQL_PASSWORD) {
    process.env.NEWAPI_DB_BACKEND = "mysql";
    process.env.NEWAPI_MYSQL_PASSWORD = process.env.MYSQL_PASSWORD;
  }
}

function dbBackend(): "mysql" | "sqlite" {
  loadMysqlEnvFromFile();
  if (process.env.NEWAPI_DB_BACKEND === "mysql") return "mysql";
  if (process.env.NEWAPI_MYSQL_PASSWORD) return "mysql";
  return "sqlite";
}

function query(sql: string): Row[] {
  if (dbBackend() === "mysql") {
    const pass = process.env.NEWAPI_MYSQL_PASSWORD;
    if (!pass) return [];
    const script =
      process.env.NEWAPI_MYSQL_QUERY_SCRIPT ||
      "/opt/spartdata-web/deploy/phase2-mysql-query.py";
    try {
      const out = execFileSync("python3", [script, sql], {
        encoding: "utf8",
        timeout: 20000,
        env: {
          ...process.env,
          MYSQL_HOST: process.env.NEWAPI_MYSQL_HOST || "127.0.0.1",
          MYSQL_PORT: process.env.NEWAPI_MYSQL_PORT || "3307",
          MYSQL_USER: process.env.NEWAPI_MYSQL_USER || "spartapi",
          MYSQL_PASSWORD: pass,
          MYSQL_DATABASE: process.env.NEWAPI_MYSQL_DATABASE || "spartdata_newapi",
        },
      });
      if (!out?.trim()) return [];
      return JSON.parse(out) as Row[];
    } catch {
      return [];
    }
  }
  if (!existsSync(DB_PATH)) return [];
  try {
    const out = execFileSync("sqlite3", ["-json", DB_PATH, sql], {
      encoding: "utf8",
      timeout: 15000,
      stdio: ["ignore", "pipe", "pipe"],
    });
    if (!out?.trim()) return [];
    return JSON.parse(out) as Row[];
  } catch {
    return [];
  }
}

export interface BillingOrderRow {
  id: string;
  title: string;
  amountJpy: number;
  paidAt: string;
  effectiveAt: string;
  expiresAt: string;
  invoiceStatus: string;
}

export interface QuotaLogRow {
  id: string;
  event: string;
  category: ConsumptionCategory;
  modelName: string;
  occurredAt: string;
  delta: number;
  expiresAt: string;
  promptTokens: number;
  completionTokens: number;
}

function formatTs(ts: number | string | null): string {
  if (ts == null) return "—";
  const n = Number(ts);
  if (!Number.isFinite(n) || n <= 0) return "—";
  const ms = n > 1e12 ? n : n * 1000;
  const d = new Date(ms);
  const pad = (v: number) => String(v).padStart(2, "0");
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function quotaToPt(raw: number): number {
  return Math.round(Number(raw || 0));
}

export function fetchUserOrders(userId: string, limit = 50): BillingOrderRow[] {
  const uid = Number(userId);
  if (!Number.isFinite(uid)) return [];

  for (const table of ["top_ups", "topups", "top_up"]) {
    const rows = query(`
      SELECT id, money, create_time, trade_no, status
      FROM ${table}
      WHERE user_id = ${uid}
      ORDER BY create_time DESC
      LIMIT ${limit}
    `);
    if (rows.length > 0) {
      return rows.map((r) => ({
        id: String(r.trade_no || r.id || ""),
        title: "积分充值 / 套餐",
        amountJpy: Number(r.money || 0),
        paidAt: formatTs(r.create_time),
        effectiveAt: formatTs(r.create_time),
        expiresAt: "—",
        invoiceStatus: String(r.status) === "success" ? "已支付" : String(r.status || "待处理"),
      }));
    }
  }
  return [];
}

export function fetchUserQuotaLogs(userId: string, limit = 80): QuotaLogRow[] {
  const uid = Number(userId);
  if (!Number.isFinite(uid)) return [];

  const rows = query(`
    SELECT id, type, model_name, quota, created_at, prompt_tokens, completion_tokens
    FROM logs
    WHERE user_id = ${uid}
    ORDER BY created_at DESC
    LIMIT ${limit}
  `);

  return rows.map((r) => {
    const type = Number(r.type);
    const delta = quotaToPt(Number(r.quota || 0));
    const modelName = String(r.model_name || "").trim();
    const { category, event } = classifyConsumptionLog({ type, modelName });

    const signed = type === 3 || type === 5 ? Math.abs(delta) : -Math.abs(delta);

    return {
      id: String(r.id),
      event,
      category,
      modelName,
      occurredAt: formatTs(r.created_at),
      delta: signed,
      expiresAt: type === 3 || type === 5 ? "永久有效" : "—",
      promptTokens: Number(r.prompt_tokens || 0),
      completionTokens: Number(r.completion_tokens || 0),
    };
  });
}
