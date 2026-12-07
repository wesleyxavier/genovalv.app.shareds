# Tasks

> **Autorização:** todo `git commit`, `git push` e criação de PR desta lista exige **autorização explícita do usuário** no momento da execução (`~/.agents/rules/authorization.md`). Estar neste `tasks.md` aprovado não substitui o "sim".

## 0. Branch

- [x] 0.1 **Criar worktree `worktrees/feature-remove-menu-data` a partir de `develop`** (skill `openspec-worktree`)
  - **Comando:** `git fetch && git worktree add worktrees/feature-remove-menu-data -b feature/remove-menu-data origin/develop`
  - **Done:** `git -C worktrees/feature-remove-menu-data branch --show-current` mostra `feature/remove-menu-data`; base validada como `develop`.

---

## 1. Contrato MenuItem (TDD)

- [x] 1.1 **Teste de tipos em `packages/core/tests/menu-contract.test.ts`**
  - **O que mudar:** novo teste cobrindo `MenuItem` com `kind` `internal`/`web-component`/`iframe`, `basePath`, `children`, e `// @ts-expect-error` para `kind: 'sandbox'`.
  - **Contexto:** design.md Decisão 2.
  - **Done:** teste falha (tipo ainda não existe).
- [x] 1.2 **Criar `packages/core/src/domain/dtos/menu.dto.ts`** com `MenuItemKind` e `MenuItem` (formato do design.md) e re-exportar em `packages/core/src/exports/application-and-ui.ts`
  - **Done:** `npm run test:unit` verde para 1.1; `dist/index.d.ts` contém `MenuItem`.
- [x] 1.3 **Commit + push do grupo 1**
  - **Comando:** `git add packages/core && git commit -m "feat(core): add MenuItem contract with kind and basePath" && git push -u origin feature/remove-menu-data`
  - **Done:** `git log --oneline -1` mostra o commit.

---

## 2. Remoção dos dados de menu

- [x] 2.1 **Teste de barrel em `packages/core/tests/menu-contract.test.ts`**: símbolos removidos ausentes; `BASE_MODULE_CATALOG`/`resolveEffectiveModules` presentes
  - **Done:** teste falha antes da remoção.
- [x] 2.2 **Remover** `packages/core/src/domain/constants/admin-menu-routes.ts`, `packages/core/src/domain/constants/erp-module-routes.ts`, `packages/core/src/domain/helpers/build-admin-menu.ts`, `packages/core/src/domain/helpers/build-erp-menu.ts`, `packages/core/tests/erp-menu.test.ts` e os re-exports correspondentes em `exports/application-and-ui.ts`
  - **Contexto:** design.md Decisão 4 (remoção total).
  - **Done:** `grep -r "buildErpMenuItems\|buildAdminMenuItems\|ERP_MODULE_ROUTES\|ADMIN_MENU_ROUTES" packages playground` sem resultados fora de `dist/`.
- [x] 2.3 **Ajustar consumidores internos** (playground/stories) para usar dados locais, se houver
  - **Done:** `npm run build` verde.
- [x] 2.4 **Commit + push do grupo 2**
  - **Comando:** `git add -A packages playground && git commit -m "refactor(core)!: remove app menu data and builders" && git push`
  - **Done:** `git log --oneline -1` mostra o commit.

---

## 3. Testes

- [x] 3.1 **Rodar** `npm run test:unit` e `npm run test:coverage` (gate 100% no core)
  - **Done:** ambos verdes.
- [x] 3.2 **Rodar** `npm run test:e2e` (desktop + mobile)
  - **Done:** suíte verde, sem regressão do header/menu.

---

## 4. Nova versão (semver)

- [x] 4.1 **Bump minor 0.10.0 → 0.11.0** em `package.json` raiz, `packages/*/package.json`, `playground/package.json`, dependências internas `@genovalv/*` e peer de `@genovalv/server` (`^0.11.0`); atualizar `package-lock.json` (skill `devops-security-agent-skills-semantic-versioning`)
  - **Done:** `grep -n '"version"' package.json packages/*/package.json playground/package.json` mostra `0.11.0`.
- [x] 4.2 **`npm pack`** de `@genovalv/core`, `@genovalv/elements`, `@genovalv/server`, `@genovalv/tokens`
  - **Done:** `.tgz` 0.11.0 gerados (não versionados).
- [x] 4.3 **Commit + push do grupo 4**
  - **Comando:** `git add -A package.json package-lock.json packages playground && git commit -m "chore(release): bump @genovalv/* to 0.11.0" && git push`

---

## 5. Pre-PR

- [x] 5.1 **Atualizar `README.md`**: seção "Menus" → contrato `MenuItem`; tabela de migração dos símbolos removidos; nota "apps re-vendoram o tgz gerado do Shareds, nunca tgz antigo"; versão `v0.11.0`
  - **Done:** README sem referências a `buildErpMenuItems`/`buildAdminMenuItems` como API vigente.
- [x] 5.2 **`graphify update .`** na raiz do repo
  - **Done:** `graphify-out/` atualizado.
- [x] 5.3 **Commit + push**
  - **Comando:** `git add README.md graphify-out && git commit -m "docs: menu contract migration guide (0.11.0)" && git push`

---

## 6. PR

- [x] 6.1 **Commit final + push + criar PR** via MCP do GitHub ou `gh pr create --base develop --head feature/remove-menu-data`
  - Source: `feature/remove-menu-data` → Target: `develop`
  - **Done:** URL do PR retornada; aguardar revisão. Sem merge pelo agente.
