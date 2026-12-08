# Tasks

> **Autorização:** todo `git commit`, `git push` e criação de PR desta lista exige **autorização explícita do usuário** no momento da execução (`~/.agents/rules/authorization.md`). Estar neste `tasks.md` aprovado não substitui o "sim".
>
> **Dependência:** `remotes-edge-routing` e `platform-remote-contract` (stack e contrato). Passos sem shell/BFF/módulo ficam `test.fixme`. Seguir a skill `playwright-best-practices`.

## 0. Branch

- [x] 0.1 **Criar worktree `worktrees/feature-all-modules-smoke` a partir de `develop`** (skill `openspec-worktree`)
  - **Comando:** `git fetch && git worktree add worktrees/feature-all-modules-smoke -b feature/all-modules-smoke origin/develop`
  - **Done:** branch `feature/all-modules-smoke` criada.

---

## 1. Dados e POM

- [x] 1.1 **Criar `e2e-flow/modules.data.ts`** com os 10 módulos e rotas em inglês (+ rotas do shell e do Admin)
  - **Done:** tipado; mínimo 2 rotas por módulo.
- [x] 1.2 **Criar `e2e-flow/pages/erp/module-host.page.ts`** (slot, mount, iframe, erro isolado) e `support/route-probe.ts` (erros, upgrade de `genova-*`, screenshot) + autoteste (design Decisão 3)
  - **Done:** sem seletor CSS frágil; `data-testid`/role.
- [ ] 1.3 **Commit + push do grupo 1**
  - **Comando:** `git add e2e-flow && git commit -m "test(e2e): add modules data and module host page" && git push -u origin feature/all-modules-smoke`

---

## 2. Fixtures

- [x] 2.1 **Estender `e2e-flow/fixtures.ts`** com `moduleHost` e `routeProbe` (`planModules` fica `fixme`; remote quebrado via `page.route` no próprio spec/POM)
  - **Done:** onboarding continua compilando e verde.
- [ ] 2.2 **Commit + push do grupo 2**
  - **Comando:** `git add e2e-flow && git commit -m "test(e2e): add module fixtures" && git push`

---

## 3. Spec dos 5 passos

- [x] 3.1 **Criar `e2e-flow/route-tour.spec.ts`** (tour de rotas Admin + shell + 10 módulos; login, remote quebrado, desativado `fixme`, logout; modos headless/visual; projetos `selftest`/`onboarding`/`tour`)
  - **Done:** `npx playwright test -c playwright.flow.config.ts --list` mostra os passos; spec sem seletor/fetch/SQL/`waitForTimeout`.
- [x] 3.2 **Atualizar `run-flow.mjs`** (`--project`, `--visual`), `package.json` (`test:flow:tour`, `test:flow:tour:visual`) e `ERP_ENABLED_REMOTES` no compose do erp-front
  - **Done:** `npm run test:flow` executa onboarding e all-modules.
- [ ] 3.3 **Commit + push do grupo 3**
  - **Comando:** `git add e2e-flow package.json && git commit -m "test(e2e): add all-modules smoke spec" && git push`

---

## 4. Testes

- [ ] 4.1 **Rodar** `npm run test:unit` e `npm run test:e2e`
  - **Done:** verdes.
- [ ] 4.2 **Rodar** `npm run test:flow:tour` com a stack completa (pendente: build dos módulos; só o `selftest` foi executado)
  - **Done:** onboarding e all-modules verdes (passos pendentes apenas como `fixme`).

---

## 5. Nova versão (semver)

- [x] 5.1 **Bump minor** de todos os `@genovalv/*` sobre a versão vigente em `develop` no momento do merge, dependências internas e peer de `@genovalv/server`; atualizar `package-lock.json` (skill `devops-security-agent-skills-semantic-versioning`)
  - **Done:** versões alinhadas.
- [ ] 5.2 **Commit + push do grupo 5**
  - **Comando:** `git add -A package.json package-lock.json packages playground && git commit -m "chore(release): bump @genovalv/* minor" && git push`

---

## 6. Pre-PR

- [x] 6.1 **Atualizar `README.md`**: seção "E2E de todos os módulos" (passos, como rodar, `fixme`, versão)
- [ ] 6.2 **`graphify update .`** na raiz do repo
- [ ] 6.3 **Commit + push**
  - **Comando:** `git add README.md graphify-out && git commit -m "docs: README all-modules smoke" && git push`

---

## 7. PR

- [ ] 7.1 **Commit final + push + criar PR** via MCP do GitHub ou `gh pr create --base develop --head feature/all-modules-smoke`
  - Source: `feature/all-modules-smoke` → Target: `develop`
  - **Done:** URL do PR retornada. Sem merge pelo agente.
