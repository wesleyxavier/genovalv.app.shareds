import { fetchManagementUser } from './fetch-management-user';
import type { ManagementTokenProvider } from './verification-email';

/** `email_verified` of a user: `/userinfo` with the access token when given, else the Management API; `null` when unknown. */
export async function fetchUserEmailVerified(
  baseUrl: string,
  fetchFn: typeof fetch,
  getToken: ManagementTokenProvider,
  userId: string,
  accessToken?: string,
): Promise<boolean | null> {
  if (accessToken) {
    try {
      const res = await fetchFn(`${baseUrl}/userinfo`, { headers: { Authorization: `Bearer ${accessToken}` } });
      if (res.ok) {
        const info = (await res.json()) as { email_verified?: boolean };
        if (typeof info.email_verified === 'boolean') return info.email_verified;
      }
    } catch { /* fallback to management API */ }
  }
  const mgmt = await getToken();
  if (!mgmt.ok || !userId) return null;
  const data = await fetchManagementUser<{ email_verified?: boolean }>(baseUrl, userId, 'email_verified', mgmt.token, fetchFn);
  return typeof data?.email_verified === 'boolean' ? data.email_verified : null;
}
