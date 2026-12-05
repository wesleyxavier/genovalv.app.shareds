## Why

O `@genovalv/core` contém dados de menu específicos do Admin e do ERP, forçando release do Shareds a cada rota nova e quebrando a fronteira "Shareds = UI/tokens + contratos tipados". Com o ERP virando **shell** que hospeda remotes (web components e iframes por path), o menu precisa ser montado por cada app e o contrato precisa conhecer `kind` e `basePath` agora.

## What Changes

- **BREAKING** Remover do `@genovalv/core`: `ADMIN_MENU_ROUTES`, `AdminMenuRouteDef`, `AdminMenuSubRoute`, `buildAdminMenuItems`, `BuildAdminMenuOptions`, `ERP_MODULE_ROUTES`, `ErpModuleCode`, `ErpModuleRouteDefinition`, `ErpModuleSubRoute`, `buildErpMenuItems`, `BuildErpMenuOptions` (arquivos `admin-menu-routes.ts`, `erp-module-routes.ts`, `build-admin-menu.ts`, `build-erp-menu.ts`, teste `erp-menu.test.ts` e re-exports em `exports/application-and-ui.ts`).
- Adicionar ao `@genovalv/core` o contrato tipado `MenuItem` e `MenuItemKind`:
  `MenuItem { id; labelKey; route; icon?; children?; kind: 'internal' | 'web-component' | 'iframe'; basePath? }`.
- Manter `AppHeaderNavItem`/`AppHeaderNavSubItem` (contrato visual do `<genova-app-header>`) inalterados.
- Bump **minor** de todos os pacotes `@genovalv/*` (0.10.0 → 0.11.0) + `npm pack`; README com guia de migração.

## Capabilities

### New Capabilities
- `menu-contract`: contrato tipado de item de menu (`MenuItem`/`MenuItemKind`) exportado pelo `@genovalv/core` e regra de que o core não contém dados nem builders de menu de apps.

### Modified Capabilities
<!-- Nenhuma: não há specs OpenSpec prévias neste repo (histórico em Spec Kit, specs/018). -->

## Impact

- **Código:** `packages/core/src/domain/constants/{admin-menu-routes,erp-module-routes}.ts`, `packages/core/src/domain/helpers/{build-admin-menu,build-erp-menu}.ts`, `packages/core/src/exports/application-and-ui.ts`, `packages/core/tests/erp-menu.test.ts`; novo `packages/core/src/domain/dtos/menu.dto.ts`.
- **API pública:** remoção de exports (breaking em 0.x → minor).
- **Consumidores:** Admin (AnalogJS) e ERP front (Next.js shell) devem criar seus dados de menu e re-vendorar o `.tgz` gerado do Shareds 0.11.0 (hoje vendoram 0.9.0). Changes próprias em cada repo.
- **Dependentes:** `platform-remote-contract` reutiliza `MenuItemKind` para `web-component`/`iframe`.
