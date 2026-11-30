/** Reads selected fields of a user through the Management API; `null` when the response is not ok. */
export async function fetchManagementUser<T>(
  baseUrl: string,
  userId: string,
  fields: string,
  mgmtToken: string,
  fetchFn: typeof fetch,
): Promise<T | null> {
  const res = await fetchFn(`${baseUrl}/api/v2/users/${encodeURIComponent(userId)}?fields=${fields}`, { headers: { Authorization: `Bearer ${mgmtToken}` } });
  if (!res.ok) return null;
  return (await res.json()) as T;
}
