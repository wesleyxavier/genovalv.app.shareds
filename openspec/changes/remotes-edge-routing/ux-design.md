> **Aprovação:** fluxo aprovado pelo agente com base em decisões do usuário (brief de módulos, 2026-12-05). Esta change é de infraestrutura e não tem telas; o "UX" abaixo descreve a experiência do dev (URLs, comandos, mensagens) e o comportamento observável do browser.

## Fluxo de Navegação

```mermaid
graph TD
    A([Dev]) --> B[docker compose up --wait]
    B --> C{Todos healthy?}
    C -->|Sim| D[Abre https://erp.genova.localhost:3110/_remotes/id/remote-entry.js]
    C -->|Nao| E[compose indica servico nao healthy]
    D --> F{Status}
    F -->|200| G([Bundle servido])
    F -->|404| H([Id fora da lista])
    F -->|502| I([Remote parado])
```

## Telas

Sem telas novas. Superfícies observáveis:

### Tabela de URLs servidas (host `erp`)

| Caminho | Destino | Tipo |
|---|---|---|
| `/` | `erp-front` (shell) | Next.js |
| `/_remotes/registrations/` | remote registrations | WC Angular |
| `/_remotes/finance/` | remote finance | WC React |
| `/_remotes/factoryfloor/` | remote factoryfloor | WC React |
| `/_remotes/sales/` | remote sales | WC Vue |
| `/_remotes/purchasinginventory/` | remote purchasinginventory | WC Vue |
| `/_remotes/fiscal/` | remote fiscal | WC Vue |
| `/_remotes/transport/` | remote transport | WC Angular |
| `/_remotes/hr/` | remote hr | WC React |
| `/_remotes/dashboards/` | remote dashboards | iframe Next.js |
| `/_remotes/reports/` | remote reports | iframe Next.js + Blazor WASM |
| `/api/fiscal/` | `fiscal-api` | .NET 10 |

#### Estados
- **Vazio:** N/A.
- **Loading:** compose aguardando `healthy` (`--wait`).
- **Erro de validação:** N/A.
- **Erro de servidor:** `404` plain text `edge: remote nao roteado` para id desconhecido; `502` do nginx para upstream parado.
- **Sucesso:** `200` com bundle/HTML.

#### Ações e Navegação
- **Comando:** `docker compose -f docker-compose.e2e.yml up -d --build --wait`
- **Ver saúde:** `docker compose -f docker-compose.e2e.yml ps`
- **Derrubar:** `docker compose -f docker-compose.e2e.yml down`
