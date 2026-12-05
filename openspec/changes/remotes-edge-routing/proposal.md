## Why

O contrato `platform-remote-contract` fixa que remotes são servidos em `/_remotes/<id>/` no domínio `erp` (entrada `remote-entry.js`) e a API Fiscal .NET precisa ser alcançável. O edge proxy e o compose E2E ainda não conhecem os 10 módulos. Sem eles, nenhum esqueleto de módulo é servido e o E2E `all-modules-smoke` não tem onde rodar.

## What Changes

- **Edge proxy (`edge/nginx/templates/`):** novo template de locations para o host `erp` que roteia `/_remotes/<id>/` para o upstream de cada um dos 10 módulos (`registrations`, `finance`, `factoryfloor`, `sales`, `purchasinginventory`, `fiscal`, `transport`, `hr`, `dashboards`, `reports`), com `resolver` dinâmico (remote fora do ar responde 502 sem impedir o start do edge), `id` desconhecido respondendo 404, e `/api/fiscal/` roteado para a API Fiscal .NET.
- **Cache:** `remote-entry.js` com `Cache-Control: no-cache`; demais assets do bundle com cache de estáticos já existente (`static-cache`).
- **Compose E2E:** `docker-compose.e2e.remotes.yml` (incluído por `docker-compose.e2e.yml`) com um serviço por remote (build Docker do bundle, servidor estático) e o serviço `fiscal-api` (.NET 10, `/health`), todos com `healthcheck`; `edge-proxy` passa a depender deles (`service_healthy`) e recebe as variáveis `EDGE_UPSTREAM_REMOTE_<ID>`.
- **Testes do edge (`edge/tests/`):** novo `remotes-routing.spec.ts` cobrindo todos os ids, 404 de id desconhecido, cache do entry e isolamento de falha.
- README e bump **minor** de `@genovalv/*`.

## Capabilities

### New Capabilities
- `remotes-edge-routing`: roteamento do edge para `/_remotes/<id>/` e API Fiscal, e composição E2E com healthcheck dos remotes.

### Modified Capabilities
<!-- Nenhuma capability principal existente em openspec/specs. -->

## Impact

- **Código/infra (Shareds):** `edge/nginx/templates/`, `edge/tests/`, `docker-compose.e2e.yml`, novo `docker-compose.e2e.remotes.yml`, `edge/test.env`, README.
- **Dependências:** `platform-remote-contract` (caminho `/_remotes/<id>/`, `remote-entry.js`); builds Docker dos repositórios de cada módulo (contextos por variável `E2E_REMOTE_<ID>_CONTEXT`).
- **Consumidores:** change `all-modules-smoke` (E2E) e o ERP shell.
- **Sem impacto** em admin/playground/factoryfloor hosts existentes.
