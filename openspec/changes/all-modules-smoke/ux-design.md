> **Aprovação:** fluxo aprovado pelo agente com base em decisões do usuário (brief de módulos, 2026-12-05). Sem telas novas; descreve o contrato de UI que o E2E observa (shell + página de contexto de cada rota + slot de erro) e a estrutura do POM.

## Fluxo de Navegação

```mermaid
graph TD
    A([Login master]) --> B[ERP shell]
    B --> C[Rota 1 do modulo]
    C --> D[Pagina de contexto ctx-*]
    D --> E[Link para rota 2]
    E --> F[Titulo da rota 2]
    F --> C2[Proximo modulo]
    B --> G[Modulo desativado: fora do menu e 404]
    B --> H[Remote quebrado: erro no slot]
    B --> I([Logout])
```

## Telas

### Página de contexto de cada rota (esqueleto do módulo)

**Rota:** `/<id>/<rota>` no domínio `erp`
**Ator:** Master
**Use Cases atendidos:** UC-02, UC-04

#### Wireframe

```
+--------------------------------------------------------------+
| Header/menu do shell                                         |
+--------------------------------------------------------------+
| <titulo da rota>                          (genova-title)     |
| tenant-id:     [ctx-tenant-id]                               |
| locale:        [ctx-locale]                                  |
| theme:         [ctx-theme]                                   |
| support-mode:  [ctx-support-mode]                            |
| base-path:     [ctx-base-path]                               |
| rota atual:    [ctx-route]                                   |
| [ link para a outra rota do modulo ]                         |
+--------------------------------------------------------------+
```

#### Estados da Tela
- **Vazio:** N/A.
- **Loading:** slot em loading até `genova-ready`.
- **Erro de validação:** N/A.
- **Erro de servidor:** slot com "Não foi possível carregar este módulo." e "Tentar novamente".
- **Sucesso:** contexto e título exibidos.

#### Componentes
- `ModuleHostPage` (POM): `openRoute(path)`, `expectContext({tenantId,...})`, `followLinkTo(route)`, `expectTitle(text)`, `expectNotInMenu(module)`, `expectNotFound()`, `expectSlotError()`; variante com `frameLocator` para iframes.
- Fixtures: `moduleHost`, `planModules`, `brokenRemote`.

#### Ações e Navegação
- **[link rota 2]** → `genova-navigate` (WC) / `postMessage` (iframe).
- **[Tentar novamente]** → recarrega o remote.
