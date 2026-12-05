## Context

- `e2e-flow/` já tem `fixtures.ts` (`test.extend`), `data.ts`, `onboarding.spec.ts`, `pages/{admin,erp}`, `support/` (db, auth0-simulator, api-client, master-seed...), `scripts/run-flow.mjs`. `playwright.flow.config.ts` (workers 1, `baseURL` admin; ERP via `ERP_URL`).
- Stack: `docker-compose.e2e.yml` + `remotes-edge-routing` (10 remotes em `/_remotes/<id>/`, API Fiscal). Contrato: atributos/eventos de `platform-remote-contract`; menu de `GET /api/v1/tenant-menu`.
- Skill: `.agents/skills/playwright-best-practices`. Ambiente 100% de testes.

## Goals / Non-Goals

**Goals:**
- Spec de 5 passos, dirigida por dados, com POM e fixtures; reuso do onboarding.
- Passos dependentes de peças ausentes ficam `test.fixme` explícitos.

**Non-Goals:**
- Regras de negócio dos módulos; código de shell/remotes/edge; testes visuais/performance.

## Decisions

1. **Spec nova ao lado do onboarding:** `e2e-flow/all-modules.spec.ts`, compartilhando `fixtures.ts` (estendido) e `data.ts`. *Alternativa:* acrescentar passos ao onboarding; descartada (onboarding já é longo e não depende dos remotes).
2. **Dados:** `modules.data.ts` exporta `MODULES: readonly ModuleDef[]` (`id`, `code`, `kind: 'web-component'|'iframe'`, `routes: {path, title}[]`). Títulos esperados vêm daqui (fonte única com o brief).
3. **POM:** `pages/erp/module-host.page.ts` com locators por `getByTestId('ctx-…')` e `getByRole` para menu/links; iframes via `page.frameLocator('iframe[src^="/_remotes/<id>/"]')`. Sem seletor na spec.
4. **Fixtures:** `moduleHost` (POM), `planModules` (usa `apiClient`/`db` para desativar e restaurar módulo do plano; restaura no teardown), `brokenRemote` (estratégia: `page.route('**/_remotes/<id>/**', route => route.abort())`, que evita controlar Docker; alternativa de parar o container fica como Open Question). Reutiliza `erpLogin`, `erpHome`, `masterSeed`.
5. **Passo 2 em loop com `test.step` por módulo**, falhando com mensagem que nomeia módulo e rota (usar `expect.soft` só para contexto secundário; `ctx-tenant-id` é assert duro).
6. **Sem sleeps:** esperas por web-first assertions; `genova-ready` observável pelo POM via `expect(ctx-route).toBeVisible()`.
7. **`test.fixme`** por módulo/passo cuja dependência (shell, BFF, esqueleto do módulo) ainda não exista, com texto "aguardando <change>"; remover ao integrar.
8. **Execução:** `npm run test:flow` (`run-flow.mjs`) sobe `docker-compose.e2e.yml` com remotes; timeout do teste elevado (ex.: 300 s) por causa do loop de 10 módulos.
9. **ERP_URL / baseURL:** reutiliza `ERP_URL` de `data.ts`; sem novas variáveis.

## Risks / Trade-offs

- [Spec serial longa] → um `test` por passo lógico (login/módulos/plano/falha/logout) com `test.describe.serial` e fixtures de estado; falha de um módulo não impede ver os demais (`test.step` + `expect.soft` só em checks não bloqueantes).
- [Abort via `page.route` não prova falha real do container] → aceitável para isolar o shell; cenário com container parado é Open Question.
- [Estado do plano compartilhado] → teardown obrigatório.

## Migration Plan

Aditivo; onboarding inalterado. Rollback: remover os arquivos novos.

## Open Questions

1. Como desativar módulo no plano no E2E (API Admin vs SQL no DB `admin`)? **Recomendação aplicada:** API do Admin via `apiClient`, com fallback SQL na fixture `planModules` (nunca na spec).
2. Quebrar remote por `page.route` ou parando o container? **Recomendação aplicada:** `page.route` (determinístico, sem Docker no teste).
3. Id de relatório de teste para `/reports/viewer/:id`? **Recomendação aplicada:** `sample-report`, definido em `modules.data.ts`.
4. Títulos esperados por rota? **Recomendação aplicada:** `<Módulo> - <Rota>` em pt-BR (ex.: "Financeiro - Contas a pagar"), definidos em `modules.data.ts`; reports em inglês.
5. Skill `playwright-best-practices` está no checkout principal mas não na `develop`: versionar a skill? **Recomendação aplicada:** referenciar a skill; versioná-la é decisão do usuário.
