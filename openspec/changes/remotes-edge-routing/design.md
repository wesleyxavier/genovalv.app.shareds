## Context

- Edge atual (`edge/nginx/templates/`): `00-maps`, `10-redirect`, `20-vhosts` (hosts `playground`, `admin`, `erp`, `factoryfloor`, `echo`), snippets `server-common`, `proxy-common`, `static-cache`, `cf-headers`. Upstreams por `EDGE_UPSTREAM_*`; `resolver 127.0.0.11`.
- Compose E2E atual: `docker-compose.e2e.yml` (postgres, auth0-simulator, edge-certs-init, edge-proxy) inclui `docker-compose.e2e.apps.yml` (erp-api, admin, erp-front). Volumes sob `C:/Docker-Volumes/genova/e2e`.
- Contrato (change `platform-remote-contract`): remotes em `/_remotes/<id>/`, shell em `/<id>/*`, entrada `remote-entry.js`.
- Ambiente 100% de testes. Docker-only.

## Goals / Non-Goals

**Goals:**
- Locations `/_remotes/<id>/` (10 ids) e `/api/fiscal/` no host `erp`.
- Compose E2E com serviço + healthcheck por remote e `fiscal-api`.
- Testes de roteamento do edge.

**Non-Goals:**
- Código dos remotes, do shell e da API Fiscal (além do `/health`).
- Produção: ⚠️ perigo apenas para dados reais — hardening/TLS/WAF reais seguem `docs/production-go-live-checklist.md`.
- E2E de módulos (`all-modules-smoke`).

## Decisions

1. **Uma location por id gerada por template, upstream por variável.** `edge/nginx/templates/30-remotes.conf.template` declara, para cada id, `upstream edge_remote_<id> { server ${EDGE_UPSTREAM_REMOTE_<ID>}; }` e um snippet incluído no `server` do host `erp`. *Alternativa:* regex única `/_remotes/(?<id>[a-z]+)/` com mapa id→upstream; descartada por dificultar 404 explícito e variáveis por id.
2. **Resolver dinâmico.** `proxy_pass` com variável (`set $remote http://edge_remote_x; proxy_pass $remote;`) e `resolver 127.0.0.11 valid=10s` para o nginx iniciar sem remotes (padrão já usado no host `echo`). Upstream parado → `502`.
3. **Prefixo reservado `/_remotes/`.** Qualquer `/_remotes/<outro>/` → `404` (`location ^~ /_remotes/ { return 404 ... }` como fallback com menor especificidade).
4. **Cache.** `location = /_remotes/<id>/remote-entry.js` com `add_header Cache-Control "no-cache"`; assets com hash usam `static-cache` existente.
5. **Iframes.** Para `dashboards` e `reports`, o edge MUST permitir embed same-origin (`frame-ancestors 'self'`) em vez de `X-Frame-Options: DENY`; demais locations mantêm os headers atuais.
6. **API Fiscal.** `location /api/fiscal/` → `edge_fiscal_api` (variável `EDGE_UPSTREAM_FISCAL_API`, padrão `fiscal-api:8080`), sem `rewrite` (a API trata o prefixo ou o `proxy_pass` remove `/api/fiscal`; definido no repo do fiscal, Open Question).
7. **Compose.** Novo `docker-compose.e2e.remotes.yml` incluído por `docker-compose.e2e.yml`. Um serviço por id com `build.context: ${E2E_REMOTE_<ID>_CONTEXT:-../../../FrontEnd/genovalv.app.<id>}`, `healthcheck` por `wget` na porta interna, rede `e2e`. `fiscal-api` com contexto `${E2E_FISCAL_API_CONTEXT}` e healthcheck em `/health`. `edge-proxy.depends_on` ganha todos com `service_healthy`.
8. **Portas internas (ajustado na implementação).** Não existe convenção única: cada módulo expõe a porta do seu Dockerfile (registrations/purchasinginventory/fiscal/transport/hr `80`, finance `3105`, factoryfloor `3102`, sales `3103`, dashboards `3001`, reports `3000`; API Fiscal `80`). O compose E2E e o `EDGE_UPSTREAM_REMOTE_<ID>` usam essas portas; nada é publicado no host (só o edge).
8b. **Prefixo removido (confirmado pelo usuário em 2026-12-07, opção A).** O edge faz `rewrite ^/_remotes/<id>/(.*)$ /$1 break`: o upstream serve `remote-entry.js` e assets na raiz. Cada módulo precisa publicar `remote-entry.js` na raiz do container (hoje os Dockerfiles servem apps Vite/Next; módulo não conforme falha no `all-modules-smoke`, como achado legítimo). Assets absolutos (`/assets/...`) dependem do `base` do bundle de cada módulo.
9. **Variáveis.** `edge/test.env` e `.env.example` recebem os `EDGE_UPSTREAM_REMOTE_*` e `E2E_REMOTE_*_CONTEXT`; sem segredos.

## Risks / Trade-offs

- [Stack pesada] → imagens esqueleto mínimas; profile `remotes` (Open Question) permite subir sem eles.
- [Repos dos módulos ausentes localmente] → contexto configurável e build falha com mensagem clara.
- [Cache do entry] → `no-cache` para o entry evita versão antiga.

- [Produção] A camada de roteamento de produção ainda não está definida: precisa repetir o rewrite que remove `/_remotes/<id>/`. Cada módulo precisa buildar com `base` `/_remotes/<id>/`.

## Migration Plan

Aditivo: hosts existentes inalterados. Rollback: remover o include do template e o `include` do compose.

## Open Questions

1. Prefixo da API Fiscal no upstream (`/api/fiscal/*` repassado ou removido)? **Recomendação aplicada:** repassar como está (`/api/fiscal/...`); o `/health` do container é raiz e o edge expõe `/api/fiscal/health` via `rewrite` apenas para o health.
2. Subir só um subconjunto de remotes? **Recomendação aplicada:** profile `remotes` desativado por padrão no dev e ativado no `test:flow` do `all-modules-smoke`.
3. Convenção de nomes dos repositórios de módulo (`genovalv.app.<id>`)? **Recomendação aplicada:** assumir `genovalv.app.<id>` como default do contexto, sobrescrevível por `E2E_REMOTE_<ID>_CONTEXT`.
4. ~~Porta interna padrão~~ Resolvido: porta do Dockerfile de cada módulo (ver Decisão 8).
