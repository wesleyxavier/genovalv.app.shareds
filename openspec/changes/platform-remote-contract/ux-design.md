> **Aprovação:** fluxo e telas aprovados pelo agente com base em decisões do usuário (brief de plataforma, seções 2 e 6). Este repo não implementa telas; o UX abaixo é o **comportamento de referência** do slot de remote que o ERP shell (seção 6) deve seguir. A faixa vermelha de suporte é de responsabilidade do shell (seções 6/7).

## Fluxo de Navegação

```mermaid
graph TD
    A([Usuario no ERP shell]) --> B[Clica item do menu]
    B --> C{kind do MenuItem}
    C -->|internal| D[Rota interna do shell]
    C -->|web-component / iframe| E[Slot do remote: Loading]
    E --> F{genova-ready?}
    F -->|Sim| G[Slot: Remote pronto]
    F -->|Erro ou timeout| H[Slot: Erro isolado]
    H -->|Tentar novamente| E
    H -->|Outro item do menu| B
    G -->|genova-navigate| B
    G -->|genova-session-expired| I([Reautenticacao])
```

## Telas

### Slot de remote no ERP shell

**Rota:** `/<modulo>/...` no domínio `erp` (ex.: `/finance/`, `/dashboard/`)
**Ator:** usuário do ERP (cliente ou suporte)
**Use Cases atendidos:** UC-01, UC-02, UC-03

#### Wireframe

```
+--------------------------------------------------------------+
| ############ MODO SUPORTE (so com support-mode) ############ |  <- faixa vermelha (shell, secao 6)
+--------------------------------------------------------------+
| [Logo]  Cadastros v  Financeiro v  Fiscal v   [empresa v] [@]|  <- header/menu do shell
+--------------------------------------------------------------+
| Titulo (via genova-title)                                    |
| +----------------------------------------------------------+ |
| |                                                          | |
| |   <remote-wc tenant-id locale theme base-path> ou        | |
| |   <iframe src="/dashboard/">                             | |
| |                                                          | |
| +----------------------------------------------------------+ |
+--------------------------------------------------------------+
```

Estado de erro do slot:

```
| +----------------------------------------------------------+ |
| |  (!) Não foi possível carregar este módulo.              | |
| |                                   [Tentar novamente]     | |
| +----------------------------------------------------------+ |
```

#### Estados da Tela
- **Vazio:** N/A (rota sempre aponta para um remote).
- **Loading:** skeleton no slot até `genova-ready`.
- **Erro de validação:** N/A.
- **Erro de servidor:** falha de bundle/iframe/timeout → erro no slot com "Tentar novamente"; header e menu seguem funcionais.
- **Sucesso:** remote visível; título do shell atualizado por `genova-title`.

#### Componentes
- Header/menu do shell (`<genova-app-header>` com dados do ERP) — inalterado.
- Slot de remote (implementado no ERP shell) — host de WC ou iframe.
- Faixa vermelha de suporte (ERP shell) — visível quando `support-mode`.

#### Ações e Navegação
- **[Item de menu]** → lazy load do remote correspondente.
- **[Tentar novamente]** → recarrega o remote no slot.
- **`genova-session-expired`** → shell redireciona para login/reautenticação.
