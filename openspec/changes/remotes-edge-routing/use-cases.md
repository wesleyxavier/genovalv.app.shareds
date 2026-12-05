> **Aprovação:** use cases e cenários aprovados pelo agente com base em decisões do usuário (brief de módulos, 2026-12-05). Este repo entrega infra (nginx + compose) e testes do edge; não há UI própria. "Frontend Unit/E2E" = testes de edge em `edge/tests/` (Playwright `playwright.edge.config.ts`) e stack `docker-compose.e2e.yml`. Blocos Backend omitidos (API Fiscal é só `/health`, implementada no repo do fiscal).

## UC-01: Edge serve o bundle de um remote web component

**Ator:** ERP shell (browser)
**Tipo:** `Frontend only`
**Pré-condição:** stack E2E saudável; remote `<id>` com `remote-entry.js` no build.

### Fluxo Principal
1. Shell faz `import('/_remotes/<id>/remote-entry.js')` no host `erp`.
2. Edge casa a location `/_remotes/<id>/` e encaminha ao upstream `EDGE_UPSTREAM_REMOTE_<ID>`.
3. Remote responde o bundle; edge devolve `200` com `Cache-Control: no-cache` para o entry.
4. Shell registra o elemento `genova-<id>-app` e monta no slot.

### Fluxos Alternativos
- **2a.** Id fora da lista → `404` do edge.
- **2b.** Upstream parado → `502`; shell mostra erro isolado no slot (coberto no `all-modules-smoke`).

### Cenários de Teste — Frontend Unit
- **Given** stack saudável **When** `GET /_remotes/<id>/remote-entry.js` para cada um dos 8 web components **Then** `200`, `content-type` JS e `cache-control: no-cache`
- **Given** id `inexistente` **When** `GET /_remotes/inexistente/remote-entry.js` **Then** `404`

### Cenários de Teste — Frontend E2E
- N/A neste UC (coberto por `all-modules-smoke`, UC de navegação).

---

## UC-02: Edge serve remote iframe no mesmo domínio

**Ator:** ERP shell (browser)
**Tipo:** `Frontend only`
**Pré-condição:** remotes `dashboards` e `reports` saudáveis.

### Fluxo Principal
1. Shell renderiza `<iframe src="/_remotes/dashboards/...">` (mesmo domínio `erp`).
2. Edge encaminha ao upstream; cookie HttpOnly da sessão flui ao BFF same-origin.
3. Iframe carrega e envia `postMessage` de UI.

### Fluxos Alternativos
- **1a.** Headers `X-Frame-Options`/CSP do edge bloqueiam o embed → o edge MUST permitir `frame-ancestors 'self'` para `/_remotes/dashboards/` e `/_remotes/reports/` (ver design).

### Cenários de Teste — Frontend Unit
- **Given** stack saudável **When** `GET /_remotes/dashboards/` e `/_remotes/reports/` **Then** `200` HTML e sem `X-Frame-Options: DENY`

### Cenários de Teste — Frontend E2E
- N/A (coberto por `all-modules-smoke`).

---

## UC-03: API Fiscal alcançável pelo edge

**Ator:** Remote fiscal / dev
**Tipo:** `Frontend only`
**Pré-condição:** `fiscal-api` (.NET 10) saudável.

### Fluxo Principal
1. Compose executa healthcheck `GET /health` no container.
2. Remote fiscal chama `/api/fiscal/health` no domínio `erp`.
3. Edge encaminha para `EDGE_UPSTREAM_FISCAL_API` e devolve `200`.

### Fluxos Alternativos
- **3a.** API parada → `502` sem afetar demais rotas.

### Cenários de Teste — Frontend Unit
- **Given** stack saudável **When** `GET /api/fiscal/health` **Then** `200`
- **Given** `fiscal-api` parado **When** `GET /api/fiscal/health` **Then** `502` e `GET /_remotes/finance/remote-entry.js` segue `200`

### Cenários de Teste — Frontend E2E
- N/A.

---

## UC-04: Stack E2E sobe com healthcheck de todos

**Ator:** Dev / CI
**Tipo:** `Frontend only`
**Pré-condição:** Docker disponível; contextos de build dos módulos resolvidos (`E2E_REMOTE_<ID>_CONTEXT`).

### Fluxo Principal
1. `docker compose -f docker-compose.e2e.yml up -d --build --wait`.
2. Compose constrói e sobe 10 remotes + `fiscal-api` + serviços existentes.
3. Cada serviço fica `healthy`; `edge-proxy` inicia por último.

### Fluxos Alternativos
- **3a.** Healthcheck esgota tentativas → `--wait` falha nomeando o serviço; edge não sobe.
- **1a.** Contexto de um módulo ausente → build falha com mensagem do compose; documentado no README (usar profile para subir subconjunto: Open Question).

### Cenários de Teste — Frontend Unit
- **Given** compose renderizado (`docker compose config`) **When** inspecionado **Then** existem 10 serviços de remote + `fiscal-api`, todos com `healthcheck`, e `edge-proxy` depende deles com `service_healthy`

### Cenários de Teste — Frontend E2E
- **Given** stack saudável **When** `all-modules-smoke` roda **Then** todos os módulos são alcançados (change `all-modules-smoke`).
