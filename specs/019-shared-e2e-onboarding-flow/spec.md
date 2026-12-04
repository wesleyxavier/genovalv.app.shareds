# Feature Specification: E2E Onboarding Flow (Admin -> Empresa -> Master)

**Feature Branch**: `bug/e2e-onboarding-flow` (base de correções)
**Status**: Draft
**Input**: E2E Playwright em `New/Shareds`, 100% Docker local, sem Auth0 real e sem Supabase, atrás do `edge-proxy`.

## Decisões (confirmadas pelo usuário)
- Auth0: modo `AUTH0_MODE=simulator` já existente nos apps (`@simulacrum/auth0-simulator`), executado em container; sem mudança de código de produção se possível.
- Supabase: substituído por Postgres puro (`postgres:15` do compose Shareds).
- A1: no teste, confirmação de e-mail redireciona para página qualquer; em produção, página de confirmação do Auth0.
- Item 5: validar apenas a chamada HTTP (POST de cadastro de empresa) recebida pela ERP API.
- Falhas descobertas viram correções em branch `bug/*` + spec por projeto afetado, retestando na branch-base.

## User Scenarios & Testing

### User Story 1 - Admin se cadastra e confirma e-mail (P1)
**Acceptance**: 1) Admin preenche cadastro; 2) tela redireciona para A1; 3) confirmação simulada marca e-mail verificado.

### User Story 2 - Admin loga e navega menus existentes (P1)
**Acceptance**: login ok; "Meu perfil" abre; listagem de empresas aparece vazia.

### User Story 3 - Admin cadastra empresa + usuário master (P1)
**Acceptance**: formulário de nova empresa abre; submit envia POST à ERP API (assert HTTP); empresa listada.

### User Story 4 - Master acessa ERP frontend (P2)
**Acceptance**: admin desloga; master loga; acessa ERP frontend (dashboard ainda inexistente); desloga.

## Requirements
- **FR-001**: Stack E2E sobe só via Docker (`docker-compose.e2e.yml`): postgres, simulator Auth0, Admin, ERP front, ERP API, edge-proxy.
- **FR-002**: Zero chamada a Auth0 real/Supabase; segredos reais jamais usados.
- **FR-003**: Teste Playwright cobre os 9 passos do fluxo em ordem.
- **FR-004**: Falha gera relatório: o quê, onde, por quê.
- **FR-005**: Volumes em `C:\Docker-Volumes\genova\...`.

## Success Criteria
- **SC-001**: Suíte completa passa do zero com um comando.
- **SC-002**: Nenhum tráfego sai para domínios Auth0/Supabase reais.

## Assumptions
- Admin tem tela de cadastro (senão: bug -> spec no repo Admin).
- Dashboard app inexistente; ERP frontend serve como destino do master.

## Decisoes da correcao (run 2)
- Step 1 = wizard `/setup` do Admin (sem tela nova). Email da empresa = email do admin (login). Credenciais de setup = `APP_SETUP_ID/SECRET` do compose.
- A1: `confirmEmailSimulated` visita `/auth/verify-email?simulated=1` (exige token real; no teste so garante pagina < 500).
- Lista de empresas: apos `/setup` a empresa principal existe; asserção ajustada (matriz visivel, empresa nova ausente).
- G2: seletores `#id input` / `data-testid` no lugar de `getByLabel`.
- G4 (ES256 x EdDSA/RSA): a ERP API de develop NAO liga `InternalJWTVerifier` (so valida JWKS Auth0; sem `AUTH0_DOMAIN` responde 401 fail-closed) e nao tem a rota `/internal/v1/provisioning`. Menor mudanca segura: nenhuma no codigo; o teste gera par ES256 efemero (`e2e-flow/scripts/prepare-env.mjs` -> `e2e-flow/.keys/`, gitignored) para o Admin conseguir assinar. Nada de chave commitada.
- G6: assert de `POST /api/admin/companies` (status < 300) + linha em `admin.companies` via psql no container postgres.
- G3: o `@simulacrum/auth0-simulator` nao tem `/dbconnections/signup`, Management API nem grant password-realm, nem claims do Post-Login Action: `e2e-flow/simulator/server.mjs` e `rules/post-login.js` implementam o necessario.
- Portas: edge do E2E em `3110` (3010 e do edge de dev em uso). `E2E_*_CONTEXT` permitem apontar builds para worktrees.
- Gap G7 (fixture): master nao e criado no Auth0 pelo Admin, a ERP API nao provisiona e o front ERP le um DB legado `erp.*`; `e2e-flow/seed-master.ts` semeia isso (DB `erp_front`) para validar passos 7-9.
