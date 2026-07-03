/** Spart Studio ↔ New API OAuth (JP market: LINE · Google · Apple · Yahoo). */

export type OAuthProviderId = "line" | "google" | "apple" | "yahoo" | "github" | "oidc" | string;

export interface StudioOAuthProvider {
  id: OAuthProviderId;
  labelKey: "line" | "google" | "apple" | "yahoo" | "github";
  /** Custom OAuth slug passed to New API /oauth/:slug callback */
  slug: string;
  kind: "custom" | "github" | "oidc";
  clientId: string;
  authorizationEndpoint?: string;
  scope?: string;
}

/** Japan-first display order; only enabled providers are shown. */
export const JP_OAUTH_ORDER: OAuthProviderId[] = ["line", "google", "apple", "yahoo", "github"];

export interface NewApiStatusPayload {
  github_oauth?: boolean;
  github_client_id?: string;
  oidc_enabled?: boolean;
  oidc_client_id?: string;
  oidc_authorization_endpoint?: string;
  oidc_well_known?: string;
  oidc_scopes?: string;
  custom_oauth_providers?: Array<{
    slug?: string;
    name?: string;
    enabled?: boolean;
    client_id?: string;
    authorization_endpoint?: string;
    scopes?: string;
  }>;
}

function labelKeyForSlug(slug: string): StudioOAuthProvider["labelKey"] {
  if (slug === "line") return "line";
  if (slug === "google") return "google";
  if (slug === "apple") return "apple";
  if (slug === "yahoo") return "yahoo";
  return "github";
}

export function parseOAuthProviders(status: NewApiStatusPayload): StudioOAuthProvider[] {
  const out: StudioOAuthProvider[] = [];
  const custom = status.custom_oauth_providers ?? [];

  for (const slug of JP_OAUTH_ORDER) {
    const row = custom.find((p) => p.enabled && p.slug === slug && p.client_id);
    if (!row?.slug || !row.client_id) continue;
    out.push({
      id: slug,
      slug: row.slug,
      labelKey: labelKeyForSlug(slug),
      kind: "custom",
      clientId: row.client_id,
      authorizationEndpoint: row.authorization_endpoint,
      scope: row.scopes || "openid profile email",
    });
  }

  if (status.github_oauth && status.github_client_id) {
    out.push({
      id: "github",
      slug: "github",
      labelKey: "github",
      kind: "github",
      clientId: status.github_client_id,
    });
  }

  if (status.oidc_enabled && status.oidc_client_id && status.oidc_authorization_endpoint) {
    out.push({
      id: "oidc",
      slug: "oidc",
      labelKey: "google",
      kind: "oidc",
      clientId: status.oidc_client_id,
      authorizationEndpoint: status.oidc_authorization_endpoint,
      scope: status.oidc_scopes || "openid profile email",
    });
  }

  return out;
}

export async function fetchOAuthState(): Promise<string> {
  const res = await fetch("/api/studio/auth/oauth/state", { credentials: "include", cache: "no-store" });
  const body = (await res.json().catch(() => ({}))) as { success?: boolean; data?: string; message?: string };
  if (!res.ok || !body.data) {
    throw new Error(body.message || "无法发起第三方登录");
  }
  return body.data;
}

export function oauthCallbackPath(slug: string): string {
  if (typeof window === "undefined") return `/oauth/${slug}`;
  return `${window.location.origin}/oauth/${slug}`;
}

export async function startOAuthProvider(provider: StudioOAuthProvider): Promise<void> {
  const state = await fetchOAuthState();
  const redirectUri = oauthCallbackPath(provider.slug);

  if (provider.kind === "github") {
    const url = new URL("https://github.com/login/oauth/authorize");
    url.searchParams.set("client_id", provider.clientId);
    url.searchParams.set("state", state);
    url.searchParams.set("scope", "user:email");
    window.location.href = url.toString();
    return;
  }

  if (!provider.authorizationEndpoint) {
    throw new Error("OAuth 配置不完整");
  }

  const url = new URL(provider.authorizationEndpoint);
  url.searchParams.set("client_id", provider.clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", provider.scope || "openid profile email");
  url.searchParams.set("state", state);
  window.location.href = url.toString();
}

export async function completeOAuthCallback(
  provider: string,
  search: string
): Promise<{ success: boolean; message?: string; userId?: number }> {
  const res = await fetch(`/api/studio/auth/oauth/callback/${encodeURIComponent(provider)}${search}`, {
    credentials: "include",
    cache: "no-store",
  });
  const body = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    message?: string;
    data?: { id?: number };
  };
  return {
    success: res.ok && body.success !== false,
    message: body.message,
    userId: body.data?.id,
  };
}
