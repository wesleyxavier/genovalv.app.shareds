## Why

O onboarding E2E (spec 019) termina com o master logado no ERP, mas nada verifica os módulos. Com 10 remotes atrás do edge, é preciso um fluxo de fumaça que prove servimento, contexto, navegação, filtro por plano, isolamento de falha e logout.

## What Changes

**Ampliação (2026-12-07): tour de rotas.** O E2E passa a visitar **todas as rotas existentes** (Admin, shell do ERP e os 10 módulos, incl. web components) logado, em 2 modos: **headless** e **visual** (headed + `slowMo` 300 ms, `E2E_VISUAL=1`). Por rota: remote montado (`genova-ready`/custom element definido; iframe same-origin), `genova-*` internos atualizados (shadow DOM e iframes), zero erro de console/`pageerror`/HTTP 4xx-5xx/request falha e 1 screenshot. Implementado em `e2e-flow/route-tour.spec.ts` + `support/route-probe.ts` + `pages/erp/module-host.page.ts`; projetos Playwright `selftest`, `onboarding` e `tour` (depende de `onboarding`). Paths em inglês (decisão 2026-12-07); `dashboards`/`reports` (iframe) ficam `test.fixme` até o shell ter host de iframe; módulos que não servem `remote-entry.js` **falham de verdade** (achado, não `fixme`). Os 5 passos originais seguem como base (login e logout no tour; isolamento de falha por `page.route`; módulo desativado = `fixme`, sem API de plano no ERP).

- **Novo spec `e2e-flow/all-modules.spec.ts`** com os 5 passos do brief, escrito só com pages e fixtures (sem seletor, `fetch` ou SQL na spec), em `test.step`.
- **Novas pages (POM)** em `e2e-flow/pages/erp/`: `module-host.page.ts` (menu do shell, slot, `ctx-*`, título) e, se necessário, `module-error-slot.page.ts`.
- **Dados** em `e2e-flow/modules.data.ts`: os 10 módulos, códigos (`REGISTRATIONS`…), tipo (WC/iframe), rotas e títulos esperados.
- **Fixtures** estendem `e2e-flow/fixtures.ts` (reuso de `erpLogin`, `erpHome`, `masterSeed`, `apiClient`, `db`) com `moduleHost`, `planModules` (desativa/restaura módulo no plano) e `brokenRemote` (quebra/restaura um remote).
- Script `test:flow` passa a subir a stack com os remotes (`docker-compose.e2e.yml`); `playwright.flow.config.ts` inalterado salvo timeout.
- README e bump **minor** de `@genovalv/*`.

## Capabilities

### New Capabilities
- `all-modules-smoke`: E2E de fumaça de todos os módulos (login master, rotas+contexto+título, módulo desativado, remote quebrado, logout).

### Modified Capabilities
<!-- Nenhuma. -->

## Impact

- **Código (Shareds):** `e2e-flow/` (spec, pages, fixtures, dados), `package.json` (script), README.
- **Dependências:** `remotes-edge-routing` (stack), `platform-remote-contract` (atributos/eventos), ERP shell/BFF e API Go `GET /api/v1/tenant-menu` (módulo/plano), esqueletos dos 10 módulos. Enquanto ausentes, passos dependentes ficam `test.fixme`.
- **Skill:** segue `.agents/skills/playwright-best-practices` (POM, fixtures, locators por role/testid, sem sleeps).
