import { defineConfig, devices } from '@playwright/test';

// Fluxo E2E de onboarding (spec 019). Stack sobe via docker-compose.e2e.yml (ver README / script test:flow).
const port = process.env.EDGE_HTTPS_PORT ?? '3110';
// Modo visual (E2E_VISUAL=1): navegador visivel + slowMo de 300 ms para acompanhar o tour. Padrao: headless.
const visual = process.env.E2E_VISUAL === '1';

export default defineConfig({
  testDir: './e2e-flow',
  testMatch: /.*\.spec\.ts/,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report/flow' }]],
  timeout: 180_000,
  expect: { timeout: 15_000 },
  use: {
    ...devices['Desktop Chrome'],
    headless: !visual,
    launchOptions: { slowMo: visual ? 300 : 0 },
    ignoreHTTPSErrors: true,
    baseURL: `https://admin.genova.localhost:${port}`,
    actionTimeout: 20_000,
    navigationTimeout: 60_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'selftest', testMatch: /probe-selftest\.spec\.ts/ },
    { name: 'onboarding', testMatch: /(onboarding|admin-enters-erp)\.spec\.ts/ },
    // O tour usa o admin e o master criados pelo onboarding.
    { name: 'tour', testMatch: /route-tour\.spec\.ts/, dependencies: ['onboarding'] },
  ],
});
