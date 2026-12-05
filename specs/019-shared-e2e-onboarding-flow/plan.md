# Plan: E2E Onboarding Flow
- `docker-compose.e2e.yml` (Shareds) com build contexts `../FrontEnd/*`, `../Backend/genovalv.services.erp`.
- Auth0 simulator em container; apps com `AUTH0_MODE=simulator`.
- Postgres puro + migrations do ERP API.
- Testes em `e2e-flow/` + `playwright.flow.config.ts` (baseURL via edge-proxy).
- Estrutura (run 4): `pages/` (Page Objects), `fixtures.ts` (test.extend), `support/` (helpers/clientes), `simulator/` (Auth0 + verification.mjs), spec com 9 passos de negocio.
- Ciclo: executor cria -> executor testa e reporta -> executor corrige (commit/push/merge local em `bug/e2e-onboarding-flow`) -> repete.
