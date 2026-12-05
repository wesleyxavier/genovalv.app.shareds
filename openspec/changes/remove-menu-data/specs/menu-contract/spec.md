## ADDED Requirements

### Requirement: Contrato tipado MenuItem
O `@genovalv/core` SHALL exportar o tipo `MenuItemKind = 'internal' | 'web-component' | 'iframe'` e a interface `MenuItem` com os campos `id: string`, `labelKey: string` (chave i18n), `route: string`, `icon?: string`, `children?: readonly MenuItem[]`, `kind: MenuItemKind` e `basePath?: string`. Os tipos MUST ser TypeScript puro, sem dependência de DOM, Node ou framework, e MUST ser re-exportados pelo barrel `@genovalv/core`.

#### Scenario: App tipa item interno
- **WHEN** um app declara `const item: MenuItem = { id: 'companies', labelKey: 'nav.companies', route: '/companies', kind: 'internal' }`
- **THEN** o código compila em `strict: true` sem erros

#### Scenario: App tipa item de remote com basePath
- **WHEN** o ERP declara `{ id: 'finance', labelKey: 'nav.finance', route: '/finance', kind: 'web-component', basePath: '/finance/' }`
- **THEN** o código compila e `kind` aceita apenas `'internal' | 'web-component' | 'iframe'`

#### Scenario: Kind inválido é rejeitado
- **WHEN** um app declara `kind: 'sandbox'`
- **THEN** o compilador TypeScript MUST acusar erro de tipo

#### Scenario: Import em Node puro
- **WHEN** `import type { MenuItem } from '@genovalv/core'` é avaliado em Node sem DOM
- **THEN** o import não falha

### Requirement: Core sem dados de menu de apps
O `@genovalv/core` SHALL NOT conter nem exportar dados ou builders de menu de apps específicos. Os símbolos `ADMIN_MENU_ROUTES`, `AdminMenuRouteDef`, `AdminMenuSubRoute`, `buildAdminMenuItems`, `BuildAdminMenuOptions`, `ERP_MODULE_ROUTES`, `ErpModuleCode`, `ErpModuleRouteDefinition`, `ErpModuleSubRoute`, `buildErpMenuItems` e `BuildErpMenuOptions` MUST ser removidos. Admin e ERP MUST montar seus próprios dados de menu.

#### Scenario: Export removido
- **WHEN** o barrel de `@genovalv/core` é inspecionado após o build
- **THEN** nenhum dos símbolos listados está presente em `dist/index.js` nem em `dist/index.d.ts`

#### Scenario: Catálogo de módulos preservado
- **WHEN** um app importa `BASE_MODULE_CATALOG` ou `resolveEffectiveModules` de `@genovalv/core`
- **THEN** os exports continuam disponíveis e com o mesmo comportamento

#### Scenario: Cobertura do core mantida
- **WHEN** `npm run test:coverage` é executado após a remoção
- **THEN** o gate de 100% (`lines`, `functions`, `branches`, `statements`) do core passa

### Requirement: Contrato visual do header preservado
Os tipos `AppHeaderNavItem` e `AppHeaderNavSubItem` SHALL permanecer inalterados, sendo o formato que os apps entregam ao `<genova-app-header>` após mapear seus `MenuItem`.

#### Scenario: Header recebe itens montados pelo app
- **WHEN** o playground passa ao `<genova-app-header>` uma lista `AppHeaderNavItem[]` montada localmente
- **THEN** o header renderiza os itens e submenus como antes da mudança

### Requirement: Versionamento minor da remoção
A entrega SHALL incrementar a versão **minor** de todos os pacotes `@genovalv/*` (0.10.0 → 0.11.0), com dependências internas alinhadas, e o README MUST documentar a migração (símbolos removidos e como montar o menu no app). Os apps MUST re-vendorar o `.tgz` gerado por `npm pack` desta versão, nunca um `.tgz` antigo.

#### Scenario: Versões alinhadas
- **WHEN** os `package.json` de `packages/*`, `playground` e raiz são inspecionados
- **THEN** todos estão em `0.11.0` e as dependências internas `@genovalv/*` apontam para `0.11.0`
