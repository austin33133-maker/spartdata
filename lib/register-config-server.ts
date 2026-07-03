import { SITE } from "./data";

function newApiServerBase(): string {
  return (
    process.env.NEWAPI_INTERNAL_URL?.replace(/\/$/, "") ||
    (process.env.NODE_ENV === "production"
      ? "http://127.0.0.1:3000"
      : SITE.dashboardBase.replace(/\/$/, ""))
  );
}

export async function fetchEmailVerificationEnabled(): Promise<boolean> {
  try {
    const res = await fetch(`${newApiServerBase()}/api/status`, { cache: "no-store" });
    if (!res.ok) return false;
    const body = (await res.json()) as { data?: { email_verification?: boolean } };
    return body.data?.email_verification === true;
  } catch {
    return false;
  }
}
