# Report run 4: POM + fixtures, sem networkidle, passo 1/2 com link de verificacao real

## Mudancas
- `e2e-flow/` refatorado para o hibrido da skill `playwright-best-practices`: Page Objects em `pages/{admin,erp}`, fixtures em `fixtures.ts` (`test.extend`: pages, `db`, `apiClient`, `auth0`, `emailVerification`, `masterSeed` com teardown), `support/` (helpers sem estado e clientes). `onboarding.spec.ts` (64 linhas): so os 9 passos, sem seletores, `fetch` ou SQL. Todos os arquivos <= 100 linhas, TS strict, sem `any`.
- Locators: web components `genova-*` usam `#id input` (excecao documentada); formulario de empresa usa `getByTestId`; demais getByText.
- `networkidle` removido: `expectAngularHydrated` (`ng.getComponent(app-root)`, build `dev`) e `expectReactHydrated` (`__reactProps$*`) via `expect.poll`, mais `toBeEditable`.
- Simulator (`simulator/verification.mjs`): `POST /api/v2/jobs/verification-email` gera `{user_metadata.app_url_callback}?h={email_verify_hash}&u={ticket}` (formato do Admin `/auth/verify-email` e de `@genovalv/server` 0.9.0); `GET /__test/verification-link?email=`; `GET /u/email-verification?ticket=` marca `email_verified=true`. Porta 4400 publicada so em `127.0.0.1`.
- Teste do passo 2: obtem o link, abre no browser, asserta `POST /api/auth/verify-email` = 200, redirect `/login`, sem `error-msg`, `admin.users.email_verified` + hash anulado; abre o ticket (A1) e asserta `email_verified=true` no simulator.
- Bug real no Admin (spec 028, `bug/e2e-verify-email-db`, merge local em develop): `ServerContainer` nao expunha `db`; `POST /api/auth/verify-email` dava 500 ("this query cannot be compiled to SQL") com link valido.

## Resultados
- `npm run test:flow`, 3 execucoes completas do estado limpo (`down` + volume postgres recriado + `--build`): 1 passed cada (~9s). Stack derrubada ao final.
- `--repeat-each=3` na mesma stack nao se aplica: o wizard `/setup` roda uma vez por banco. A repeticao foi feita com 3 execucoes completas (flakiness: 0/3).
- @genovalv/{core,elements,server,tokens} = 0.9.0 nas imagens `genova-e2e-admin` e `genova-e2e-erp-front` (verificado em `node_modules` dentro das imagens).

## Ainda e contorno / fixture
- G7 (`support/master-seed.ts`): master criado direto no simulator e DB `erp_front` semeado; o Admin nao provisiona o master no Auth0 nem a ERP API (develop) provisiona; passos 7-9 dependem disso.
- G8 (`support/email-verification.ts`): o Admin develop nao pede o e-mail de verificacao do admin criado no `/setup` (`management-api` ja cria `email_verified=true`). O fixture grava hash+expiracao em `admin.users`, metadados no Auth0 simulator e dispara o job. Link, tela `/auth/verify-email`, BFF e UPDATE no DB sao reais; o gatilho nao.
- Simulator Auth0 continua sendo stub (G3): signup, Management API, post-login rule e ticket sao nossos.
- Hidratacao Angular depende do build `dev` (`window.ng`); se o E2E passar a usar build de producao, trocar o sinal.
- ERP API no checkout `release/0.3.0` (nao develop), como no run 3.
