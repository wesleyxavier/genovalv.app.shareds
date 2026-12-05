# Tasks

> **Autorização:** todo `git commit`, `git push` e criação de PR desta lista exige **autorização explícita do usuário** no momento da execução (`~/.agents/rules/authorization.md`). Estar neste `tasks.md` aprovado não substitui o "sim".
>
> **Dependência:** aplicar após a change `remove-menu-data` estar mergeada em `develop` (usa `MenuItemKind`).

## 0. Branch

- [ ] 0.1 **Criar worktree `worktrees/feature-platform-remote-contract` a partir de `develop`** (skill `openspec-worktree`)
  - **Comando:** `git fetch && git worktree add worktrees/feature-platform-remote-contract -b feature/platform-remote-contract origin/develop`
  - **Done:** branch `feature/platform-remote-contract`; `develop` já contém `MenuItemKind`.

---

## 1. Tipos e constantes do contrato (TDD)

- [ ] 1.1 **Testes em `packages/core/tests/remote-contract.test.ts`**: `GENOVA_REMOTE_ATTRIBUTES`, `GENOVA_REMOTE_EVENTS`, tipos com `// @ts-expect-error` (`locale: 'fr-FR'`, evento `genova-sandbox`, `kind: 'internal'` em `GenovaRemoteKind`)
  - **Done:** testes falham (símbolos inexistentes).
- [ ] 1.2 **Criar `packages/core/src/domain/dtos/remote-contract.dto.ts`** e **`packages/core/src/domain/constants/remote-contract.constants.ts`** (design.md Decisões 1, 2, 6) e re-exportar em `exports/application-and-ui.ts`
  - **Done:** testes 1.1 verdes.
- [ ] 1.3 **Commit + push do grupo 1**
  - **Comando:** `git add packages/core && git commit -m "feat(core): add shell-remote contract types and constants" && git push -u origin feature/platform-remote-contract`

---

## 2. Helpers de postMessage (TDD)

- [ ] 2.1 **Testes em `packages/core/tests/remote-message.helpers.test.ts`** cobrindo os cenários de UC-03 (origem permitida/negada, payload válido, tipo desconhecido, não-objeto, chave extra `token`, `detail` inválido)
  - **Done:** testes falham.
- [ ] 2.2 **Criar `packages/core/src/domain/helpers/remote-message.helpers.ts`** com `isGenovaRemoteMessage` (whitelist estrita) e `isAllowedRemoteOrigin` (comparação exata) — design.md Decisão 3
  - **Done:** testes verdes; arquivo `<= 100` linhas; sem `any`.
- [ ] 2.3 **Commit + push do grupo 2**
  - **Comando:** `git add packages/core && git commit -m "feat(core): add remote postMessage guards" && git push`

---

## 3. Documentação do contrato

- [ ] 3.1 **Criar `docs/remote-contract.md`**: tabela de atributos, tabela de eventos e `detail`, transporte WC vs iframe, cookie `HttpOnly` same-origin, regra `sandbox` (`allow-same-origin allow-scripts`), validação de `origin`, proibição de token em `postMessage`, lazy load por rota, isolamento de falha, `tenant-id` = empresa ativa e não confiável (validação no BFF e API Go), admin da plataforma com tenant da matriz, lista de remotes (WC/iframe) e referência às seções dependentes (S2S EdDSA, sync de consolidado, ERP shell, acesso de suporte); alertas de segurança com "⚠️ perigo apenas para dados reais"
  - **Done:** doc cobre todos os requirements de `specs/remote-contract/spec.md`.
- [ ] 3.2 **Commit + push do grupo 3**
  - **Comando:** `git add docs && git commit -m "docs: shell-remote contract" && git push`

---

## 4. Passo E2E

- [ ] 4.1 **Adicionar em `e2e-flow/`** o passo "admin da plataforma entra no ERP com tenant da matriz" após o onboarding, como `test.fixme` referenciando esta change até ERP shell/BFF suportarem
  - **Done:** `npx playwright test -c playwright.flow.config.ts --list` mostra o passo.
- [ ] 4.2 **Commit + push do grupo 4**
  - **Comando:** `git add e2e-flow && git commit -m "test(e2e): add admin enters ERP with matrix tenant step (fixme)" && git push`

---

## 5. Testes

- [ ] 5.1 **Rodar** `npm run build`, `npm run test:unit` e `npm run test:coverage` (gate 100% no core)
  - **Done:** todos verdes; `dist/index.d.ts` exporta os símbolos de UC-04.
- [ ] 5.2 **Rodar** `npm run test:e2e`
  - **Done:** suíte verde.

---

## 6. Nova versão (semver)

- [ ] 6.1 **Bump minor** de todos os `@genovalv/*` (previsto `0.12.0` após `remove-menu-data` em `0.11.0`), dependências internas e peer de `@genovalv/server`; atualizar `package-lock.json` (skill `devops-security-agent-skills-semantic-versioning`)
  - **Done:** versões alinhadas em todos os `package.json`.
- [ ] 6.2 **`npm pack`** dos pacotes publicáveis
- [ ] 6.3 **Commit + push do grupo 6**
  - **Comando:** `git add -A package.json package-lock.json packages playground && git commit -m "chore(release): bump @genovalv/* to 0.12.0" && git push`

---

## 7. Pre-PR

- [ ] 7.1 **Atualizar `README.md`**: seção "Contrato shell ↔ remotes" com resumo, símbolos exportados e link para `docs/remote-contract.md`; versão atualizada
- [ ] 7.2 **`graphify update .`** na raiz do repo
- [ ] 7.3 **Commit + push**
  - **Comando:** `git add README.md graphify-out && git commit -m "docs: README remote contract" && git push`

---

## 8. PR

- [ ] 8.1 **Commit final + push + criar PR** via MCP do GitHub ou `gh pr create --base develop --head feature/platform-remote-contract`
  - Source: `feature/platform-remote-contract` → Target: `develop`
  - **Done:** URL do PR retornada; aguardar revisão. Sem merge pelo agente.
