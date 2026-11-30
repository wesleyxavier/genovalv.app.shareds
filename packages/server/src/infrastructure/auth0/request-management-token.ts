import type { Auth0GatewayConfig } from '../config/auth0-gateway-config';

export type IssuedManagementToken =
  | { ok: true; token: string; expiresInSeconds: unknown }
  | { ok: false; status: number; errorBody: string };

export async function requestManagementToken(
  baseUrl: string,
  env: Auth0GatewayConfig,
  fetchFn: typeof fetch,
): Promise<IssuedManagementToken> {
  const body = {
    grant_type: 'client_credentials', client_id: env.auth0MgmtClientId || env.auth0ClientId,
    client_secret: env.auth0MgmtClientSecret || env.auth0ClientSecret, audience: `${baseUrl}/api/v2/`,
  };
  const res = await fetchFn(`${baseUrl}/oauth/token`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) return { ok: false, status: res.status, errorBody: await res.text().catch(() => '') };
  const { access_token, expires_in } = (await res.json()) as { access_token: string; expires_in?: unknown };
  return { ok: true, token: access_token, expiresInSeconds: expires_in };
}
