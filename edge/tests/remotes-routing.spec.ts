import { expect, test } from '@playwright/test';
import { echoCount, edge, resetEcho, waitForBudget } from './helpers';

// Change remotes-edge-routing. Upstream dos remotes = edge-origin-echo (edge/test.env); `hr` aponta para host
// inexistente (502). O edge remove o prefixo /_remotes/<id>/: o upstream ve o caminho a partir da raiz.
const REMOTE_IDS = [
  'registrations', 'finance', 'factoryfloor', 'sales', 'purchasinginventory',
  'fiscal', 'transport', 'hr', 'dashboards', 'reports',
] as const;
const DOWN_ID = 'hr';
const UP_IDS = REMOTE_IDS.filter((id) => id !== DOWN_ID);

test.describe.configure({ mode: 'serial' });

test.describe('L1 remotes por path no host erp', () => {
  test.beforeEach(async ({ request }) => {
    await waitForBudget(request);
    await resetEcho(request);
  });

  for (const id of UP_IDS) {
    test(`/_remotes/${id}/remote-entry.js chega ao upstream sem o prefixo e sem cache`, async ({ request }) => {
      const res = await edge(request).get('erp', `/_remotes/${id}/remote-entry.js`);
      expect(res.status()).toBe(200);
      expect((await res.json()).url).toBe('/remote-entry.js');
      expect(res.headers()['cache-control']).toBe('no-cache');
    });
  }

  test('id desconhecido responde 404 sem tocar nenhum upstream', async ({ request }) => {
    for (const path of ['/_remotes/inexistente/remote-entry.js', '/_remotes/', '/_remotes/financeX/remote-entry.js']) {
      const res = await edge(request).get('erp', path);
      expect(res.status(), path).toBe(404);
    }
    expect(await echoCount(request)).toBe(0);
  });

  test('remote parado responde 502 sem afetar os demais', async ({ request }) => {
    const down = await edge(request).get('erp', `/_remotes/${DOWN_ID}/remote-entry.js`);
    expect(down.status()).toBe(502);
    expect(await down.text()).not.toMatch(/\.invalid|upstream|\d+\.\d+\.\d+\.\d+/i);
    const up = await edge(request).get('erp', '/_remotes/finance/remote-entry.js');
    expect(up.status()).toBe(200);
  });

  test('assets do bundle usam o cache de estaticos; o entry nunca e cacheado', async ({ request }) => {
    const path = `/_remotes/sales/static/bundle-${Date.now()}.js`;
    const first = await edge(request).get('erp', path);
    expect(first.headers()['x-cache-status']).toBe('MISS');
    const second = await edge(request).get('erp', path);
    expect(second.headers()['x-cache-status']).toBe('HIT');
    expect(await echoCount(request)).toBe(1);

    const entry = await edge(request).get('erp', '/_remotes/sales/remote-entry.js');
    expect(entry.headers()['x-cache-status']).toBeUndefined();
  });

  for (const id of ['dashboards', 'reports']) {
    test(`/_remotes/${id}/ (iframe) permite embed same-origin`, async ({ request }) => {
      const res = await edge(request).get('erp', `/_remotes/${id}/`);
      expect(res.status()).toBe(200);
      expect((await res.json()).url).toBe('/');
      expect(res.headers()['x-frame-options']).toBeUndefined();
      expect(res.headers()['content-security-policy']).toBe("frame-ancestors 'self'");
    });
  }

  test('/api/fiscal/health vai para /health da API Fiscal e demais /api/fiscal/* mantem o prefixo', async ({ request }) => {
    const health = await edge(request).get('erp', '/api/fiscal/health');
    expect(health.status()).toBe(200);
    expect((await health.json()).url).toBe('/health');
    const nfe = await edge(request).get('erp', '/api/fiscal/nfe/123');
    expect((await nfe.json()).url).toBe('/api/fiscal/nfe/123');
  });
});
