> **Aprovação:** use cases e cenários aprovados pelo agente com base em decisões do usuário (brief de módulos, 2026-12-05). "Frontend E2E" = `e2e-flow/` (Playwright). Blocos Backend e Frontend Unit omitidos: a change entrega somente testes E2E (a lógica de menu/plano pertence ao BFF/API Go e ao shell).

## UC-01: Master acessa o ERP

**Ator:** Master da empresa
**Tipo:** `Frontend only`
**Pré-condição:** stack E2E saudável; empresa e master provisionados (`masterSeed`).

### Fluxo Principal
1. Master abre o login do ERP e autentica (simulator Auth0).
2. ERP abre com sessão ativa.

### Fluxos Alternativos
- **1a.** Credencial inválida → permanece em `/login` (fora do escopo; coberto no onboarding).

### Cenários de Teste — Frontend E2E
- **Given** master provisionado **When** faz login **Then** URL fora de `/login` e `/api/auth/me` = 200

---

## UC-02: Master percorre todos os módulos

**Ator:** Master
**Tipo:** `Frontend only`
**Pré-condição:** UC-01; 10 remotes saudáveis atrás do edge; plano com todos os módulos ativos.

### Fluxo Principal
1. Para cada módulo de `modules.data.ts`, abre a rota 1.
2. Lê `ctx-tenant-id`, `ctx-locale`, `ctx-theme`, `ctx-support-mode`, `ctx-base-path`, `ctx-route`.
3. Segue o link para a rota 2 (`genova-navigate` / `postMessage`).
4. Confere o título (`genova-title`) da rota 2.

### Fluxos Alternativos
- **1a.** Módulo iframe (`dashboards`, `reports`) → leitura dentro do `frameLocator`.
- **1b.** Shell/remote ainda não entregue → `test.fixme` do módulo, referenciando a change.

### Cenários de Teste — Frontend E2E
- **Given** master logado **When** abre `/<id>/<rota1>` de cada módulo **Then** `ctx-tenant-id` = tenant do master e `ctx-route` = rota aberta
- **Given** rota 1 aberta **When** segue o link da rota 2 **Then** o título da rota 2 é exibido e `ctx-route` = rota 2
- **Given** `factoryfloor` **When** abre `/factoryfloor/receiving` **Then** o título é o de "Recebimento e Conferência"
- **Given** `reports` **When** abre `/reports/viewer/<id de teste>` **Then** o viewer exibe o id (conteúdo do Blazor em inglês)

---

## UC-03: Módulo desativado no plano

**Ator:** Master / admin (via fixture)
**Tipo:** `Frontend only`
**Pré-condição:** UC-02 verde; fixture `planModules` capaz de desativar e restaurar um módulo.

### Fluxo Principal
1. Fixture desativa o módulo (ex.: `hr`) no plano da empresa.
2. Master recarrega o ERP.
3. Menu não lista o módulo; rota direta mostra 404.
4. Teardown restaura o plano.

### Fluxos Alternativos
- **1a.** Fixture não consegue desativar (API Go/BFF sem suporte) → `test.fixme`.

### Cenários de Teste — Frontend E2E
- **Given** `hr` desativado **When** o ERP recarrega **Then** o menu não contém `hr`
- **Given** `hr` desativado **When** abre `/hr/employees` **Then** o shell exibe 404

---

## UC-04: Remote quebrado não derruba o shell

**Ator:** Master
**Tipo:** `Frontend only`
**Pré-condição:** fixture `brokenRemote` operacional.

### Fluxo Principal
1. Fixture quebra o remote `finance`.
2. Master abre `/finance/payables`.
3. Slot mostra erro com "Tentar novamente"; header e menu seguem.
4. Master abre `/sales/quotes`; funciona.
5. Teardown restaura o remote.

### Fluxos Alternativos
- **2a.** Após restaurar, "Tentar novamente" carrega o remote (opcional).

### Cenários de Teste — Frontend E2E
- **Given** `finance` quebrado **When** abre `/finance/payables` **Then** erro no slot e menu clicável
- **Given** `finance` quebrado **When** abre `/sales/quotes` **Then** `ctx-tenant-id` visível normalmente

---

## UC-05: Logout

**Ator:** Master
**Tipo:** `Frontend only`
**Pré-condição:** sessão ativa.

### Fluxo Principal
1. Master faz logout.
2. Sessão invalidada.

### Cenários de Teste — Frontend E2E
- **Given** sessão ativa **When** logout **Then** `/api/auth/me` = 401 e rota de módulo redireciona para `/login`
