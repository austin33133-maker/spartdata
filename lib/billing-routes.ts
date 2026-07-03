import { NEWAPI_CONSOLE } from "./newapi-routes";

/** New API — single source for balance, top-up, usage logs, API tokens. */
export function billingTopupUrl(): string {
  return NEWAPI_CONSOLE.topup;
}

export function billingDashboardUrl(): string {
  return NEWAPI_CONSOLE.channel;
}

export function billingTokenUrl(): string {
  return NEWAPI_CONSOLE.token;
}

export function billingUsageUrl(): string {
  return NEWAPI_CONSOLE.log;
}
