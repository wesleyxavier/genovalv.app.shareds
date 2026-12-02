# Tasks: 017-shared-session-email-verify-avatar (v0.9.0, MINOR)

**Input**: [spec.md](spec.md), [plan.md](plan.md), [data-model.md](data-model.md), [contrato](contracts/email-verification-contract.md)

**Tests**: obrigatórios (TDD, constitution IV). Escreva o teste, veja falhar e só então implemente.

## Regras para todas as tarefas

- Caminhos relativos à raiz da worktree. `core` = `packages/core`, `server` = `packages/server`, `elements` = `packages/elements`.
- TypeScript `strict`, sem `any`, até 100 linhas por arquivo de código-fonte (extrair antes de crescer).
- Sem segredo no Shared; `u` nunca em log; testes usam valores fictícios.
- Mudanças só aditivas: apps em 0.8.0 continuam funcionando.
- `git commit`, `git push`, PR e remoção de worktree: **só com autorização explícita do usuário, pedida a cada vez**. O hook de pre-commit do graphify não pode ser pulado.

## 0. Branch

- [X] T000 Aplicar `/openspec-worktree`: confirmar a base `develop` e criar `worktrees/017-shared-session-email-verify-avatar` na branch `feature/017-shared-session-email-verify-avatar` a partir da `develop`. Mover `specs/017-…/` para a worktree se não estiver commitada. Criar na worktree `.specify/feature.json` com `{"feature_directory":"specs/017-shared-session-email-verify-avatar"}`

## 1. Setup

- [X] T001 Rodar `npm install`, `npm run build` e `npm run test:unit` na worktree e anotar o resultado de partida (falhas pré-existentes são relatadas ao usuário)
- [ ] T002 Conferir com o usuário que **Allow Offline Access** está ativo na API do ERP (Entrega 0) antes do teste real (T040)
  - **Pendente:** confirmação do usuário (Allow Offline Access).

## 2. US1 - Erro `email_not_verified` e verificação por link (P1) 🎯 MVP

**Independent Test**: login com e-mail não confirmado devolve 403 `email_not_verified`; link válido confirma uma única vez.

- [X] T003 [US1] `core`: criar `is-trusted-verify-url.ts` com teste (HTTPS, domínio exato, caminho esperado; rejeita `http`, subdomínio parecido, `@`, porta, caminho diferente). Teste primeiro; cobertura 100%
- [X] T004 [US1] `core`: criar `iemail-verification-repository.ts` e `iresend-counter.ts` (contrato do `contracts/`), exportar no barrel
- [X] T005 [US1] `server`: teste do `PasswordLoginUseCase` para senha correta e e-mail não verificado → `403 email_not_verified`; senha errada → `401 Invalid credentials` (sem vazar existência). Ver falhar
- [X] T006 [US1] `server`: ajustar `password-login.usecase.ts` (extrair `evaluate-email-verified.ts` para ficar ≤ 100 linhas) e manter a consulta `getUserEmailVerified` até T041
- [X] T007 [US1] `server`: teste do `VerifyEmailUseCase`: sucesso; hash inexistente, usado, vazio e expirado → mesma recusa; `u` inválido sem efeito colateral; duas verificações simultâneas, só uma vence (`markVerified` falso); `u` ausente de logs e de mensagens de erro
- [X] T008 [US1] `server`: implementar `verify-email.usecase.ts` conforme `contracts/` (passos 1 a 5)
- [X] T009 [US1] `server`: helper de resposta com `Cache-Control: no-store` e `Referrer-Policy: no-referrer`, com teste, exportado para os apps
- [X] T010 [US1] Atualizar barrels (`core/src/index.ts`, `server/src/index.ts`) e a documentação do contrato

## 2.1 Commit grupo 2

- [X] T011 `git commit` (feat(server): email_not_verified e verificação de e-mail) e `git push` — **pedir autorização**

## 3. US2 - Reenvio limitado (P2)

**Independent Test**: dois reenvios em < 1 min geram um e-mail; 6º do dia não gera.

- [X] T012 [US2] `server`: teste do `ResendVerificationEmailUseCase`: dentro do limite emite novo hash e `expiresAt = +24 h`, pede o e-mail com o `client_id` do app; fora do limite, inexistente e já confirmado → mesma resposta, sem e-mail
- [X] T013 [US2] `server`: `infrastructure/auth0/request-verification-email.ts` (`POST /api/v2/jobs/verification-email` com `client_id`) e `requestVerificationEmail` no `Auth0Gateway`/`IAuth0Gateway`; teste com `fetch` simulado
- [X] T014 [US2] `server`: atualizar `user_metadata.email_verify_hash` no Auth0 ao reemitir; teste
- [X] T015 [US2] `server`: implementar `resend-verification-email.usecase.ts`

## 3.1 Commit grupo 3

- [X] T016 `git commit` (feat(server): reenvio limitado de verificação) e `git push` — **pedir autorização**

## 4. US3 - Sessão com refresh token e cookie criptografado (P2)

**Independent Test**: token vence, requisição renova sem novo login; cookie ilegível sem a chave.

- [X] T017 [US3] `core`: tipo `TokenSet` e extensão de `Auth0TokenExchangeResult` com `refreshToken` e `expiresIn`
- [X] T018 [US3] `server`: teste de `exchangeAuth0Token` devolvendo `refreshToken`/`expiresIn`; ajustar `exchange-auth0-token.ts`
- [X] T019 [US3] `server`: `jwe-token-cookie.gateway.ts` (JWE `dir` + `A256GCM` com `jose`): cifra/decifra `TokenSet`; teste (adulterado, outra chave, vencido → ausente)
- [ ] T020 [US3] `server`: `build-token-cookie-headers.ts` com divisão em até 3 cookies e remontagem; teste de medição com tokens de ~2,5 KB, ~4 KB e ~8 KB; falha explícita acima de 3 cookies
  - **Pendente (validado em 2026-12-02):** divisão em cookies existe, mas faltam a remontagem, a falha explícita acima de 3 cookies e o teste com tokens de ~4 KB e ~8 KB.
- [X] T021 [US3] `server`: `RefreshSessionUseCase` (renova com < 60 s, `Promise` compartilhada, `invalid_grant` encerra a sessão); teste de concorrência (2 chamadas, 1 renovação)
- [X] T022 [US3] `server`: login pede `offline_access` e guarda o `TokenSet`; teste que funciona **com e sem** CPF e segredo de setup nos tokens
- [ ] T023 [US3] `server`: `verify-app-setup-login.ts` busca o segredo nos metadados quando faltar só ele; teste
  - **Pendente (validado em 2026-12-02):** `verify-app-setup-login.ts` não foi alterado.

## 4.1 Commit grupo 4

- [X] T024 `git commit` (feat(server): sessão com refresh token e cookie criptografado) e `git push` — **pedir autorização**

## 5. US4 - Avatar padrão e recorte WebP (P3)

**Independent Test**: avatar sem foto mostra o desenho; recorte gera WebP 512×512.

- [ ] T025 [US4] `elements`: teste do `genova-avatar` sem foto mostra o SVG padrão e não as iniciais; foto removida volta ao padrão; SSR em Node sem erro
- [ ] T026 [US4] `elements`: criar `avatar.default.ts` (SVG inline, sem arquivo externo) e ajustar `avatar.template.ts` e estilos; manter `initials` como propriedade obsoleta
- [ ] T027 [US4] `elements`: teste do `genova-image-cropper`: saída `image/webp`, 512×512, a partir de JPG, PNG e WebP; imagem corrompida → erro traduzido
- [ ] T028 [US4] `elements`: ajustar `genova-image-cropper.ts` (`image/webp`, qualidade que mantenha < 2 MB) e `image-processing.ts`
- [ ] T029 [US4] Atualizar o `playground/` e o teste E2E (avatar padrão e recorte WebP, desktop `1280x800` e mobile `390x844`)
- [ ] T030 [US4] i18n: chaves novas em `pt-BR`, `en-US`, `es-ES` (`email_not_verified`, "Confirmando…", erro de recorte)

## 5.1 Commit grupo 5

- [ ] T031 `git commit` (feat(elements): avatar padrão e recorte WebP 512x512) e `git push` — **pedir autorização**

## 6. US5 - Teste real do Auth0 (P3)

- [ ] T040 [US5] `server/tests/real/`: usuário descartável, senha aleatória, `describe.skipIf(!process.env.AUTH0_REAL_TEST)`, limpeza em `afterAll`; valida o bloqueio por e-mail não verificado e o formato do erro do Auth0; sem credenciais → falha clara sem tocar no Auth0. Executar **uma vez** com o usuário
- [ ] T041 [US5] Com o resultado de T040 e **autorização do usuário**, remover a segunda chamada `getUserEmailVerified` (e o contrato correspondente) ou registrar por que ficou
- [ ] T042 [US5] Confirmar com o usuário o estado da Action de bloqueio (visto não bloqueando em 2026-12-01) e registrar no relatório

## 7. Build, documentação e versão

- [ ] T050 `elements` e `server`: script `clean` (remove `dist/`) antes de `vite build`; teste: build não deixa `.d.ts` órfãos (MemoryGraph `77f98b82`)
- [ ] T051 Rodar `npm run build`, `npm run test:unit`, `npm run test:coverage` (core 100%), `npm run test:e2e`
- [ ] T052 Atualizar `README.md`: sessão com refresh token, cookie `genova_tokens`, contrato de verificação, avatar padrão, WebP 512×512, teste real desligado por padrão, variáveis novas (`SESSION_ENCRYPTION_KEY`, `AUTH0_REAL_TEST`)
- [ ] T053 `graphify update .` na worktree (regra `graphify-update`)

## 7.1 Pré-PR

- [ ] T054 `git commit` final e `git push` — **pedir autorização**

## 8. Versão 0.9.0 (gitflow)

- [ ] T060 Pedir autorização e criar `release/0.9.0` a partir da `develop` (com a feature já mergeada); subir `version` para `0.9.0` em `core`, `tokens`, `elements`, `server` e raiz; `CHANGELOG` (skill `devops-security-agent-skills-semantic-versioning`)
- [ ] T061 Gerar os `.tgz` 0.9.0 (`npm pack`) de `core`, `elements`, `server` (e `tokens`) e conferir que não há arquivos órfãos
- [ ] T062 Merge em `main`, tag `v0.9.0`, back-merge em `develop` — **cada passo com autorização explícita**

## 9. PR

- [ ] T070 Commit final + push, criar PR via MCP (GitHub/Azure): `source: feature/017-shared-session-email-verify-avatar`, `target: develop` — **autorização explícita**
- [ ] T071 Após o merge, remover a worktree (`/openspec-worktree`)

## Dependências

- T003–T010 (US1) antes de T012–T015 (US2). US3 e US4 independem de US1/US2 e entre si.
- T040 depende de T002 e de US1. T041 só depois de T040.
- Entrega 2 (retirar CPF/segredo dos tokens) **só depois** de T062.
