> **Aprovação:** seções 1–4 aprovadas pelo agente com base em decisões do usuário (brief "esqueleto de módulos + contexto básico + E2E com todos os módulos", 2026-12-05). Ambiente 100% de testes (dados/certificados fictícios). Somente specs; nenhum código nesta etapa.

## Visão

**Problema:** o contrato shell ↔ remotes (change `platform-remote-contract`) define que cada remote é servido em `/_remotes/<id>/` no domínio `erp` e que o shell monta a rota em `/<id>/*`. Hoje o edge proxy (`edge/`, nginx) só roteia o host `erp.<domínio>` para o `erp-front` e o compose E2E (`docker-compose.e2e*.yml`) não conhece nenhum remote nem a API Fiscal .NET. Sem esse roteamento, nenhum esqueleto de módulo pode ser servido nem testado.
**Solução:** estender o edge proxy com a location `/_remotes/<id>/` para os 10 módulos (8 web components + 2 iframes) no host `erp`, mais o roteamento da API Fiscal .NET 10 (`/health` e `/api/fiscal/`), e estender o compose E2E com um serviço por remote (build do bundle, Docker-only) e `healthcheck` em todos. Cada módulo continua um repositório/imagem próprio; este repo só publica o roteamento e a composição.
**Usuários-alvo:** devs dos remotes (precisam de uma URL estável `/_remotes/<id>/`), devs do ERP shell (consomem `remote-entry.js`) e a suíte E2E `all-modules-smoke`.

## Mapa Funcional

```mermaid
mindmap
  root((remotes-edge-routing))
    Edge proxy nginx
      Host erp
        location /_remotes/id/ por remote
        remote-entry.js e assets do bundle
        iframes dashboards e reports
        API Fiscal .NET
      Cache de estaticos do bundle
      Headers de seguranca herdados
      404 para id desconhecido
    Compose E2E
      Servico por remote
        build Docker do bundle
        healthcheck
      fiscal-api .NET 10 com /health
      depends_on healthy no edge-proxy
    Observabilidade
      healthcheck de todos
      falha de um remote nao derruba o edge
```

## Jornadas de Usuário

```mermaid
flowchart TD
    A([Dev de remote]) --> B[Sobe stack: docker compose -f docker-compose.e2e.yml up -d --build --wait]
    B --> C{Todos healthy?}
    C -->|Sim| D[Abre https://erp.genova.localhost/_remotes/finance/remote-entry.js]
    C -->|Nao| E[Le o healthcheck do servico que falhou]
    D --> F([Remote servido pelo edge])
    E --> B
```

```mermaid
flowchart TD
    A([Shell ERP]) --> B[Usuario abre /finance/payables]
    B --> C[Shell importa /_remotes/finance/remote-entry.js]
    C --> D{Edge responde 200?}
    D -->|Sim| E[Remote monta no slot]
    D -->|Nao 502/404| F[Erro isolado no slot]
```

## Arquitetura Macro

```mermaid
graph LR
    B([Browser]) -->|https erp.genova.localhost| EDGE[edge-proxy nginx]
    EDGE -->|/| FRONT[erp-front shell]
    EDGE -->|/_remotes/registrations/| R1[remote registrations]
    EDGE -->|/_remotes/finance/| R2[remote finance]
    EDGE -->|/_remotes/factoryfloor/| R3[remote factoryfloor]
    EDGE -->|/_remotes/sales/| R4[remote sales]
    EDGE -->|/_remotes/purchasinginventory/| R5[remote purchasinginventory]
    EDGE -->|/_remotes/fiscal/| R6[remote fiscal]
    EDGE -->|/_remotes/transport/| R7[remote transport]
    EDGE -->|/_remotes/hr/| R8[remote hr]
    EDGE -->|/_remotes/dashboards/| R9[iframe dashboards]
    EDGE -->|/_remotes/reports/| R10[iframe reports]
    EDGE -->|/api/fiscal/| FAPI[fiscal-api .NET 10]
    FRONT --> API[erp-api Go]
```

## Funcionalidades por Área

| Funcionalidade | Ator | Prioridade | Complexidade |
|---|---|---|---|
| Location `/_remotes/<id>/` para 10 módulos no host `erp` | Dev de remote | Alta | M |
| Upstream por remote configurável por variável `EDGE_UPSTREAM_REMOTE_<ID>` | Dev de infra | Alta | P |
| Roteamento da API Fiscal (`/api/fiscal/`, `/health` do serviço) | Dev do fiscal | Alta | P |
| Serviços de remote no compose E2E (build Docker do bundle) | Dev de remote | Alta | G |
| Healthcheck por serviço e `depends_on: service_healthy` | Dev de infra | Alta | M |
| Cache de estáticos com hash e `no-cache` para `remote-entry.js` | Dev de remote | Média | P |
| Teste de roteamento do edge (`edge/tests/`) para todos os ids | Dev de infra | Média | M |

## Viabilidade

- [x] A solução resolve o problema declarado
- [x] Não duplica funcionalidade já existente no sistema (edge só roteia `erp`/`admin`/`playground`/`factoryfloor`)
- [x] Stack tecnológica disponível (nginx 1.27, compose, Docker-only)
- [x] Escopo é delimitável (roteamento e composição; sem código de remote)
- [ ] Estimativa de esforço aceitável: depende do número de imagens a construir no CI/local (ver Open Questions)

## Riscos Iniciais

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Stack E2E fica pesada (10 builds + API .NET) | Alta | Médio | Serviços de remote como esqueleto mínimo (servidor estático); profile `remotes` opcional |
| Colisão entre path de remote e rota do shell (`/<id>/*`) | Média | Alto | Prefixo reservado `/_remotes/`; shell nunca usa esse prefixo |
| `remote-entry.js` cacheado com versão antiga | Média | Médio | `Cache-Control: no-cache` para o entry; assets com hash `immutable` |
| Remote fora do ar derruba o start do edge (upstream DNS) | Média | Alto | Resolver dinâmico (`resolver` + variável em `proxy_pass`), como o host `echo` |

## Fora de Escopo

- Código de qualquer remote (change por repositório de módulo) e do ERP shell (carregamento, slot).
- Implementação da API Fiscal além do `/health` (esqueleto).
- Produção real: ⚠️ perigo apenas para dados reais — TLS de produção, WAF e domínios reais seguem o checklist de go-live.
- E2E dos módulos (change `all-modules-smoke`).
