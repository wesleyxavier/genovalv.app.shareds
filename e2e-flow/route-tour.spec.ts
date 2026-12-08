import { ADMIN, ADMIN_URL, ERP_URL, MASTER } from './data';
import { expect, test } from './fixtures';
import { ADMIN_ROUTES, BROKEN_REMOTE, ERP_SHELL_ROUTES, MODULES } from './modules.data';

// Tour de rotas (change all-modules-smoke): login -> visita TODAS as rotas existentes (Admin, shell do ERP e os 10 modulos)
// -> por rota: remote montado, `genova-*` internos atualizados (shadow DOM e iframes), zero erro de console/pagina/rede e
// 1 screenshot. Roda depois do projeto `onboarding` (usa o admin e o master criados la). Modos: headless (padrao) ou
// visual (E2E_VISUAL=1: headed + slowMo 300). Spec sem seletor, fetch ou SQL: tudo em pages/fixtures.
const ERP_STATE = 'e2e-flow/.auth/erp.json';
const ADMIN_STATE = 'e2e-flow/.auth/admin.json';

test.describe.configure({ mode: 'serial' });

test.describe('login', () => {
  test('master entra no ERP', async ({ erpLogin, erpHome, context }) => {
    await erpLogin.goto();
    await erpLogin.login(MASTER.email, MASTER.password);
    await erpHome.expectSessionActive();
    await context.storageState({ path: ERP_STATE });
  });

  test('admin entra no Admin', async ({ adminLogin, context }) => {
    await adminLogin.goto();
    await adminLogin.login(ADMIN.email, ADMIN.password);
    await context.storageState({ path: ADMIN_STATE });
  });
});

test.describe('ERP: shell e modulos', () => {
  test.use({ storageState: ERP_STATE });

  for (const route of ERP_SHELL_ROUTES) {
    test(`shell ${route}`, async ({ page, routeProbe, moduleHost }, testInfo) => {
      await page.goto(`${ERP_URL}${route}`);
      await expect(moduleHost.header).toBeVisible();
      await expect.poll(() => routeProbe.notUpgraded(), { message: `genova-* nao atualizados em ${route}` }).toEqual([]);
      await routeProbe.screenshot(`erp${route}`, testInfo);
      expect(routeProbe.problems(), `erros em ${route}`).toEqual([]);
    });
  }

  for (const mod of MODULES) {
    for (const route of mod.routes) {
      const run = mod.pending ? test.fixme : test;
      run(`${mod.id} ${route}${mod.pending ? ` (${mod.pending})` : ''}`, async ({ page, routeProbe, moduleHost }, testInfo) => {
        await page.goto(`${ERP_URL}${route}`);
        if (mod.kind === 'iframe') await moduleHost.expectIframeLoaded(mod.id);
        else await moduleHost.expectMounted(mod.id);
        await expect.poll(() => routeProbe.notUpgraded(), { message: `genova-* nao atualizados em ${route}` }).toEqual([]);
        await routeProbe.screenshot(`${mod.id}${route}`, testInfo);
        expect(routeProbe.problems(), `erros em ${route}`).toEqual([]);
      });
    }
  }

  test(`remote quebrado (${BROKEN_REMOTE.id}) fica isolado no slot`, async ({ page, moduleHost }) => {
    await page.route(`**/_remotes/${BROKEN_REMOTE.id}/**`, (route) => route.abort());
    await page.goto(`${ERP_URL}${BROKEN_REMOTE.route}`);
    await moduleHost.expectIsolatedError();
    await page.unroute(`**/_remotes/${BROKEN_REMOTE.id}/**`);
    await page.goto(`${ERP_URL}${BROKEN_REMOTE.stillOpens}`);
    await moduleHost.expectMounted(BROKEN_REMOTE.stillOpens.slice(1));
  });

  test.fixme('modulo desativado no plano some do menu e a rota direta responde 404', async () => {
    // aguardando: fonte do plano/modulos contratados no ERP (hoje so ERP_ENABLED_REMOTES); sem API tenant-menu
  });

  test('logout encerra a sessao', async ({ erpHome }) => {
    await erpHome.goto();
    await erpHome.logout();
  });
});

test.describe('Admin', () => {
  test.use({ storageState: ADMIN_STATE });

  for (const route of ADMIN_ROUTES) {
    test(`admin ${route}`, async ({ page, routeProbe }, testInfo) => {
      await page.goto(`${ADMIN_URL}${route}`);
      await expect(page).not.toHaveURL(/\/login/);
      await expect.poll(() => routeProbe.notUpgraded(), { message: `genova-* nao atualizados em ${route}` }).toEqual([]);
      await routeProbe.screenshot(`admin${route}`, testInfo);
      expect(routeProbe.problems(), `erros em ${route}`).toEqual([]);
    });
  }
});
