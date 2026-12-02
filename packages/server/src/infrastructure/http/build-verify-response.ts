export const VERIFY_SECURITY_HEADERS: Record<string, string> = {
  'Cache-Control': 'no-store',
  'Referrer-Policy': 'no-referrer',
};

export function buildVerifyResponse(
  ok: boolean,
  code: string,
  redirectUrl?: string,
): { body: Record<string, unknown>; headers: Record<string, string> } {
  const body: Record<string, unknown> = { ok, code };
  if (ok && redirectUrl) {
    body.redirectUrl = redirectUrl;
  }

  return { body, headers: VERIFY_SECURITY_HEADERS };
}
