import { expect, test } from '@playwright/test';
import { RouteProbe } from './support/route-probe';

// Autoteste do RouteProbe: roda sem a stack Docker (page.setContent), valida a deteccao antes do tour real.
test.describe('RouteProbe', () => {
  test('pagina limpa: genova-* definidos (inclusive em shadow DOM) e sem erros', async ({ page }) => {
    const probe = new RouteProbe(page);
    await page.setContent(`<genova-ok></genova-ok><div id="host"></div><script>
      customElements.define('genova-ok', class extends HTMLElement {});
      customElements.define('genova-inner', class extends HTMLElement {});
      document.getElementById('host').attachShadow({ mode: 'open' }).innerHTML = '<genova-inner></genova-inner>';
    </script>`);
    expect(await probe.notUpgraded()).toEqual([]);
    expect(probe.problems()).toEqual([]);
  });

  test('detecta genova-* nao definido no documento, no shadow DOM e no iframe', async ({ page }) => {
    const probe = new RouteProbe(page);
    await page.setContent(`<genova-missing></genova-missing><div id="host"></div>
      <iframe srcdoc="<genova-in-frame></genova-in-frame>"></iframe><script>
      document.getElementById('host').attachShadow({ mode: 'open' }).innerHTML = '<genova-in-shadow></genova-in-shadow>';
    </script>`);
    await expect.poll(async () => (await probe.notUpgraded()).sort()).toEqual(['genova-in-frame', 'genova-in-shadow', 'genova-missing']);
  });

  test('coleta console.error, pageerror e reset', async ({ page }) => {
    const probe = new RouteProbe(page);
    await page.setContent('<script>console.error("boom"); setTimeout(() => { throw new Error("late"); }, 0);</script>');
    await expect.poll(() => probe.problems().length).toBeGreaterThanOrEqual(2);
    expect(probe.problems().join('\n')).toMatch(/console\.error: boom[\s\S]*pageerror: late/);
    probe.reset();
    expect(probe.problems()).toEqual([]);
  });

  test('coleta resposta HTTP >= 400', async ({ page }) => {
    const probe = new RouteProbe(page);
    await page.route('**/missing.js', (route) => route.fulfill({ status: 404, body: '' }));
    await page.route('**/page', (route) => route.fulfill({ contentType: 'text/html', body: '<script src="/missing.js"></script>' }));
    await page.goto('http://probe.test/page');
    await expect.poll(() => probe.problems()).toContainEqual(expect.stringMatching(/^http: 404 .*missing\.js$/));
  });
});
