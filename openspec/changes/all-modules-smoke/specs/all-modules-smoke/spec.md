## ADDED Requirements

### Requirement: Dados dos módulos
O E2E SHALL manter em `e2e-flow/modules.data.ts` a lista tipada dos 10 módulos (`id`, `code`, `kind`, rotas com título esperado). Cada módulo MUST ter no mínimo 1 rota (módulos sem subitens definidos expõem só a raiz).

#### Scenario: Dados completos
- **WHEN** a suíte carrega `modules.data.ts`
- **THEN** existem 10 módulos, cada um com pelo menos 1 rota

#### Scenario: Ids, códigos e rotas
- **WHEN** a lista é inspecionada
- **THEN** contém registrations/REGISTRATIONS (`/registrations/customers`, `/registrations/suppliers`, `/registrations/products`), finance/FINANCE (`/finance/payables`, `/finance/receivables`, `/finance/cash-flow`), factoryfloor/FACTORY_FLOOR (`/factoryfloor`), sales/SALES (`/sales`), purchasinginventory/PURCHASING_INVENTORY (`/purchasinginventory`), fiscal/FISCAL (`/fiscal`), transport/TRANSPORT (`/transport/pickups`, `/transport/manifests`), hr/HR (`/hr`) (módulos sem subitens definidos nos repos expõem só a raiz), dashboards/DASHBOARDS (`/dashboards/overview`, `/dashboards/production`), reports/REPORTS (`/reports/catalog`, `/reports/viewer/:id`)

### Requirement: Passo 1 — login do master
A spec SHALL autenticar o master no ERP reutilizando as fixtures `erpLogin` e `masterSeed` do onboarding e confirmar sessão ativa via `erpHome`.

#### Scenario: Master logado
- **WHEN** o master faz login no ERP
- **THEN** a URL não é `/login` e a sessão responde `200`

### Requirement: Passo 2 — rota 1, contexto, rota 2, título
Para cada módulo, a spec SHALL abrir a rota 1, conferir o contexto via `data-testid` (`ctx-tenant-id`, `ctx-locale`, `ctx-theme`, `ctx-support-mode`, `ctx-base-path`, `ctx-route`), navegar para a rota 2 pelo link do módulo e conferir o título (`genova-title`). Módulos iframe (`dashboards`, `reports`) MUST ser verificados no `frameLocator` do slot; `/reports/viewer/:id` usa um `id` de relatório de teste dos dados.

#### Scenario: Web component
- **WHEN** o teste abre `/finance/payables`
- **THEN** `ctx-tenant-id` exibe o tenant do master e `ctx-route` exibe `/finance/payables`
- **AND** ao seguir o link para `/finance/receivables` o título da rota 2 é exibido

#### Scenario: Iframe
- **WHEN** o teste abre `/dashboards/overview`
- **THEN** o contexto é lido no `frameLocator` do iframe `/_remotes/dashboards/` e a navegação para `/dashboards/production` atualiza o título

#### Scenario: Todos os módulos
- **WHEN** o loop percorre os 10 módulos
- **THEN** cada um passa por rota 1, contexto e rota 2 sem `waitForTimeout`

### Requirement: Passo 3 — módulo desativado no plano
A spec SHALL desativar um módulo no plano da empresa por fixture (`planModules`), recarregar o ERP e verificar que o item sai do menu (`GET /api/v1/tenant-menu`) e que a rota direta responde 404 na UI do shell. A fixture MUST restaurar o plano no teardown.

#### Scenario: Módulo fora do menu
- **WHEN** o módulo `hr` é desativado no plano e o ERP é recarregado
- **THEN** o menu não contém `hr`

#### Scenario: Rota direta
- **WHEN** o teste abre `/hr/employees` com `hr` desativado
- **THEN** o shell exibe a página 404

### Requirement: Passo 4 — remote quebrado isolado
A spec SHALL quebrar um remote por fixture (`brokenRemote`, parando o serviço ou respondendo erro em `/_remotes/<id>/`) e verificar que o slot exibe erro isolado com "Tentar novamente" enquanto header e menu do shell seguem funcionais e outro módulo continua abrindo. A fixture MUST restaurar o remote no teardown.

#### Scenario: Erro isolado
- **WHEN** o remote `finance` está quebrado e o teste abre `/finance/payables`
- **THEN** o slot exibe erro, o menu permanece clicável e `/sales/quotes` abre normalmente

### Requirement: Passo 5 — logout
A spec SHALL encerrar a sessão pelo `erpHome.logout()` e confirmar que `/api/auth/me` responde 401.

#### Scenario: Logout
- **WHEN** o master faz logout
- **THEN** a sessão é invalidada e o acesso a uma rota de módulo redireciona para `/login`

### Requirement: Padrão de testes
A spec MUST seguir a skill `playwright-best-practices`: POM e fixtures (sem seletor, `fetch` ou SQL dentro de `*.spec.ts`), locators por role/`data-testid`, auto-wait e web-first assertions, sem `waitForTimeout`, um `test.step` por passo/módulo, passos dependentes de shell/BFF ausentes marcados `test.fixme` com referência a esta change.

#### Scenario: Spec limpa
- **WHEN** o lint/revisão inspeciona `all-modules.spec.ts`
- **THEN** não há `page.locator('css')`, `fetch`, SQL nem `waitForTimeout`

### Requirement: Tour de rotas
O E2E SHALL, logado, visitar todas as rotas de `modules.data.ts` (10 módulos), as páginas do shell do ERP e as rotas do Admin, e para cada rota verificar: (1) remote montado (web component: slot sem `aria-busy` e custom element definido; iframe: elemento `/_remotes/<id>/` presente no mesmo origin); (2) todo `genova-*` do documento, de shadow roots e de iframes definido e atualizado; (3) zero `console.error`, `pageerror`, resposta HTTP >= 400 e request falha; (4) um screenshot por rota em `playwright-report/tour/`. Falha MUST nomear a rota e a categoria do problema.

#### Scenario: Rota limpa
- **WHEN** o tour abre `/finance/payables` com o módulo `finance` conforme o contrato
- **THEN** o slot fica pronto, nenhum `genova-*` fica sem atualizar, `problems()` é vazio e o screenshot é salvo

#### Scenario: Módulo não conforme
- **WHEN** o módulo não serve `remote-entry.js` no caminho do edge
- **THEN** a rota falha com mensagem do módulo e a suíte não a marca como `fixme`

#### Scenario: Iframe sem host no shell
- **WHEN** a rota é de `dashboards` ou `reports`
- **THEN** o teste é `test.fixme` com motivo "aguardando host de iframe no shell do ERP"

### Requirement: Modos headless e visual
A suíte SHALL rodar em modo headless (padrão) e em modo visual (`E2E_VISUAL=1` ou `--visual`: navegador visível e `slowMo` de 300 ms), pelo mesmo `playwright.flow.config.ts` e scripts `test:flow:tour` e `test:flow:tour:visual`.

#### Scenario: Modo visual
- **WHEN** o tour roda com `npm run test:flow:tour:visual`
- **THEN** o Chromium abre com janela e cada ação é atrasada em 300 ms

### Requirement: Autoteste do RouteProbe
O `RouteProbe` MUST ter autoteste sem a stack Docker (projeto `selftest`) cobrindo `genova-*` indefinido no documento, no shadow DOM e em iframe, `console.error`, `pageerror` e HTTP >= 400.

#### Scenario: Detecção validada
- **WHEN** o projeto `selftest` roda
- **THEN** os 4 testes passam sem Docker
