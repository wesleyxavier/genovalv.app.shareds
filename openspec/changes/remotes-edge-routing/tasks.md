# Tasks

> **Autorização:** todo `git commit`, `git push` e criação de PR desta lista exige **autorização explícita do usuário** no momento da execução (`~/.agents/rules/authorization.md`). Estar neste `tasks.md` aprovado não substitui o "sim".
>
> **Dependência:** aplicar após `platform-remote-contract` (caminho `/_remotes/<id>/`). Ambiente 100% de testes.

## 0. Branch

- [x] 0.1 **Criar worktree `worktrees/feature-remotes-edge-routing` a partir de `develop`** (skill `openspec-worktree`)
  - **Comando:** `git fetch && git worktree add worktrees/feature-remotes-edge-routing -b feature/remotes-edge-routing origin/develop`
  - **Done:** branch `feature/remotes-edge-routing` criada.

---

## 1. Testes de roteamento do edge (TDD)

- [x] 1.1 **Criar `edge/tests/remotes-routing.spec.ts`** cobrindo UC-01..UC-03: 10 ids `200`, id desconhecido `404`, `no-cache` no `remote-entry.js`, iframes sem `X-Frame-Options: DENY`, `/api/fiscal/health`, `502` isolado de remote parado
  - **Done:** testes falham (locations inexistentes).
- [ ] 1.2 **Commit + push do grupo 1**
  - **Comando:** `git add edge/tests && git commit -m "test(edge): add remotes routing spec" && git push -u origin feature/remotes-edge-routing`

---

## 2. Edge proxy

- [x] 2.1 **Criar `edge/nginx/templates/30-remotes.conf.template`** (upstreams `EDGE_UPSTREAM_REMOTE_<ID>`, resolver dinâmico) e snippet de locations incluído no `server` do host `erp` em `20-vhosts.conf.template` (design Decisões 1–6)
  - **Done:** `nginx -t` ok no container do edge.
- [x] 2.2 **Atualizar `edge/test.env` e `.env.example`** com `EDGE_UPSTREAM_REMOTE_*` e `EDGE_UPSTREAM_FISCAL_API`
  - **Done:** sem segredos.
- [ ] 2.3 **Commit + push do grupo 2**
  - **Comando:** `git add edge .env.example && git commit -m "feat(edge): route /_remotes/<id>/ and fiscal api on erp host" && git push`

---

## 3. Compose E2E

- [x] 3.1 **Criar `docker-compose.e2e.remotes.yml`** com 10 serviços de remote + `fiscal-api`, build Docker, `healthcheck`, rede `e2e`, contextos `E2E_REMOTE_<ID>_CONTEXT` (design Decisões 7–8)
  - **Done:** `docker compose -f docker-compose.e2e.yml config` válido.
- [x] 3.2 **Atualizar `docker-compose.e2e.yml`**: `include` do novo arquivo; `edge-proxy` com `depends_on` `service_healthy` e variáveis `EDGE_UPSTREAM_*`
  - **Done:** UC-04 (cenário de `config`) satisfeito.
- [ ] 3.3 **Commit + push do grupo 3**
  - **Comando:** `git add docker-compose.e2e.yml docker-compose.e2e.remotes.yml && git commit -m "feat(e2e): add remotes and fiscal-api to e2e compose" && git push`

---

## 4. Testes

- [x] 4.1 **Rodar** `npm run test:edge`
  - **Done:** suíte do edge verde (incluindo `remotes-routing.spec.ts`).
- [ ] 4.2 **Rodar** `docker compose -f docker-compose.e2e.yml up -d --build --wait` (pendente: build dos 10 módulos e da API Fiscal; `config` válido)
  - **Done:** todos `healthy`.

---

## 5. Nova versão (semver)

- [x] 5.1 **Bump minor (0.13.0)** de todos os `@genovalv/*` sobre a versão vigente em `develop` no momento do merge, dependências internas e peer de `@genovalv/server`; atualizar `package-lock.json` (skill `devops-security-agent-skills-semantic-versioning`)
  - **Done:** versões alinhadas.
- [ ] 5.2 **Commit + push do grupo 5**
  - **Comando:** `git add -A package.json package-lock.json packages playground && git commit -m "chore(release): bump @genovalv/* minor" && git push`

---

## 6. Pre-PR

- [x] 6.1 **Atualizar `README.md`**: seção "Remotes no edge" (tabela de URLs, variáveis, como subir a stack, versão)
- [ ] 6.2 **`graphify update .`** na raiz do repo
- [ ] 6.3 **Commit + push**
  - **Comando:** `git add README.md graphify-out && git commit -m "docs: README remotes edge routing" && git push`

---

## 7. PR

- [ ] 7.1 **Commit final + push + criar PR** via MCP do GitHub ou `gh pr create --base develop --head feature/remotes-edge-routing`
  - Source: `feature/remotes-edge-routing` → Target: `develop`
  - **Done:** URL do PR retornada. Sem merge pelo agente.
