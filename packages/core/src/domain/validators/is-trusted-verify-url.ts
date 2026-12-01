const TRUSTED_DOMAIN = 'portal.genova.cloud';
const TRUSTED_PATH = '/verify-email';

export function isTrustedVerifyUrl(url: string): boolean {
  if (!url || typeof url !== 'string') {
    return false;
  }

  try {
    const parsed = new URL(url);

    if (parsed.protocol !== 'https:') {
      return false;
    }

    if (parsed.hostname !== TRUSTED_DOMAIN) {
      return false;
    }

    if (parsed.port !== '') {
      return false;
    }

    if (parsed.pathname !== TRUSTED_PATH) {
      return false;
    }

    if (url.includes('@')) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}
