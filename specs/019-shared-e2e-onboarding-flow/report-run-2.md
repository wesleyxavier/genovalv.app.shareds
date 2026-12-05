# Report run 2: suite verde (`npm run test:flow`, 1 teste, ~9s apos build)

## Correcoes (F1-F4, G1-G6)
| ID | Repo / branch | O que mudou | Por que |
|---|---|---|---|
| F1 | Admin `bug/e2e-admin-docker-install` (spec 025) | `overrides: @genovalv/core -> $@genovalv/core` | peer `^0.8.0` do server tgz forcava 404 no registry |
| F2 | ERP front `bug/e2e-erp-docker-vendor` (spec 006) | `COPY .vendor`; integrity do lock; estagio `dev` | ENOENT/EINTEGRITY; `next build` exige `SESSION_SECRET` |
| F3 | Shareds | postgres do ERP (build context, 17-alpine) com `pg_isready -h 127.0.0.1`; `restart: on-failure` no erp-migrate | healthy cedo via socket unix; bind mount de init falha no Windows |
| F4 | Shareds | `e2e-flow/simulator/Dockerfile`: deps + cert self-signed (SAN localhost, auth0-simulator) em `~/.simulacrum/certs` | simulator exige cert; sem `npm install` por boot |
| G1 | Shareds | step 1 usa `/setup`; A1 ajustado; lista inclui matriz | decisoes do usuario |
| G2 | Shareds | seletores `#comp-*`, `#admin-*`, `#app-*`, `data-testid` | web components |
| G3 | Shareds | simulator estendido (signup, `/api/v2/*`, password-realm, claims via rule) | pacote nao implementa |
| G4 | Shareds | ver spec.md (sem mudanca no ERP; chave ES256 de teste efemera) | ERP develop nao usa InternalJWTVerifier |
| G5 | Shareds | healthcheck no erp-front; edge-proxy depende dele | gating |
| G6 | Shareds | assert POST `/api/admin/companies` + `admin.companies` (psql) | endpoint real |

## Bugs novos achados e corrigidos
- Admin `bug/e2e-admin-build-fixes` (spec 026): core vendorado defasado (sem `buildAdminMenuItems`); `provision.post.ts` com import inexistente; `users` sem schema (`admin.users`) derrubava a sessao apos login.
- Shareds: `NODE_TLS`/porta 3010 em uso -> edge E2E em 3110; volume do Postgres recriado a cada run (o `/setup` so roda 1 vez).

## Gap aberto (G7, nao e bug de teste)
Master nao chega ao ERP: Admin nao liga `ClientAccountProvisioner`, `/provision` e stub, ERP API develop sem `/internal/v1/provisioning`, front ERP usa DB legado `erp.*`. Passos 7-9 usam fixture (`seed-master.ts`).

## Consumo das mudancas
Compose usa os contextos `New/FrontEnd/*` e `New/Backend/*` (checkouts locais, develop ja mergeada para Admin e ERP front; ERP API sem mudancas, checkout em `release/0.3.0`). Overrides: `E2E_ADMIN_CONTEXT`, `E2E_ERP_FRONT_CONTEXT`, `E2E_ERP_API_CONTEXT`.
