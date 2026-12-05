## ADDED Requirements

### Requirement: Dados dos módulos
O E2E SHALL manter em `e2e-flow/modules.data.ts` a lista tipada dos 10 módulos (`id`, `code`, `kind`, rotas com título esperado). Cada módulo MUST ter no mínimo 2 rotas.

#### Scenario: Dados completos
- **WHEN** a suíte carrega `modules.data.ts`
- **THEN** existem 10 módulos, cada um com pelo menos 2 rotas e título esperado por rota

#### Scenario: Ids, códigos e rotas
- **WHEN** a lista é inspecionada
- **THEN** contém registrations/REGISTRATIONS (`/registrations/customers`, `/registrations/suppliers`, `/registrations/parts`), finance/FINANCE (`/finance/payables`, `/finance/receivables`, `/finance/cash-flow`), factoryfloor/FACTORY_FLOOR (`/factoryfloor/machines`, `/factoryfloor/work-orders`, `/factoryfloor/receiving`, `/factoryfloor/tv`), sales/SALES (`/sales/quotes`, `/sales/orders`), purchasinginventory/PURCHASING_INVENTORY (`/purchasinginventory/purchase-orders`, `/purchasinginventory/stock`), fiscal/FISCAL (`/fiscal/invoices`, `/fiscal/certificates`), transport/TRANSPORT (`/transport/pickups`, `/transport/manifests`), hr/HR (`/hr/employees`, `/hr/shifts`), dashboards/DASHBOARDS (`/dashboards/overview`, `/dashboards/production`), reports/REPORTS (`/reports/catalog`, `/reports/viewer/:id`)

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
