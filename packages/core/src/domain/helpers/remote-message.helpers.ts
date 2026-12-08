import { GENOVA_REMOTE_ENTRY_FILE, GENOVA_REMOTE_EVENTS, GENOVA_REMOTES_PREFIX } from '../constants/remote-contract.constants';
import type { GenovaRemoteMessage } from '../dtos/remote-contract.dto';

const EVENT_NAMES: readonly string[] = Object.values(GENOVA_REMOTE_EVENTS);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasOnlyKeys(obj: Record<string, unknown>, allowed: readonly string[]): boolean {
  return Object.keys(obj).every((key) => allowed.includes(key));
}

/** Path de navegação: relativo ao shell, iniciado por `/`; nunca `//` (protocol-relative) nem `\`. */
export function isSafeRemotePath(path: unknown): path is string {
  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') && !path.includes('\\');
}

function isValidDetail(type: string, detail: unknown): boolean {
  if (!isPlainObject(detail)) return false;
  if (type === GENOVA_REMOTE_EVENTS.navigate) {
    return (
      hasOnlyKeys(detail, ['path', 'replace']) &&
      isSafeRemotePath(detail.path) &&
      (detail.replace === undefined || typeof detail.replace === 'boolean')
    );
  }
  if (type === GENOVA_REMOTE_EVENTS.title) {
    return hasOnlyKeys(detail, ['title']) && typeof detail.title === 'string';
  }
  return Object.keys(detail).length === 0;
}

/** Whitelist estrita: só `type` + `detail`; qualquer chave extra (ex.: `token`) invalida. */
export function isGenovaRemoteMessage(data: unknown): data is GenovaRemoteMessage {
  if (!isPlainObject(data) || !hasOnlyKeys(data, ['type', 'detail'])) return false;
  const { type, detail } = data;
  return typeof type === 'string' && EVENT_NAMES.includes(type) && isValidDetail(type, detail);
}

/** Comparação exata (sem curinga nem subdomínio). */
export function isAllowedRemoteOrigin(origin: string, allowedOrigins: readonly string[]): boolean {
  return allowedOrigins.includes(origin);
}

/** Custom element de um remote: `genova-<id>-app`. */
export function genovaRemoteTagName(remoteId: string): string {
  return `genova-${remoteId}-app`;
}

/** URL do bundle de entrada: `/_remotes/<id>/remote-entry.js`. */
export function genovaRemoteEntryUrl(remoteId: string): string {
  return `${GENOVA_REMOTES_PREFIX}/${remoteId}/${GENOVA_REMOTE_ENTRY_FILE}`;
}
