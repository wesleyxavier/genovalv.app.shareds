import type { Auth0JwtClaims, Auth0UserMetadataSnapshot, CreateManagementUserPayload, IAuth0Gateway } from '@genovalv/core';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { AUTH0_PASSWORD_REALM_GRANT } from '../../domain/constants/auth-cookie.constants';
import type { Auth0GatewayConfig } from '../config/auth0-gateway-config';
import { buildManagementUserBody } from './build-management-user-body';
import { exchangeAuth0Token } from './exchange-auth0-token';
import { fetchManagementUser } from './fetch-management-user';
import { ManagementTokenCache } from './management-token-cache';
import { postAuth0Json } from './post-auth0-json';
import { requestManagementToken } from './request-management-token';
import { resolveAuth0BaseUrl } from './resolve-auth0-base-url';

export class Auth0Gateway implements IAuth0Gateway {
  private readonly baseUrl: string;
  private readonly mgmtToken = new ManagementTokenCache(() => requestManagementToken(this.baseUrl, this.env, this.fetchFn));

  constructor(private readonly env: Auth0GatewayConfig, private readonly fetchFn: typeof fetch = fetch) {
    this.baseUrl = resolveAuth0BaseUrl(env.auth0Domain);
  }

  async verifyJwt(token: string, expectedAudience = this.env.auth0ClientId): Promise<Auth0JwtClaims> {
    const issuer = `${this.baseUrl}/`;
    const { payload } = await jwtVerify(token, createRemoteJWKSet(new URL('.well-known/jwks.json', issuer)), {
      issuer, ...(expectedAudience ? { audience: expectedAudience } : {}),
    });
    return payload as Auth0JwtClaims;
  }

  private oauthCreds() {
    return { client_id: this.env.auth0ClientId, client_secret: this.env.auth0ClientSecret };
  }

  loginWithPassword(email: string, password: string) {
    return exchangeAuth0Token(this.baseUrl, {
      grant_type: AUTH0_PASSWORD_REALM_GRANT, realm: 'Username-Password-Authentication', username: email, password,
      ...this.oauthCreds(), scope: 'openid profile email offline_access', ...(this.env.auth0Audience ? { audience: this.env.auth0Audience } : {}),
    }, this.fetchFn);
  }

  exchangeAuthorizationCode(code: string) {
    return exchangeAuth0Token(this.baseUrl, {
      grant_type: 'authorization_code', ...this.oauthCreds(), code, redirect_uri: this.env.auth0CallbackUrl,
    }, this.fetchFn);
  }

  buildAuthorizeUrl(): string {
    const params = new URLSearchParams({
      response_type: 'code', client_id: this.env.auth0ClientId, redirect_uri: this.env.auth0CallbackUrl, scope: 'openid profile email',
      ...(this.env.auth0Audience ? { audience: this.env.auth0Audience } : {}),
    });
    return `${this.baseUrl}/authorize?${params.toString()}`;
  }

  buildLogoutUrl(): string {
    return `${this.baseUrl}/v2/logout?${new URLSearchParams({ client_id: this.env.auth0ClientId, returnTo: this.env.auth0LogoutReturnUrl }).toString()}`;
  }

  obtainManagementToken() { return this.mgmtToken.get(); }

  async createManagementUser(mgmtToken: string, payload: CreateManagementUserPayload) {
    const created = await postAuth0Json<{ user_id: string }>(`${this.baseUrl}/api/v2/users`, buildManagementUserBody(payload), this.fetchFn, mgmtToken);
    return { userId: created.user_id };
  }

  async createPasswordChangeTicket(mgmtToken: string, userId: string, resultUrl: string): Promise<string> {
    const { ticket } = await postAuth0Json<{ ticket: string }>(`${this.baseUrl}/api/v2/tickets/password-change`, { user_id: userId, result_url: resultUrl, mark_email_as_verified: true }, this.fetchFn, mgmtToken);
    return ticket;
  }

  async signupDatabaseUser(email: string, fullName: string, password: string) {
    const data = await postAuth0Json<{ _id?: string; id?: string; email_verified?: boolean }>(`${this.baseUrl}/dbconnections/signup`, { client_id: this.env.auth0ClientId, connection: 'Username-Password-Authentication', email, password, name: fullName }, this.fetchFn);
    const rawId = data._id || data.id || '';
    if (!rawId) throw new Error('Auth0 /dbconnections/signup returned no user id');
    return { auth0Id: rawId.startsWith('auth0|') ? rawId : `auth0|${rawId}`, emailVerified: Boolean(data.email_verified) };
  }

  async getUserEmailVerified(userId: string, accessToken?: string): Promise<boolean | null> {
    if (accessToken) {
      try {
        const res = await this.fetchFn(`${this.baseUrl}/userinfo`, { headers: { Authorization: `Bearer ${accessToken}` } });
        if (res.ok) {
          const info = (await res.json()) as { email_verified?: boolean };
          if (typeof info.email_verified === 'boolean') return info.email_verified;
        }
      } catch { /* fallback to management API */ }
    }
    const mgmt = await this.obtainManagementToken();
    if (!mgmt.ok || !userId) return null;
    const data = await fetchManagementUser<{ email_verified?: boolean }>(this.baseUrl, userId, 'email_verified', mgmt.token, this.fetchFn);
    return typeof data?.email_verified === 'boolean' ? data.email_verified : null;
  }

  async getUserMetadata(userId: string): Promise<Auth0UserMetadataSnapshot | null> {
    const mgmt = await this.obtainManagementToken();
    if (!mgmt.ok || !userId) return null;
    const data = await fetchManagementUser<{ app_metadata?: Record<string, unknown>; user_metadata?: Record<string, unknown> }>(this.baseUrl, userId, 'app_metadata,user_metadata', mgmt.token, this.fetchFn);
    return data ? { appMetadata: data.app_metadata, userMetadata: data.user_metadata } : null;
  }

  async requestVerificationEmail(userId: string): Promise<{ ok: true } | { ok: false; status: number }> {
    const mgmt = await this.obtainManagementToken();
    if (!mgmt.ok) return { ok: false, status: 500 };
    const res = await postAuth0Json<{ ticket: string }>(
      `${this.baseUrl}/api/v2/jobs/verification-email`,
      { user_ids: [userId], email_type: 'verify_email' },
      this.fetchFn,
      mgmt.token,
    );
    return res ? { ok: true } : { ok: false, status: 500 };
  }

  async updateUserMetadata(userId: string, metadata: Record<string, unknown>): Promise<boolean> {
    const mgmt = await this.obtainManagementToken();
    if (!mgmt.ok || !userId) return false;
    const res = await this.fetchFn(`${this.baseUrl}/api/v2/users/${userId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${mgmt.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_metadata: metadata }),
    });
    return res.ok;
  }
}
