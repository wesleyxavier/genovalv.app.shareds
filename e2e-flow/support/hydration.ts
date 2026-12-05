import { expect, type Locator, type Page } from '@playwright/test';

// Sem `waitForLoadState('networkidle')`: espera por um sinal observavel de que o framework assumiu o DOM do SSR,
// para o `fill` nao ser sobrescrito pela hidratacao (assertions-waiting.md: esperar por condicao, nao por rede).

/** Admin (Angular SSR, build `dev` do E2E): `ng.getComponent(app-root)` so existe depois do bootstrap. */
export async function expectAngularHydrated(page: Page): Promise<void> {
  await expect
    .poll(() =>
      page.evaluate(() => {
        const ng = (window as unknown as { ng?: { getComponent(el: Element): unknown } }).ng;
        const root = document.querySelector('app-root');
        return Boolean(ng && root && ng.getComponent(root));
      }),
    )
    .toBe(true);
}

/** ERP front (Next/React): o elemento ganha as chaves internas `__reactProps$*` quando hidrata. */
export async function expectReactHydrated(host: Locator): Promise<void> {
  await expect(host).toBeVisible();
  await expect
    .poll(() => host.evaluate((el) => Object.keys(el).some((k) => k.startsWith('__reactProps'))))
    .toBe(true);
}
