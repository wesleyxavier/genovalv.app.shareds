## ADDED Requirements

### Requirement: Roteamento de remotes por path no host erp
O edge proxy SHALL rotear `https://erp.<domínio>/_remotes/<id>/` para o upstream do remote `<id>` para os 10 ids: `registrations`, `finance`, `factoryfloor`, `sales`, `purchasinginventory`, `fiscal`, `transport`, `hr`, `dashboards`, `reports`. O upstream de cada id MUST ser configurável pela variável `EDGE_UPSTREAM_REMOTE_<ID>` (ex.: `EDGE_UPSTREAM_REMOTE_FINANCE`). O prefixo `/_remotes/` MUST ser reservado e nunca usado por rotas do shell.

#### Scenario: Entry de um web component
- **WHEN** o browser requisita `https://erp.genova.localhost/_remotes/finance/remote-entry.js`
- **THEN** o edge responde `200` com o bundle do remote `finance` e `Content-Type` de JavaScript

#### Scenario: Iframe de dashboards
- **WHEN** o browser requisita `https://erp.genova.localhost/_remotes/dashboards/`
- **THEN** o edge responde `200` com o HTML do remote `dashboards`, no mesmo domínio `erp`

#### Scenario: Id desconhecido
- **WHEN** o browser requisita `/_remotes/inexistente/remote-entry.js`
- **THEN** o edge responde `404` sem encaminhar a requisição a nenhum upstream

#### Scenario: Remote fora do ar
- **WHEN** o upstream do remote `hr` não resolve ou não responde
- **THEN** o edge responde `502` para `/_remotes/hr/` e continua servindo os demais remotes e o shell

### Requirement: Isolamento de falha no edge
O edge MUST iniciar mesmo com remotes indisponíveis, resolvendo upstreams sob demanda (`resolver` dinâmico). A falha de um remote SHALL NOT afetar o roteamento de `/`, `/api/` ou de outros remotes.

#### Scenario: Start sem remotes
- **WHEN** o `edge-proxy` sobe sem nenhum serviço de remote ativo
- **THEN** o nginx inicia e `https://erp.genova.localhost/` continua respondendo

### Requirement: Cache do bundle
O edge SHALL responder `remote-entry.js` com `Cache-Control: no-cache` e SHALL aplicar o cache de estáticos existente aos assets com hash do bundle.

#### Scenario: Entry sem cache
- **WHEN** o browser requisita `/_remotes/sales/remote-entry.js`
- **THEN** a resposta contém `Cache-Control: no-cache`

### Requirement: Roteamento da API Fiscal
O edge SHALL rotear `https://erp.<domínio>/api/fiscal/` para a API Fiscal .NET 10 (upstream `EDGE_UPSTREAM_FISCAL_API`), preservando cookies e headers de segurança do host `erp`. A API Fiscal MUST expor `GET /health` respondendo `200`.

#### Scenario: Health da API Fiscal
- **WHEN** o compose executa o healthcheck do `fiscal-api`
- **THEN** `GET /health` responde `200` e o serviço fica `healthy`

#### Scenario: Chamada via edge
- **WHEN** o shell/remote fiscal chama `/api/fiscal/health` no domínio `erp`
- **THEN** o edge encaminha para a API Fiscal e devolve `200`

### Requirement: Composição E2E dos remotes
O `docker-compose.e2e.yml` SHALL incluir `docker-compose.e2e.remotes.yml`, que define um serviço por remote (10) e o serviço `fiscal-api`, todos com build Docker (zero instalação local), servidos na rede `e2e`, cada um com `healthcheck`. O contexto de build de cada módulo MUST ser configurável por `E2E_REMOTE_<ID>_CONTEXT`. O `edge-proxy` MUST declarar `depends_on` com `condition: service_healthy` para todos os remotes e para `fiscal-api`.

#### Scenario: Stack completa saudável
- **WHEN** `docker compose -f docker-compose.e2e.yml up -d --build --wait` termina
- **THEN** os 10 remotes, `fiscal-api` e `edge-proxy` estão `healthy`

#### Scenario: Healthcheck falha
- **WHEN** um remote não responde ao seu healthcheck dentro do limite de tentativas
- **THEN** o compose falha o `--wait` indicando o serviço, e o `edge-proxy` não inicia

### Requirement: Testes de roteamento do edge
`edge/tests/remotes-routing.spec.ts` SHALL cobrir os 10 ids, o 404 de id desconhecido, o `no-cache` do entry, o 502 de remote parado (sem afetar os demais) e a rota `/api/fiscal/health`.

#### Scenario: Todos os ids roteados
- **WHEN** a suíte itera sobre os 10 ids
- **THEN** cada `/_remotes/<id>/` responde `200` quando o remote está saudável
