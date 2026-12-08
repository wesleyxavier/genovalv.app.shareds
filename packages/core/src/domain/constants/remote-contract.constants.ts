export const GENOVA_REMOTE_ATTRIBUTES = {
  tenantId: 'tenant-id',
  locale: 'locale',
  theme: 'theme',
  supportMode: 'support-mode',
  basePath: 'base-path',
} as const;

export const GENOVA_REMOTE_EVENTS = {
  navigate: 'genova-navigate',
  title: 'genova-title',
  sessionExpired: 'genova-session-expired',
  ready: 'genova-ready',
} as const;

/** Prefixo e arquivo de entrada dos remotes no domínio erp: `/_remotes/<id>/remote-entry.js`. */
export const GENOVA_REMOTES_PREFIX = '/_remotes';
export const GENOVA_REMOTE_ENTRY_FILE = 'remote-entry.js';

/** Tempo máximo que o shell espera `genova-ready` antes de mostrar erro no slot. */
export const GENOVA_REMOTE_READY_TIMEOUT_MS = 15_000;
