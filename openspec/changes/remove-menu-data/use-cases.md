> **Aprovação:** use cases e cenários aprovados pelo agente com base em decisões do usuário (brief de plataforma, seção 1). Repo é biblioteca front-end (sem backend): blocos Backend omitidos; "Frontend Unit" = Vitest do `@genovalv/core`/`@genovalv/elements`; "Frontend E2E" = Playwright no `playground/`.

## UC-01: Tipar dados de menu do app com MenuItem

**Ator:** Dev Admin/ERP
**Tipo:** `Frontend only`
**Pré-condição:** Shareds 0.11.0 empacotado (`npm pack`) e vendorado no app.

### Fluxo Principal
1. Dev importa `type MenuItem` de `@genovalv/core`.
2. Dev declara os dados do menu no próprio app (`labelKey`, `route`, `kind`, `basePath?`, `children?`).
3. Dev mapeia `MenuItem[]` → `AppHeaderNavItem[]` usando o tradutor i18n do app.
4. `<genova-app-header>` renderiza o menu.

### Fluxos Alternativos
- **2a.** `kind` fora de `internal | web-component | iframe` → erro de compilação TypeScript.
- **2b.** Item de remote sem `basePath` → permitido pelo tipo (opcional); regra de obrigatoriedade fica no shell (ver Open Questions do design).

### Cenários de Teste — Frontend Unit
- **Given** um arquivo de teste de tipos no core
  **When** declara `MenuItem` com `kind: 'internal'`, `'web-component'` e `'iframe'`
  **Then** compila; e `// @ts-expect-error` em `kind: 'sandbox'` é satisfeito
- **Given** o build do core
  **When** `dist/index.d.ts` é inspecionado
  **Then** contém `MenuItem` e `MenuItemKind`

### Cenários de Teste — Frontend E2E
- **Given** a story/página do `<genova-app-header>` no playground com itens montados localmente
  **When** o usuário abre um submenu
  **Then** os itens são exibidos e navegáveis (desktop 1280x800 e mobile 390x844), igual ao comportamento anterior

---

## UC-02: Remover dados e builders de menu do core

**Ator:** Dev Shareds
**Tipo:** `Frontend only`
**Pré-condição:** branch da change criada a partir de `develop`.

### Fluxo Principal
1. Remove `admin-menu-routes.ts`, `erp-module-routes.ts`, `build-admin-menu.ts`, `build-erp-menu.ts` e `tests/erp-menu.test.ts`.
2. Remove os re-exports em `exports/application-and-ui.ts`.
3. Executa `npm run build`, `npm run test:unit`, `npm run test:coverage`.
4. Faz bump minor para 0.11.0 e `npm pack`.

### Fluxos Alternativos
- **3a.** Algum pacote/playground ainda importa símbolo removido → build falha → ajustar consumidor interno (playground usa dados locais).
- **3b.** Cobertura do core < 100% → ajustar testes antes de seguir.

### Cenários de Teste — Frontend Unit
- **Given** o barrel `@genovalv/core`
  **When** um teste verifica `Object.keys(await import('../src'))`
  **Then** não contém `ADMIN_MENU_ROUTES`, `buildAdminMenuItems`, `ERP_MODULE_ROUTES`, `buildErpMenuItems`
- **Given** o barrel `@genovalv/core`
  **When** importa `BASE_MODULE_CATALOG` e `resolveEffectiveModules`
  **Then** continuam definidos (testes existentes `catalog-modules.test.ts` passam)

### Cenários de Teste — Frontend E2E
- **Given** o playground buildado com 0.11.0
  **When** a suíte `npm run test:e2e` roda
  **Then** passa sem regressão no header/menu
