/** Paths Auth0 uses for the e-mail verification ticket (new and classic Universal Login). */
export const AUTH0_VERIFY_EMAIL_PATHS: readonly string[] = ['/u/email-verification', '/lo/verify_email'];

export interface TrustedVerifyUrlOptions {
  /** Auth0 domain of the environment, e.g. `tenant.us.auth0.com` (scheme and trailing slash are ignored). */
  domain: string;
  /** Exact pathnames accepted for the verification ticket. */
  paths: readonly string[];
}

function normalizeDomain(domain: string): string {
  return domain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
}

/** True only for an HTTPS URL on the exact Auth0 domain, no port or credentials, with an expected path. */
export function isTrustedVerifyUrl(url: string, options: TrustedVerifyUrlOptions): boolean {
  const domain = normalizeDomain(options.domain);
  if (!url || typeof url !== 'string' || !domain || options.paths.length === 0) return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === domain &&
      parsed.port === '' &&
      parsed.username === '' &&
      parsed.password === '' &&
      options.paths.includes(parsed.pathname)
    );
  } catch {
    return false;
  }
}
