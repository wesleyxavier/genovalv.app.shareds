import { describe, expect, it } from 'vitest';
import {
  GENOVA_REMOTE_ATTRIBUTES,
  GENOVA_REMOTE_ENTRY_FILE,
  GENOVA_REMOTE_EVENTS,
  GENOVA_REMOTE_READY_TIMEOUT_MS,
  GENOVA_REMOTES_PREFIX,
} from '../src/exports/application-and-ui';
import type {
  GenovaRemoteContext,
  GenovaRemoteEventDetailMap,
  GenovaRemoteKind,
  GenovaRemoteMessage,
} from '../src/exports/application-and-ui';

describe('remote contract constants', () => {
  it('exposes the 5 input attributes', () => {
    expect(GENOVA_REMOTE_ATTRIBUTES).toEqual({
      tenantId: 'tenant-id',
      locale: 'locale',
      theme: 'theme',
      supportMode: 'support-mode',
      basePath: 'base-path',
    });
  });

  it('exposes the 4 output events', () => {
    expect(GENOVA_REMOTE_EVENTS).toEqual({
      navigate: 'genova-navigate',
      title: 'genova-title',
      sessionExpired: 'genova-session-expired',
      ready: 'genova-ready',
    });
  });

  it('exposes the entry convention and ready timeout', () => {
    expect(GENOVA_REMOTES_PREFIX).toBe('/_remotes');
    expect(GENOVA_REMOTE_ENTRY_FILE).toBe('remote-entry.js');
    expect(GENOVA_REMOTE_READY_TIMEOUT_MS).toBe(15_000);
  });
});

describe('remote contract types', () => {
  it('accepts a valid context and rejects unsupported locale', () => {
    const ok: GenovaRemoteContext = { tenantId: 't', locale: 'pt-BR', theme: 'light', supportMode: false, basePath: '/finance' };
    // @ts-expect-error locale fora de SupportedLocale
    const bad: GenovaRemoteContext = { ...ok, locale: 'fr-FR' };
    expect([ok.locale, bad.locale]).toEqual(['pt-BR', 'fr-FR']);
  });

  it('rejects internal as remote kind and unknown events', () => {
    const kinds: GenovaRemoteKind[] = ['web-component', 'iframe'];
    // @ts-expect-error internal não é remote
    const internal: GenovaRemoteKind = 'internal';
    // @ts-expect-error evento fora do contrato
    type Unknown = GenovaRemoteEventDetailMap['genova-sandbox'];
    const msg: GenovaRemoteMessage = { type: 'genova-title', detail: { title: 'x' } };
    expect([kinds.length, internal, msg.type]).toEqual([2, 'internal', 'genova-title']);
  });
});
