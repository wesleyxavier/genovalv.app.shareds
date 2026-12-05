## Why

O onboarding E2E (spec 019) termina com o master logado no ERP, mas nada verifica os módulos. Com 10 remotes atrás do edge, é preciso um fluxo de fumaça que prove servimento, contexto, navegação, filtro por plano, isolamento de falha e logout.

## What Changes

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
