# Report run 1 — stack não sobe; Playwright não rodou

## Falhas
| ID | Repo | O quê | Onde | Por quê | Correção |
|---|---|---|---|---|---|
| F1 | FrontEnd/genovalv.app.admin | `npm install` 404 `@genovalv/core@^0.8.0` | Dockerfile:5, package.json:29-32, .vendor/ | server-0.8.0.tgz exige core ^0.8.0; core raiz é 0.9.0 → fallback registry privado | vendorar server 0.9.x ou `overrides` p/ core 0.9.0 tgz; `npm ci` |
| F2 | FrontEnd/genovalv.app.erp | `npm ci` ENOENT .vendor/genovalv-tokens-0.1.0.tgz | Dockerfile:3-4 | deps stage não copia `.vendor/` | `COPY .vendor ./.vendor` antes do `npm ci`; checar .dockerignore |
| F3 | Shareds | postgres healthy cedo; erp-migrate `connection refused` | docker-compose.e2e.yml:11 | pg_isready sem -h passa no socket unix durante init | `pg_isready -h 127.0.0.1`; restart on-failure nos migrate |
| F4 | Shareds | auth0-simulator `NoSSLError: no self signed certificate` | docker-compose.e2e.yml:16-24, e2e-flow/simulator/server.mjs:5 | simulator exige cert em /root/.simulacrum/certs; npm install a cada boot | gerar cert self-signed (SAN localhost, auth0-simulator); pré-instalar em imagem |

## Gaps
- G1: Admin sem signup público; só wizard `/setup` (POST /api/setup/initialize → /api/setup/complete). `confirmEmailSimulated` vai a `/auth/verify-email?simulated=1` sem token → "Link inválido". Após setup, empresa principal já existe → "lista vazia" provavelmente falsa.
- G2: `getByLabel` não funciona (web components genova-*). Setup passo1: `#comp-cnpj input, #comp-legal input, #comp-trade input, #comp-email input, #comp-segment, #comp-plan, #setup-next-user-btn`. Passo2: `#admin-name input, #admin-cpf input, #admin-password input, #admin-password-confirm input, #app-id input, #app-secret input, #setup-submit-btn`. Login: `#admin-email input, #admin-password input, #admin-submit-btn` (password grant). Nova empresa: data-testid `tab-company, company-cnpj, company-legal-name, company-email, company-plan, company-segment, btn-next, step-user, btn-back, btn-submit`. POST `/api/admin/companies`.
- G3: setup chama `signupDatabaseUser`; suporte do simulator a /dbconnections/signup e verification-email não verificado (F4).
- G4: ADMIN_INTERNAL_PRIVATE_KEY vazio; Admin assina ES256 (es256-service-token.signer.ts:13) mas ERP API (platform/auth/internal_jwt.go:18-66) aceita só Ed25519/RSA; lê INTERNAL_AUTH_PUBLIC_KEY (config.go:61); compose sem INTERNAL_AUTH_PUBLIC_KEY/AUTH0_DOMAIN/AUTH0_AUDIENCE.
- G5: env do ERP front não verificado; faltam healthchecks para gating do edge-proxy.
- G6: assert `/POST/` no log erp-api fraco; assert endpoint real + status (porta 8081).
