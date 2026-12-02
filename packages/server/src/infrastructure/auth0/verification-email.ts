export type ManagementTokenProvider = () => Promise<{ ok: true; token: string } | { ok: false; status: number; errorBody: string }>;

/**
 * Asks Auth0 to send the verification e-mail in the name of one application (`client_id`).
 * Without a client_id Auth0 would use the global application, so the call is refused here.
 */
export async function requestVerificationEmailJob(
  baseUrl: string,
  fetchFn: typeof fetch,
  getToken: ManagementTokenProvider,
  userId: string,
  clientId: string,
): Promise<{ ok: true } | { ok: false; status: number }> {
  if (!userId || !clientId) return { ok: false, status: 400 };
  const mgmt = await getToken();
  if (!mgmt.ok) return { ok: false, status: 500 };
  try {
    const res = await fetchFn(`${baseUrl}/api/v2/jobs/verification-email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${mgmt.token}` },
      body: JSON.stringify({ user_id: userId, client_id: clientId }),
    });
    return res.ok ? { ok: true } : { ok: false, status: res.status };
  } catch {
    return { ok: false, status: 500 };
  }
}

/** Merges `user_metadata` of a user through the Management API; `false` when it could not be written. */
export async function patchUserMetadata(
  baseUrl: string,
  fetchFn: typeof fetch,
  getToken: ManagementTokenProvider,
  userId: string,
  metadata: Record<string, unknown>,
): Promise<boolean> {
  const mgmt = await getToken();
  if (!mgmt.ok || !userId) return false;
  try {
    const res = await fetchFn(`${baseUrl}/api/v2/users/${encodeURIComponent(userId)}`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${mgmt.token}` },
      body: JSON.stringify({ user_metadata: metadata }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
