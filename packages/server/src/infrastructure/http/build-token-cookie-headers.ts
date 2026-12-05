const MAX_COOKIE_SIZE = 3584;
const MAX_CHUNKS = 3;
const COOKIE_NAME = 'genova_tokens';

export type TokenCookieHeaders = {
  'set-cookie': string[];
};

export function buildTokenCookieHeaders(
  jweToken: string,
  options?: { name?: string; secure?: boolean; path?: string },
): TokenCookieHeaders {
  const name = options?.name ?? COOKIE_NAME;
  const secure = options?.secure ?? true;
  const path = options?.path ?? '/';
  const chunks: string[] = [];

  if (jweToken.length <= MAX_COOKIE_SIZE) {
    chunks.push(buildSingleCookie(name, jweToken, secure, path));
  } else {
    const chunkCount = Math.ceil(jweToken.length / MAX_COOKIE_SIZE);
    if (chunkCount > MAX_CHUNKS) {
      throw new Error(`Token exceeds maximum of ${MAX_CHUNKS} cookie chunks`);
    }
    for (let i = 0; i < chunkCount; i++) {
      const chunk = jweToken.slice(i * MAX_COOKIE_SIZE, (i + 1) * MAX_COOKIE_SIZE);
      chunks.push(buildSingleCookie(`${name}.${i}`, chunk, secure, path));
    }
  }

  return { 'set-cookie': chunks };
}

export function reassembleTokenCookie(
  cookies: Record<string, string | undefined>,
  name = COOKIE_NAME,
): string | null {
  const single = cookies[name];
  if (single) {
    return single;
  }
  const parts: string[] = [];
  for (let i = 0; i < MAX_CHUNKS; i++) {
    const chunk = cookies[`${name}.${i}`];
    if (!chunk) {
      break;
    }
    parts.push(chunk);
  }
  return parts.length > 0 ? parts.join('') : null;
}

function buildSingleCookie(
  name: string,
  value: string,
  secure: boolean,
  path: string,
): string {
  const parts = [
    `${name}=${value}`,
    `Path=${path}`,
    `HttpOnly`,
    `SameSite=Lax`,
    ...(secure ? ['Secure'] : []),
  ];
  return parts.join('; ');
}
