# Tasks: 015-auth0-mgmt-token-cache (v0.6.2, PATCH)

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md),
[data-model.md](data-model.md), [contrato](contracts/management-token-contract.md),
[quickstart.md](quickstart.md)

**Tests**: obrigatórios (TDD, constitution IV). Escreva o teste, veja falhar e só então
implemente.

## Regras para todas as tarefas

- Caminhos relativos à raiz da worktree. `server` = `packages/server`.
- TypeScript `strict`, sem `any`, até 100 linhas por arquivo de código-fonte.
- Sem export novo em `server/src/index.ts`; sem mudança no construtor de `Auth0Gateway` nem em
  `packages/core/src/domain/server-auth/iauth0-gateway.ts`.
- O token não é persistido nem registrado em log. Testes usam valores fictícios.
- `git commit`, `git push`, PR e remoção de worktree: **só com autorização explícita do usuário,
  pedida a cada vez**. O hook de pre-commit do graphify não pode ser pulado.

## 0. Branch

- [X] T000 Aplicar `/openspec-worktree`: confirmar a base `develop` e criar
  `worktrees/015-auth0-mgmt-token-cache` na branch `feature/015-auth0-mgmt-token-cache` a partir
  da `develop`. Se `specs/015-auth0-mgmt-token-cache/` não estiver commitada na `develop`, mover
  a pasta para a worktree. Criar na worktree `.specify/feature.json` com
  `{"feature_directory":"specs/015-auth0-mgmt-token-cache"}`

---

## Phase 1: Setup

- [X] T001 Rodar `npm install`, `npm run build` e `npm run test:unit` na worktree e anotar o
  resultado de partida (falhas pré-existentes são relatadas ao usuário)

---

## Phase 2: US1 - Reaproveitar a credencial válida (P1) 🎯 MVP

**Independent Test**: duas operações administrativas na mesma instância geram uma emissão.

- [X] T002 [US1] Criar `server/tests/management-token-cache.test.ts` com `fetch` simulado e
  `vi.useFakeTimers()`, cobrindo os cenários 1, 2, 3, 10 e 11 do `quickstart.md`; conferir que o
  resultado de sucesso tem somente `ok` e `token` e que o corpo `client_credentials` não mudou.
  Rodar e ver falhar nos cenários de reaproveitamento
- [X] T003 [US1] Criar `server/src/infrastructure/auth0/request-management-token.ts` movendo de
  `auth0.gateway.ts` o POST `/oauth/token` (mesmo corpo e fallback de client); devolve
  `{ ok: true, token, expiresInSeconds }` com `expires_in` bruto (`unknown`) ou
  `{ ok: false, status, errorBody }`
- [X] T004 [US1] Criar `server/src/infrastructure/auth0/management-token-cache.ts` com
  `ManagementTokenCache`: "`expiresAt = início do pedido + expires_in * 1000`; reaproveitar se
  `expiresAt - Date.now() >= 300_000`"; gravar "só com `token` não vazio e `expiresInSeconds`
  finito e `> 0`" (`expiresInSeconds` precisa ser `number`)
- [X] T005 [US1] Em `server/src/infrastructure/auth0/auth0.gateway.ts`, adicionar o cache como
  campo privado da instância e fazer `obtainManagementToken()` delegar a ele. Para o arquivo
  (hoje com 108 linhas) ficar com até 100, extrair também para
  `server/src/infrastructure/auth0/fetch-management-user.ts` o GET
  `/api/v2/users/{id}?fields=` repetido em `getUserEmailVerified` e `getUserMetadata`, sem mudar
  o comportamento (resposta não `ok` continua resultando em `null`)

---

## Phase 3: US2 - Pedidos simultâneos (P2)

**Independent Test**: 10 chamadas simultâneas geram uma emissão.

- [X] T006 [US2] Adicionar os cenários 4, 5 e 6 do `quickstart.md` em
  `server/tests/management-token-cache.test.ts` e ver falhar
- [X] T007 [US2] Em `management-token-cache.ts`, compartilhar a `Promise` em andamento
  (`pending`, "uma por vez; limpa ao terminar", via `finally`)

---

## Phase 4: US3 - Falhas e respostas incompletas (P3)

**Independent Test**: recusa seguida de sucesso; resposta sem validade não é reaproveitada.

- [X] T008 [US3] Adicionar os cenários 7, 8 e 9 do `quickstart.md`, incluindo validade não
  finita e `access_token` ausente ou vazio (resultado devolvido como hoje, sem guardar)
- [X] T009 [US3] Ajustar `management-token-cache.ts` para o que T008 apontar; se os testes já
  passarem com T004 e T007, registrar isso e não alterar o código
- [X] T010 Rodar `npm run build` e `npm run test:unit`; os testes existentes de `server/tests/`
  passam sem mudar expectativas

**Notas de execução**: baseline com 84 testes passando (core 51, elements 25, server 8). T009: os
testes de US3 passaram sem mudar o código. Testes divididos em `management-token-cache.test.ts`,
`management-token-failures.test.ts` e `management-token-fixtures.ts` (limite de 100 linhas).

### Commit do grupo de implementação (US1 a US3)

- [X] T011 Pedir autorização e então `git commit` + `git push`

---

## Phase 5: Polish, pré-PR e release

- [X] T012 Verificar o limite de 100 linhas nos arquivos de código criados ou alterados,
  ausência de `any`, ausência de log do token e nenhum export novo em `server/src/index.ts`
- [X] T013 Atualizar `README.md`: cabeçalho de versão e descrição do reaproveitamento do
  Management token (memória por instância, margem de 5 minutos, efeito em serverless; mudança de
  scopes ou revogação só vale após renovação ou reinício)
- [X] T014 Atualizar a branch a partir da `develop` e definir a versão **SemVer PATCH** sobre a
  versão dela (`0.7.0 → 0.7.1` se a `014` já estiver mergeada, senão `0.6.1 → 0.6.2`; qualquer
  outra versão: perguntar ao usuário). Aplicar com `/devops-security-agent-skills-semantic-versioning`
  em `package.json`, `packages/{core,tokens,elements,server}/package.json`,
  `playground/package.json`, dependências internas `@genovalv/*` (inclusive `peerDependencies`),
  cabeçalho do `README.md` e `package-lock.json` (via `npm install`); confirmar que não resta
  referência interna à versão anterior. Alinhar o número no título e no texto desta spec
- [X] T015 Rodar `npm run build`, `npm run test:coverage` e `npm run test:e2e`; empacotar
  `@genovalv/core` e `@genovalv/server` com `npm pack` em `dist/tarballs/`; rodar
  `graphify update .`

---

## Phase 6: Commit final e PR

- [ ] T016 Pedir autorização e então fazer o commit final + `git push` e criar o PR no GitHub via
  MCP do GitHub (se indisponível, perguntar antes de usar `gh`)
  (`source: feature/015-auth0-mgmt-token-cache`, `target: develop`)
- [ ] T017 Após o merge e com autorização, remover `worktrees/015-auth0-mgmt-token-cache` e
  atualizar `develop`

---

## Dependencies & Execution Order

```text
T000 -> T001 -> US1 -> US2 -> US3 -> commit -> Polish -> PR
```

Sequencial: US1, US2 e US3 editam o mesmo módulo e o mesmo arquivo de teste.

## Parallel Opportunities

Nenhuma relevante.

## Implementation Strategy

- **MVP**: T000 a T005 (US1). Só é publicado junto com US2 e US3.
- Atualização do `.vendor` no Admin fica fora desta change.
