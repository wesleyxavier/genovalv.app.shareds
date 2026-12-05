# Tasks
## 0. Branch
- [x] Worktree `worktrees/bug-e2e-onboarding-flow` de `develop`
## 1. Infra E2E
- [x] `docker-compose.e2e.yml` + `docker-compose.e2e.apps.yml` + simulator (Dockerfile, certs, rules)
## 2. Teste Playwright (9 passos)
- [x] `e2e-flow/`, `playwright.flow.config.ts`, script `test:flow` (`e2e-flow/scripts/run-flow.mjs`)
## 2.1 Commit + push
- [x] feito (run 2)
## 3. Rodar e reportar
- [x] report-run-1.md, report-run-2.md, report-run-3.md, report-run-4.md
## 4. Corrigir (por repo afetado: branch bug/* + spec) e retestar ate verde
- [x] Admin (spec 025, 026, 027, 028), ERP front (spec 006); suite verde
## 4.1 Refatoracao POM + fixtures + helpers (run 4)
- [x] Page Objects `e2e-flow/pages/{admin,erp}`; fixtures `e2e-flow/fixtures.ts`; `support/`
- [x] Remover `networkidle` (hidratacao por elemento/estado)
- [x] Passo 1/2 real: simulator gera link de verificacao; teste abre e asserta sucesso
- [x] AGENTS.md (secao E2E/Playwright) e README
## 4.2 Commit + push (autorizado)
## 5. Pre-PR
- [x] README.md
- [x] versao semantica: 0.9.0 -> 0.10.0 (feat desde v0.9.0: treegrid, menus ERP/Admin; sem breaking)
## 6. PR final (autorizacao explicita)
