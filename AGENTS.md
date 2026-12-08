# AGENTS.md — `New/Shareds` (`@genovalv/shareds`)

Instruções operacionais para agentes atuando na camada compartilhada multi-framework da plataforma Genova (`Admin` AnalogJS, `ERP` Next.js e `FactoryFloor` Nuxt.js).

## ⛔ REGRA ABSOLUTA DE TRIAGEM E DESENVOLVIMENTO

**NUNCA dê `commit`, `push` ou `PR` sem autorização explícita do usuário.**
**NUNCA implemente código de aplicação dentro da pasta base global `GenovaIA`.**
**NUNCA implemente código ser criar fluxo do speckit.**

## Build & Test

Executar a partir de `New/Shareds/`:

- **Instalar dependências:** `npm install`
- **Build completo (ESM + `.d.ts`):** `npm run build`
- **Testes unitários e DOM/SSR:** `npm run test:unit`
- **Gate de cobertura (100% obrigatório no `core`):** `npm run test:coverage`
- **Playground visual (Vite):** `npm run preview` (`http://localhost:4173`)
- **Testes E2E (Playwright desktop `1280x800` + mobile `390x844`):** `npm run test:e2e`
- **Testes da borda local (Docker obrigatório; sobe/derruba `edge-proxy`, `edge-origin-echo`, `playground`):** `npm run test:edge` e `npm run test:edge:hmr`. `KEEP_EDGE=1` mantém os contêineres após a suíte.

> No Windows PowerShell 5.1, encadeie comandos dependentes com `; if ($LASTEXITCODE -eq 0) { ... }` em vez de `&&`.

## Workflow & Governance

- Este workspace usa **Spec Kit** (`.specify/` e `specs/{NNN-nome}/`). Leia `.specify/memory/constitution.md` antes de alterações arquiteturais.
- **Branch & Worktree (`/openspec-worktree`):** toda nova feature/change deve seguir o fluxo da skill `/openspec-worktree` — iniciar o `tasks.md` com `## 0. Branch`, criar a worktree em `worktrees/{branch}` a partir da `develop`, validar a branch base antes de codificar e remover a worktree após o merge.
- **Autorização obrigatória:** nunca execute `git commit`, `git push` ou crie PR sem confirmação explícita do usuário.
- Toda nova feature ou mudança de contrato exige atualização de `spec.md`, `plan.md`, `tasks.md` e `README.md`.
- **Versionamo versionamento deve seguir o padrão do gitflow, com branches de feature, develop, release e hotfix. skill referente devops-security-agent-skills-semantic-versioning finalizar a etapa de especificação. Ao criar as tasks de spec ao final incluir nova versão nas tarefas**

## Architecture & Package Boundaries

Monorepo `npm workspaces` (`packages/*` e `playground`):

- **`@genovalv/core` (`packages/core/`)**: TypeScript puro, zero dependências de DOM/browser/Node/framework. Contém tipos, contratos de auth/repositórios base, `DEFAULT_LOGIN_CONTEXT`, normalização/validação (`email`, `password`, `mfaCode`), `onExecutePostLogin` e i18n (`pt-BR`, `en-US`, `es-ES` com fallback para `pt-BR`).
- **`@genovalv/tokens` (`packages/tokens/`)**: CSS Custom Properties (`src/tokens.css`), mapeamento `@theme` Tailwind v4 (`src/tailwind.css`) e classes utilitárias para `<input>` / `<label>` / checkbox nativos alinhados ao `DESIGN.md`.
- **`@genovalv/elements` (`packages/elements/`)**: Web Components em **Lit 3** (`<genova-auth-shell>`, `<genova-header>`, `<genova-footer>`, `<genova-auth-card>`, `<genova-action-button>`, `<genova-alert-banner>`, `<genova-mfa-selector>`, `<genova-locale-selector>`, `<genova-input>`, `<genova-checkbox>`).
- **`@genovalv/server` (`packages/server/`)**: Camada BFF/Node compartilhada (Auth0 Gateway/HTTP helpers, `JoseSessionTokenGateway`, `NodeHashService`, cookies `HttpOnly`, `loadEnvFile` e casos de uso de auth). **Nunca** importar `@genovalv/server` em código client/browser nem incluir secrets hardcoded ou regras/migrations específicas de um único app (`Admin`, `ERP`, `FactoryFloor`).
- **`edge/` (proxy de borda local, specs `002` & `010`):** Nginx em Docker simulando Cloudflare (`edge/nginx/templates/*.template` via `envsubst`, `edge/certs-init/`, `edge/origin-echo/`, testes em `edge/tests/` com `playwright.edge.config.ts`). Não há serviço `postgres` no `docker-compose.yml` de `New/Shareds`. Não é pacote npm. O host `erp` também roteia `/_remotes/<id>/` (10 módulos) e `/api/fiscal/` (`snippets/remotes.conf.template`; variáveis `EDGE_UPSTREAM_REMOTE_<ID>`, `EDGE_UPSTREAM_FISCAL_API`; `docker-compose.e2e.remotes.yml`). Em produção a Cloudflare é opcional (`New/README.md` §2 "Domínio, roteamento e hospedagem"); o proxy local segue valendo para TLS e roteamento por host e caminho.
- **`@genovalv/playground` (`playground/`)**: Sandbox Vite e alvo dos testes E2E do Playwright. Na tela inicial (`/`), o MFA fica oculto por padrão (`mfaMode = 'hidden'`); use `?mfaMode=required` ou `?mfaMode=optional` para testá-lo.

## Conventions

- **TypeScript:** `strict: true`, `ES2022`, named exports nos barrels (`src/index.ts`), `<= 100` linhas/arquivo. Proibido `any`.
- **Web Components de Formulário:** `<genova-input>` e `<genova-checkbox>` usam `static formAssociated = true` (`ElementInternals` com guarda segura para Node/jsdom/happy-dom) e emitem `genova-input` / `genova-change`. `<genova-locale-selector>` emite `genova-locale-change`.
- **Empacotamento local:** `@genovalv/core`, `@genovalv/elements` e `@genovalv/server` compilam para bundle ESM único (`dist/index.js` + `.d.ts`) via Vite, podendo ser empacotados com `npm pack` para consumo em `.vendor/*.tgz` nos apps.
- **SSR-Safety:** todo registro de custom element deve passar por `registerCustomElement()` (`typeof window !== 'undefined' && typeof customElements !== 'undefined'`). Imports de `@genovalv/core` e `@genovalv/elements` não podem falhar em Node puro.
- **Web Components (Lit 3):**
  - Eventos customizados devem usar `{ bubbles: true, composed: true }` para atravessar Shadow DOM.
  - Sempre inclua `:host([hidden]) { display: none; }` quando `:host` definir `display`.
  - Use `slot` explícitos para composição (`genova-auth-shell` encaminha `slot="actions"` para `genova-header`).
- **i18n:** todo texto visível ao usuário deve usar chaves de `LOGIN_TRANSLATIONS` via `createTranslator(locale)`. Nunca hardcode textos fixos sem suporte a `pt-BR`, `en-US` e `es-ES`.
- **Contexto externo:** `brandName`, `brandSuffix`, `portalTitle`, `portalSubtitle`, `supportLinks` e `footerLinks` aceitam sobrescrita via atributos/props usando `DEFAULT_LOGIN_CONTEXT` apenas como fallback.

## Testing

- **TDD obrigatório:** escreva/atualize testes antes da implementação.
- **`@genovalv/core`:** `Vitest` em ambiente `node` com threshold estrito de **100%** (`lines`, `functions`, `branches`, `statements`).
- **`@genovalv/elements`:** `Vitest` com `happy-dom` para Shadow DOM/eventos + teste SSR em Node (`@vitest-environment node`).
- **`@genovalv/server`:** `Vitest` em ambiente `node` cobrindo gateways Auth0/Jose/NodeHash, cookies, guards H3, casos de uso e controllers H3.
- **`playground/`:** testes E2E Playwright cobrindo `chromium-desktop` e `chromium-mobile` (incluindo overflow horizontal, navegação por teclado, i18n ao vivo e estados de erro/sucesso).

## E2E / Playwright

- Ao escrever ou alterar testes Playwright (`playground/`, `e2e-flow/`), carregue e siga a skill `playwright-best-practices` (`.agents/skills/playwright-best-practices`).
- Padrão híbrido (Page Object Model + fixtures + helpers) em `e2e-flow/`:
  - `pages/<app>/*.page.ts`: Page Objects (ações de negócio; locators como propriedades `readonly`).
  - `fixtures.ts`: `test.extend` injeta pages e recursos com ciclo de vida (`db`, `apiClient`, simulator Auth0, `masterSeed` com teardown).
  - `support/`: utilitários sem estado e clientes (`helpers.ts`, `db.ts`, `auth0-simulator.ts`).
- Tour de rotas: `route-tour.spec.ts` + `modules.data.ts` (espelha o catálogo do ERP; ao mudar rotas de módulo/Admin, atualizar os dois) + `support/route-probe.ts`. Modos: headless (`npm run test:flow:tour`) e visual (`test:flow:tour:visual`: headed + slowMo 300). Projetos: `selftest`, `onboarding`, `tour`.
- Regra: o `*.spec.ts` não contém seletores, `fetch` nem SQL; só passos de negócio via pages/fixtures.
- Web components `genova-*`: o `<input>` real fica no host; `#id input` é a exceção documentada a `getByRole`/`getByLabel`. Fora disso, siga a prioridade de `core/locators.md`.
- Sem `waitForLoadState('networkidle')`: espere elemento/estado (hidratação, `expect(...)` web-first).

## Do NOT

- Não coloque dados de menu, rotas ou builders de menu de apps no `@genovalv/core`: o Shareds só exporta o contrato `MenuItem`/`MenuItemKind` e os tipos visuais `AppHeaderNav*`. Cada app (Admin, shell ERP) é dono do seu menu.
- Contrato shell ↔ remotes (atributos, eventos, `postMessage` só de UI, sem token) vive no core (`remote-contract.*`, `remote-message.helpers`) e em `docs/remote-contract.md`; mudar o contrato exige atualizar os dois, o README e bump de versão.
- Não adicione dependências de React, Vue, Angular, Next.js, Nuxt ou AnalogJS dentro de `New/Shareds/`.
- Não acesse `window`, `document` ou `customElements` no escopo top-level de módulos.
- Não duplique regras de validação, sanitização ou dicionários i18n fora de `@genovalv/core`.
- Não coloque chamadas HTTP, tokens Auth0 ou módulos Node/H3 dentro de `@genovalv/core`, `@genovalv/elements` ou `@genovalv/tokens` (use `@genovalv/server` apenas para lógica BFF compartilhada, sem secrets hardcoded e sem schema/regras exclusivas de um app).
- Não edite arquivos gerados em `dist/`, `test-results/` ou `playwright-report/`.
- Não instale Nginx/OpenSSL/mkcert no host nem versione certificados/chaves (`*.pem`, `*.key`, `*.crt`) nem credenciais do Cloudflare.
- Não monte o cache do Nginx em bind mount do Windows (sempre MISS); mantenha em `tmpfs`.


## Qualidade de Código

- Ao implementar ou revisar código (specs/tasks), carregue e siga a skill `clean-code` (`~/.gemini/config/skills/clean-code/SKILL.md` ou `.agents/skills/clean-code/SKILL.md`).

## Documentação obrigatória a cada feature ou correção

- **Obrigatório** em toda feature ou bug fix: atualizar, no mesmo change, `README.md` (comportamento, comandos, rotas) e este `AGENTS.md` (invariantes, rotas/contratos novos, estrutura de testes). Sem isso a task não está concluída.
- Rotas de menu/frontend e API pertencem a cada app (Admin, shell do ERP, módulos), nunca ao Shareds (que fica genérico: UI, tokens e contrato `MenuItem`). Registrar rotas novas no README do repo dono.
- Gravar decisão/achado no MemoryGraph (`project:genovalv-app-shareds`).
- Checklist pré-PR (`tasks.md`): README + AGENTS.md atualizados.
