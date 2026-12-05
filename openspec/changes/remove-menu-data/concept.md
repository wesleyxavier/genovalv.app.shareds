> **Aprovação:** seções 1–4 aprovadas pelo agente com base em decisões do usuário (brief de plataforma Genova, 2026-12-05, seção 1 "Menu fora do Shareds").

## Visão

**Problema:** o `@genovalv/core` hoje carrega **dados** de menu específicos de cada app (`ADMIN_MENU_ROUTES`, `buildAdminMenuItems`, `ERP_MODULE_ROUTES`, `buildErpMenuItems`). Qualquer rota nova no Admin ou no ERP exige release do Shareds e re-vendor dos `.tgz`, acoplando ciclos de entrega e violando a fronteira "Shareds = UI/tokens + contratos".
**Solução:** remover os dados e builders de menu do `@genovalv/core` e manter apenas o **contrato tipado** `MenuItem` (com `kind` e `basePath`, já preparado para remotes `web-component`/`iframe`). Admin e ERP passam a montar os próprios dados de menu.
**Usuários-alvo:** desenvolvedores dos apps Admin (AnalogJS) e ERP (shell Next.js) que consomem `@genovalv/*`.

## Mapa Funcional

```mermaid
mindmap
  root((remove-menu-data))
    Shareds core
      Contrato de menu
        Tipo MenuItem
        Tipo MenuItemKind
      Remoção de dados
        ADMIN_MENU_ROUTES e buildAdminMenuItems
        ERP_MODULE_ROUTES e buildErpMenuItems
        Testes e exports associados
    Release
      Bump minor 0.11.0
      npm pack dos tgz
      README e CHANGELOG de migração
    Apps consumidores
      Admin monta menu proprio
      ERP shell monta menu proprio
      Re-vendor do tgz novo
```

## Jornadas de Usuário

```mermaid
flowchart TD
    A([Ator: Dev Shareds]) --> B[Adiciona tipo MenuItem no core]
    B --> C[Remove dados/builders de menu e testes]
    C --> D{build + test:coverage 100% ok?}
    D -->|Não| C
    D -->|Sim| E[Bump minor + npm pack]
    E --> F([Publica tgz para os apps])
```

```mermaid
flowchart TD
    A([Ator: Dev Admin/ERP]) --> B[Re-vendora tgz gerado do Shareds novo]
    B --> C[Cria dados de menu no proprio app tipados com MenuItem]
    C --> D[Mapeia MenuItem para AppHeaderNavItem com i18n do app]
    D --> E{Build do app ok?}
    E -->|Não| C
    E -->|Sim| F([Header renderiza menu do app])
```

## Arquitetura Macro

```mermaid
graph LR
    CORE["@genovalv/core<br/>tipos MenuItem / AppHeaderNavItem"] --> ADMIN[Admin AnalogJS<br/>dados de menu Admin]
    CORE --> ERP[ERP shell Next.js<br/>dados de menu ERP]
    ELEM["@genovalv/elements<br/>genova-app-header"] --> ADMIN
    ELEM --> ERP
    ERP -->|kind web-component / iframe + basePath| REM[Remotes do ERP]
```

## Funcionalidades por Área

| Funcionalidade | Ator | Prioridade | Complexidade |
|---|---|---|---|
| Tipo `MenuItem` com `kind`/`basePath` exportado pelo core | Dev Shareds | Alta | P |
| Remoção de `ADMIN_MENU_ROUTES`/`buildAdminMenuItems` | Dev Shareds | Alta | P |
| Remoção de `ERP_MODULE_ROUTES`/`buildErpMenuItems`/`ErpModuleCode` | Dev Shareds | Alta | P |
| Bump minor + `npm pack` + README de migração | Dev Shareds | Alta | P |
| Admin/ERP montam os próprios dados de menu (fora deste repo) | Dev Admin/ERP | Alta | M |

## Viabilidade

- [x] A solução resolve o problema declarado
- [x] Não duplica funcionalidade já existente no sistema
- [x] Stack tecnológica disponível ou definida
- [x] Escopo é delimitável (sem feature creep)
- [x] Estimativa de esforço é aceitável para o valor entregue

## Riscos Iniciais

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Apps quebram ao atualizar (imports removidos) | Alta | Médio | Bump minor em 0.x sinalizando breaking; README com guia de migração; apps migram antes de re-vendorar |
| Apps re-vendoram `.tgz` antigo (hoje vendoram 0.9.0) | Média | Médio | Regra: sempre `npm pack` do Shareds novo, nunca tgz antigo |
| Duplicação de dicionário i18n de labels de menu nos apps | Média | Baixo | `labelKey` resolvido pelo tradutor do app; decisão final em Open Questions do design |

## Fora de Escopo

- Implementação do menu nos apps Admin e ERP (changes próprias em cada repo).
- Contrato shell ↔ remotes (change `platform-remote-contract`).
- Alterações visuais em `<genova-app-header>`.
- `BASE_MODULE_CATALOG` e `resolveEffectiveModules` (catálogo/entitlement, não dados de menu) permanecem.
