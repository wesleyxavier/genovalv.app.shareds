> **Aprovação:** fluxo e telas aprovados pelo agente com base em decisões do usuário (brief de plataforma, seção 1). Mudança sem impacto visual: o `<genova-app-header>` não muda; muda apenas **quem fornece os dados** do menu.

## Fluxo de Navegação

```mermaid
graph TD
    A([App carrega]) --> B[App monta MenuItem[] proprio]
    B --> C[App mapeia para AppHeaderNavItem[] com i18n]
    C --> D[genova-app-header renderiza menu]
    D --> E{Usuario clica item}
    E -->|kind internal| F[Rota interna do app]
    E -->|kind web-component / iframe| G[Rota do remote sob basePath - shell ERP]
    F --> H([Fim])
    G --> H
```

## Telas

### Header com menu (inalterado)

**Rota:** qualquer rota autenticada do Admin/ERP (no Shareds: story do `<genova-app-header>` no playground)
**Ator:** usuário do Admin/ERP
**Use Cases atendidos:** UC-01, UC-02

#### Wireframe

```
+--------------------------------------------------------------+
| [Logo]  Menu A v   Menu B v   Menu C        [busca] [avatar] |
+--------------------------------------------------------------+
|           +-----------------+                                |
|           | Subitem 1       |                                |
|           | Subitem 2       |                                |
|           +-----------------+                                |
|  Conteúdo da rota                                            |
+--------------------------------------------------------------+
```

#### Estados da Tela
- **Vazio:** app entrega `[]` → header sem itens de navegação (comportamento atual).
- **Loading:** responsabilidade do app (sem mudança no Shareds).
- **Erro de validação:** N/A (dados tipados em compile-time).
- **Erro de servidor:** N/A no Shareds.
- **Sucesso:** itens e submenus renderizados com labels traduzidos pelo app.

#### Componentes
- `<genova-app-header>` — inalterado; recebe `AppHeaderNavItem[]`.

#### Ações e Navegação
- **[Item de menu]** → navega para `href` mapeado de `MenuItem.route` (ou `basePath` + rota no caso de remote, decidido pelo shell ERP).
