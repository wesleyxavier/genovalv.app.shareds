import { describe, expect, it } from 'vitest';
import {
  genovaRemoteEntryUrl,
  genovaRemoteTagName,
  isAllowedRemoteOrigin,
  isGenovaRemoteMessage,
  isSafeRemotePath,
} from '../src/exports/application-and-ui';

describe('isAllowedRemoteOrigin', () => {
  const allowed = ['https://erp.example.test', 'http://localhost:3110'];

  it('accepts exact origins', () => {
    expect(isAllowedRemoteOrigin('https://erp.example.test', allowed)).toBe(true);
  });

  it('rejects other origins, subdomains and empty list', () => {
    expect(isAllowedRemoteOrigin('https://evil.test', allowed)).toBe(false);
    expect(isAllowedRemoteOrigin('https://x.erp.example.test', allowed)).toBe(false);
    expect(isAllowedRemoteOrigin('https://erp.example.test', [])).toBe(false);
  });
});

describe('isGenovaRemoteMessage', () => {
  it.each([
    { type: 'genova-navigate', detail: { path: '/finance/payables' } },
    { type: 'genova-navigate', detail: { path: '/finance', replace: true } },
    { type: 'genova-title', detail: { title: 'Dashboard' } },
    { type: 'genova-session-expired', detail: {} },
    { type: 'genova-ready', detail: {} },
  ])('accepts %j', (msg) => {
    expect(isGenovaRemoteMessage(msg)).toBe(true);
  });

  it.each([
    ['null', null],
    ['string', 'genova-ready'],
    ['array', []],
    ['unknown type', { type: 'genova-token', detail: { jwt: 'x' } }],
    ['type not string', { type: 1, detail: {} }],
    ['extra credential key', { type: 'genova-ready', detail: {}, token: 'x' }],
    ['missing detail', { type: 'genova-ready' }],
    ['detail not object', { type: 'genova-ready', detail: 'x' }],
    ['detail with extra key', { type: 'genova-ready', detail: { token: 'x' } }],
    ['navigate without path', { type: 'genova-navigate', detail: {} }],
    ['navigate absolute url', { type: 'genova-navigate', detail: { path: 'https://evil.test' } }],
    ['navigate protocol-relative', { type: 'genova-navigate', detail: { path: '//evil.test' } }],
    ['navigate backslash', { type: 'genova-navigate', detail: { path: '/\\evil' } }],
    ['navigate replace not boolean', { type: 'genova-navigate', detail: { path: '/a', replace: 'yes' } }],
    ['navigate extra key', { type: 'genova-navigate', detail: { path: '/a', token: 'x' } }],
    ['title not string', { type: 'genova-title', detail: { title: 1 } }],
    ['title extra key', { type: 'genova-title', detail: { title: 'x', jwt: 'y' } }],
  ])('rejects %s', (_name, msg) => {
    expect(isGenovaRemoteMessage(msg)).toBe(false);
  });
});

describe('isSafeRemotePath', () => {
  it('accepts only same-shell absolute paths', () => {
    expect(isSafeRemotePath('/a/b?x=1')).toBe(true);
    expect(isSafeRemotePath('a')).toBe(false);
    expect(isSafeRemotePath(1)).toBe(false);
  });
});

describe('remote naming helpers', () => {
  it('derives tag name and entry url from the remote id', () => {
    expect(genovaRemoteTagName('purchasinginventory')).toBe('genova-purchasinginventory-app');
    expect(genovaRemoteEntryUrl('finance')).toBe('/_remotes/finance/remote-entry.js');
  });
});
