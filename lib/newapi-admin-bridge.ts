import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dashboardAbsoluteLink } from "./dashboard-routes";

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
    process.env.NEWAPI_MYSQL_HOST ||= "127.0.0.1";
    process.env.NEWAPI_MYSQL_PORT ||= "3307";
    process.env.NEWAPI_MYSQL_USER ||= process.env.MYSQL_USER || "spartapi";
    process.env.NEWAPI_MYSQL_PASSWORD = process.env.MYSQL_PASSWORD;
    process.env.NEWAPI_MYSQL_DATABASE ||= process.env.MYSQL_DATABASE || "spartdata_newapi";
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
    return mysqlQuery(sql);
  }
  return sqliteQuery(sql);
}

function sqliteQuery(sql: string): Row[] {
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

function mysqlQuery(sql: string): Row[] {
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

function queryScalar(sql: string, fallback = 0): number {
  const rows = query(sql);
  if (!rows.length) return fallback;
  const val = Object.values(rows[0])[0];
  return val == null ? fallback : Number(val);
}

function getOptions(): Record<string, string> {
  const rows = query("SELECT key, value FROM options");
  const map: Record<string, string> = {};
  for (const r of rows) map[String(r.key)] = String(r.value ?? "");
  return map;
}

function quotaPerUnit(): number {
  return Number(getOptions().QuotaPerUnit || 500000);
}

function exchangeRate(): number {
  const o = getOptions();
  if (String(o.QuotaDisplayType || "").toUpperCase() === "CUSTOM") {
    return Number(o.CustomCurrencyExchangeRate || 150);
  }
  return Number(o.USDExchangeRate || o.CustomCurrencyExchangeRate || 150);
}

function quotaToPt(raw: number): number {
  return (Number(raw || 0) / quotaPerUnit()) * exchangeRate();
}

function dayStartUnix(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return Math.floor(d.getTime() / 1000);
}

function monthStartUnix(): number {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return Math.floor(d.getTime() / 1000);
}

function nextMonthStartUnix(from = new Date()): number {
  const d = new Date(from.getFullYear(), from.getMonth() + 1, 1);
  d.setHours(0, 0, 0, 0);
  return Math.floor(d.getTime() / 1000);
}

function revenueForRange(start: number, end: number): number {
  for (const table of ["top_ups", "topups", "top_up"]) {
    const val = queryScalar(
      `SELECT COALESCE(SUM(money), 0) AS m FROM ${table} WHERE create_time >= ${start} AND create_time < ${end} AND status = 'success'`,
      NaN
    );
    if (!Number.isNaN(val)) return val;
  }
  return 0;
}

function costForRange(start: number, end: number): number {
  const raw = queryScalar(
    `SELECT COALESCE(SUM(quota), 0) AS q FROM logs WHERE created_at >= ${start} AND created_at < ${end} AND type IN (1, 2)`,
    0
  );
  return Math.round(quotaToPt(raw));
}

export interface AdminMonthlyPoint {
  label: string;
  month_key: string;
  revenue_jpy: number;
  cost_jpy: number;
  gross_profit_jpy: number;
}

export interface AdminProviderCost {
  name: string;
  cost_jpy: number;
}

export interface AdminOverview {
  as_of: string;
  db_ok: boolean;
  period_label: string;
  revenue_mom_pct: number | null;
  kpis: {
    revenue_jpy: number;
    provider_cost_jpy: number;
    gross_profit_jpy: number;
    acquisition_cost_jpy: number;
    roi: number;
    provider_cost_rate: number;
    gross_margin_rate: number;
    api_calls: number;
  };
  monthly: AdminMonthlyPoint[];
  provider_costs: AdminProviderCost[];
  providers: Array<{
    id: number;
    name: string;
    status: string;
    status_label: string;
    balance: number | null;
    balance_label: string;
    used_quota: number;
    calls_today: number;
    cost_today_pt: number;
    customer_revenue_jpy: number;
    provider_cost_jpy: number;
    gross_margin_rate: number;
    action: string;
  }>;
  links: {
    channels: string;
    logs: string;
    users: string;
    topup: string;
  };
}

export function buildAdminOverview(baseUrl: string): AdminOverview {
  loadMysqlEnvFromFile();
  const now = new Date();
  const monthStart = monthStartUnix();
  const monthEnd = nextMonthStartUnix();
  const prevMonthStart = Math.floor(
    new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).getTime() / 1000
  );
  const todayStart = dayStartUnix();

  const db_ok =
    dbBackend() === "mysql"
      ? Boolean(process.env.NEWAPI_MYSQL_PASSWORD)
      : existsSync(DB_PATH);

  const revenueJpy = revenueForRange(monthStart, monthEnd);
  const prevRevenue = revenueForRange(prevMonthStart, monthStart);
  const revenueMomPct =
    prevRevenue > 0
      ? Math.round(((revenueJpy - prevRevenue) / prevRevenue) * 1000) / 10
      : null;

  const quotaUsedMonth = queryScalar(
    `SELECT COALESCE(SUM(quota), 0) AS q FROM logs WHERE created_at >= ${monthStart} AND created_at < ${monthEnd} AND type IN (1, 2)`,
    0
  );
  const apiCalls = queryScalar(
    `SELECT COUNT(*) AS c FROM logs WHERE created_at >= ${monthStart} AND created_at < ${monthEnd}`,
    0
  );

  const costPt = Math.round(quotaToPt(quotaUsedMonth));
  const profit = Math.max(0, revenueJpy - costPt);
  const roiPct = costPt > 0 ? Math.round(((profit / costPt) * 100) * 10) / 10 : 0;

  const monthly: AdminMonthlyPoint[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const start = Math.floor(d.getTime() / 1000);
    const end = Math.floor(new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime() / 1000);
    const rev = revenueForRange(start, end);
    const cost = costForRange(start, end);
    monthly.push({
      label: `${d.getMonth() + 1}月`,
      month_key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      revenue_jpy: rev,
      cost_jpy: cost,
      gross_profit_jpy: Math.max(0, rev - cost),
    });
  }

  const channels = query(`
    SELECT id, name, type, status, balance, used_quota
    FROM channels
    ORDER BY priority DESC
    LIMIT 50
  `);

  const logs = query(`
    SELECT channel, COUNT(*) AS calls, COALESCE(SUM(quota), 0) AS quota
    FROM logs
    WHERE created_at >= ${todayStart} AND channel > 0
    GROUP BY channel
  `);
  const byChannel: Record<number, Row> = {};
  for (const row of logs) byChannel[Number(row.channel)] = row;

  const providers = channels.map((ch) => {
    const id = Number(ch.id);
    const usage = byChannel[id] || { calls: 0, quota: 0 };
    const calls = Number(usage.calls || 0);
    const costTodayPt = Math.round(quotaToPt(Number(usage.quota || 0)));
    const balance =
      ch.balance == null || ch.balance === "" ? null : Number(ch.balance);
    return {
      id,
      name: String(ch.name || `Channel #${id}`),
      status: ch.status === 1 ? "normal" : "degraded",
      status_label: ch.status === 1 ? "正常" : "异常",
      balance,
      balance_label: balance != null ? String(balance) : "未同步",
      used_quota: Number(ch.used_quota || 0),
      calls_today: calls,
      cost_today_pt: costTodayPt,
      customer_revenue_jpy: costTodayPt * 2,
      provider_cost_jpy: costTodayPt,
      gross_margin_rate: 50,
      action: ch.status === 1 ? "继续观察" : "检查渠道",
    };
  });

  const providerCostMap: Record<string, number> = {};
  for (const ch of channels) {
    const id = Number(ch.id);
    const usage = byChannel[id] || { quota: 0 };
    const costTodayPt = Math.round(quotaToPt(Number(usage.quota || 0)));
    if (costTodayPt <= 0) continue;
    const rawName = String(ch.name || "").toLowerCase();
    let bucket = "其他上游";
    if (rawName.includes("openai") || rawName.includes("gpt")) bucket = "OpenAI";
    else if (rawName.includes("claude") || rawName.includes("anthropic")) bucket = "Claude";
    else if (rawName.includes("gemini") || rawName.includes("google")) bucket = "Google";
    providerCostMap[bucket] = (providerCostMap[bucket] || 0) + costTodayPt;
  }
  const provider_costs = Object.entries(providerCostMap)
    .map(([name, cost_jpy]) => ({ name, cost_jpy }))
    .sort((a, b) => b.cost_jpy - a.cost_jpy);

  const monthLabel = `${now.getMonth() + 1}月`;

  return {
    as_of: new Date().toISOString(),
    db_ok,
    period_label: `${now.getFullYear()}年${monthLabel}`,
    revenue_mom_pct: revenueMomPct,
    kpis: {
      revenue_jpy: revenueJpy,
      provider_cost_jpy: costPt,
      gross_profit_jpy: profit,
      acquisition_cost_jpy: 0,
      roi: roiPct,
      provider_cost_rate:
        revenueJpy > 0 ? Math.round((costPt / revenueJpy) * 1000) / 10 : 0,
      gross_margin_rate:
        revenueJpy > 0 ? Math.round((profit / revenueJpy) * 1000) / 10 : 0,
      api_calls: apiCalls,
    },
    monthly,
    provider_costs,
    providers,
    links: {
      channels: dashboardAbsoluteLink("/console/channel"),
      logs: dashboardAbsoluteLink("/log"),
      users: dashboardAbsoluteLink("/console/user"),
      topup: dashboardAbsoluteLink("/topup"),
    },
  };
}

/** Comma-separated model ids on enabled New API channels — Studio catalog source of truth. */
export function fetchEnabledChannelModelIds(): string[] {
  const rows = query(
    "SELECT models FROM channels WHERE status = 1 AND models IS NOT NULL AND TRIM(models) != ''"
  );
  const ids = new Set<string>();
  for (const row of rows) {
    const raw = String(row.models ?? "");
    for (const part of raw.split(/[,，\n\r|]/)) {
      const id = part.trim();
      if (id) ids.add(id);
    }
  }
  return Array.from(ids);
}
