# Genova Shareds (`New/Shareds`)

Camada compartilhada multi-framework para os frontends **Admin** (`AnalogJS`), **ERP** (`Next.js`) e **FactoryFloor** (`Nuxt.js`), além do proxy de borda local (simulação Cloudflare).

## Pacotes (`v0.14.0`)

- **`@genovalv/core`** (`packages/core/`): TypeScript puro (SSR-safe, zero dependências de DOM/Node/framework) com `GENOVA_BRAND_NAME` (`'Genova Cloud'`), contratos puros de sessão/auth/repositórios base (`AppSetupContext`, `CreateManagementUserPayload`, `validateAppSetupMetadata`), normalização/validação (`email`, `password`, `mfaCode`, CPF/CNPJ/CEP e máscaras `formatCpf`, `formatCnpj`, `formatCep`, `isValidCep`), catálogo/resolução de módulos, `Money`, idempotência, `onExecutePostLogin`, `isTrustedVerifyUrl`, `IEmailVerificationRepository`, `IResendCounter`, `ClockPort`/`systemClock` e i18n padrão (`pt-BR`, `en-US`, `es-ES`).
- **`@genovalv/server`** (`packages/server/`): Pacote BFF/Node compartilhado **agnóstico de framework** (zero dependência de `h3`, Next ou Nuxt) com `Auth0Gateway` (suporte a `app_setup_id`, `app_setup_secret`, `environment` em `app_metadata` e `genova_admin` em `user_metadata`, além de `getUserMetadata`), `JoseSessionTokenGateway`, `NodeHashService`, cookies `HttpOnly`, `loadEnvFile`, casos de uso de autenticação (`ResolvePostLoginUseCase`, `PasswordLoginUseCase`, `OAuthCallbackUseCase`, `BackchannelLogoutUseCase`, com validação opcional `expectedAppSetup`) e novos casos de uso de verificação de email e sessão (`VerifyEmailUseCase`, `ResendVerificationEmailUseCase`, `RefreshSessionUseCase`, `evaluateEmailVerified`, `buildVerifyResponse`, `JweTokenCookieGateway`, `buildTokenCookieHeaders`, `TokenSet`).
- **`@genovalv/tokens`** (`packages/tokens/`): Variáveis CSS (`tokens.css`), mapeamento `@theme` para Tailwind CSS v4 (`tailwind.css`), paleta Etapa 1 (`#FAF7F0`, `#715faf`, `#E7E2D8`), fonte **`Plus Jakarta Sans`** e logos SVG da marca (`logo/*`).
- **`@genovalv/elements`** (`packages/elements/`): Catálogo UI/UX Etapa 1 com Web Components em Lit 3 (SSR-safe) com validação nativa de formulário (`formAssociated` + `ElementInternals` em `<genova-button>`, `<genova-input>`, `<genova-select>`, `<genova-textarea>`), `<genova-input type="search" inputmode="cpf|cnpj|cep">` (máscara em tempo real, bloqueio de não-dígitos/negativos e botão lupa `genova-search`), botões com `min-height: 34.5px; width: 100%;` e componentes de navegação/feedback/dados/auth.
- **`@genovalv/playground`** (`playground/`): **Storybook (`@storybook/web-components-vite`)** para catálogo interativo, documentação de stories de `@genovalv/elements` / `@genovalv/tokens` e alvo dos testes E2E com Playwright.

### Reaproveitamento do Management token (`Auth0Gateway`)

`obtainManagementToken()` guarda o token apenas em memória, por instância do gateway (spec `015-auth0-mgmt-token-cache`). Assinatura e configuração não mudaram.

- Reaproveita o token com 5 minutos ou mais de validade (`expires_in`); abaixo disso, emite outro. Chamadas simultâneas compartilham a mesma requisição.
- Recusas, falhas de rede e respostas sem `expires_in` válido não são guardadas.
- Em serverless (ex.: Vercel), cada instância ativa emite o próprio token. Crie o gateway uma vez por processo para aproveitar o cache.
- Mudança de scopes ou revogação no Auth0 só vale após a renovação do token ou o reinício/redeploy do app. Não há invalidação em `401`/`403`.

## Contrato shell ↔ remotes (v0.12.0)

`@genovalv/core` exporta o contrato entre o shell (ERP) e os remotes (web components e iframes): `GENOVA_REMOTE_ATTRIBUTES`, `GENOVA_REMOTE_EVENTS`, `GenovaRemoteContext`, `GenovaRemoteEventDetailMap`, `GenovaRemoteMessage`, `GenovaRemoteKind`, `GenovaRemoteTheme`, os guards `isGenovaRemoteMessage` / `isAllowedRemoteOrigin` / `isSafeRemotePath` e os helpers `genovaRemoteTagName` / `genovaRemoteEntryUrl` (+ `GENOVA_REMOTES_PREFIX`, `GENOVA_REMOTE_ENTRY_FILE`, `GENOVA_REMOTE_READY_TIMEOUT_MS`). `postMessage` só carrega eventos de UI, nunca token. Normativo: [docs/remote-contract.md](docs/remote-contract.md). O passo E2E "admin entra no ERP com tenant da matriz" está como `test.fixme` em `e2e-flow/admin-enters-erp.spec.ts`.

## Menu: Shareds só tem o contrato (v0.11.0)

- **BREAKING:** `@genovalv/core` não contém mais dados nem builders de menu de apps. Cada app (Admin, shell do ERP) monta o próprio menu.
- **Novo contrato:** `MenuItem { id; labelKey; route; icon?; children?; kind: 'internal' | 'web-component' | 'iframe'; basePath? }` e `MenuItemKind`. `AppHeaderNavItem`/`AppHeaderNavSubItem` (contrato visual do `<genova-app-header>`) não mudaram.
- **Migração (símbolo removido -> onde fica):**

| Removido de `@genovalv/core` | Agora |
| --- | --- |
| `ADMIN_MENU_ROUTES`, `AdminMenuRouteDef`, `AdminMenuSubRoute`, `buildAdminMenuItems`, `BuildAdminMenuOptions` | menu local do Admin (change `own-admin-menu`) |
| `ERP_MODULE_ROUTES`, `ErpModuleCode`, `ErpModuleRouteDefinition`, `ErpModuleSubRoute`, `buildErpMenuItems`, `BuildErpMenuOptions` | catálogo local do shell ERP (change `own-erp-menu`) |

- `BASE_MODULE_CATALOG` e `resolveEffectiveModules` continuam no core.
- Apps devem re-vendorar o `.tgz` gerado por `npm pack` desta versão (nunca `.tgz` antigo).
- Dependências internas `@genovalv/*` em `0.14.0` (peer de `@genovalv/server`: `^0.14.0`).

## Treegrid e E2E de onboarding (v0.10.0)

- **`<genova-table>` treegrid**: modo árvore via `TableRow.parentId`; `TableRowAction` ganha `title` e `hidden`; novo ícone `building-plus`.
- **E2E do onboarding** (spec 019): ver [seção abaixo](#e2e-do-fluxo-de-onboarding-spec-019).

## Sessão, verificação de e-mail e avatar (v0.9.0)

- **Sessão com refresh token (`genova_tokens`)**: `JweTokenCookieGateway` cifra `TokenSet` (`accessToken`, `refreshToken`, `expiresAt`) em JWE (`dir` + `A256GCM`) usando `SESSION_ENCRYPTION_KEY`, com divisão em até 3 cookies (`buildTokenCookieHeaders`) e renovação automática via `RefreshSessionUseCase` (< 60 s, `Promise` compartilhada, `invalid_grant` encerra sessão).
- **Verificação de e-mail**: `PasswordLoginUseCase` retorna `403 email_not_verified` quando não confirmado; `VerifyEmailUseCase` e `ResendVerificationEmailUseCase` implementam o contrato em `specs/017-shared-session-email-verify-avatar/contracts/email-verification-contract.md`, com `buildVerifyResponse` (`Cache-Control: no-store`, `Referrer-Policy: no-referrer`).
- **Avatar padrão e recorte WebP 512×512**: `<genova-avatar>` exibe SVG padrão inline (`avatar.default.ts`) quando sem foto (`initials` mantida como obsoleta); `<genova-image-cropper>` exporta `image/webp` 512×512 (< 2 MB).
- **Teste real do Auth0**: `packages/server/tests/real/auth0-real.test.ts` fica desligado por padrão; habilite com `AUTH0_REAL_TEST=true`.


## Tabela, paginação e avatar (v0.7.0)

Todos os componentes abaixo aceitam `locale` (`pt-BR` padrão, `en-US`, `es-ES`). Eventos usam
`bubbles: true, composed: true`. Contrato completo em
`specs/014-table-avatar-evolution/contracts/elements-contract.md`.

> **Atenção, mudança visual:** as iniciais do `<genova-avatar>` passaram de fundo lilás claro para
> **roxo sólido com texto branco**, inclusive nos usos atuais. Não exige mudança de código.

### `<genova-table>`

```ts
const table = document.querySelector('genova-table')!;
table.columns = [{ id: 'company', label: 'Empresa', sortable: true }, { id: 'status', label: 'Situação' }];
table.rows = [{
  id: 'a',
  label: 'Lavanderia A', // nome acessível da caixa de seleção
  cells: {
    company: { type: 'stacked', primary: 'Lavanderia A', secondary: 'exemplo-a' },
    status: { type: 'badge', label: 'Ativa', variant: 'success' },
  },
  actions: [{ id: 'edit', label: 'Editar', icon: 'edit' }],
}];
table.addEventListener('genova-row-action', (event) => console.log(event.detail)); // { rowId, actionId }
```

- **Células** (`TableCell`): `text` (com `muted`), `stacked`, `mono`, `badge`
  (`success | error | warning | neutral`), `buttons` ou uma `string`. Nunca há HTML arbitrário.
- **Propriedades:** `columns`, `rows`, `selectable`, `selectedIds`, `sort`,
  `state` (`ready | loading | error`), `empty-message`, `error-message`. Em Angular, React e Vue,
  passe `columns`, `rows`, `sort` e `selectedIds` como **propriedades**.
- **Eventos:** `genova-row-action`, `genova-sort-change` (`{ columnId, direction }`),
  `genova-selection-change` (`{ selectedIds }`, também quando linhas somem) e `genova-retry`.
- A tabela **não reordena** as linhas: o app ordena e devolve `rows`.
- `slot="footer"` recebe a paginação. Abaixo de 768 px, cada linha vira um cartão com rótulos.
- O formato antigo (`string[]` / `string[][]`) continua aceito. Células além do número de colunas
  são ignoradas; células ausentes aparecem vazias.

### `<genova-pagination>`

```html
<genova-pagination slot="footer" variant="compact" page="1" page-size="10" total-items="6">
</genova-pagination>
```

`variant="numbered"` (padrão) ou `compact` ("1–6 de 6", anterior e próxima). Evento inalterado:
`genova-page-change` (`{ page }`).

### `<genova-avatar>`

```ts
import type { PhotoCropResult } from '@genovalv/core';

// <genova-avatar editable size="72" name="Admin Demo"></genova-avatar>
avatar.addEventListener('genova-photo-crop', async (event) => {
  const { blob, fileName } = (event as CustomEvent<PhotoCropResult<Blob>>).detail;
  avatar.uploadState = 'uploading';
  try {
    avatar.src = await uploadDoSeuApp(blob, fileName, (percent) => { avatar.uploadProgress = percent; });
    avatar.uploadState = 'success';
  } catch {
    avatar.uploadState = 'error'; // a foto anterior é mantida
  }
});
```

- **Sem `editable`** o avatar é só de exibição, como antes.
- **Propriedades:** `name`, `src`, `size` (72, 36, 32, 24 ou outro; padrão 40), `initials`,
  `editable`, `loading`, `upload-state` (`idle | uploading | success | error`), `upload-progress`,
  `max-size-bytes` (padrão 5242880), `decorative`.
- **Eventos:** `genova-photo-crop`, `genova-photo-reject`
  (`invalid-type | file-too-large | multiple-files | unreadable`) e `genova-upload-settled`
  (3 s após o sucesso, quando o estado volta a `idle`).
- Aceita JPG, PNG e WebP. A saída é quadrada, com no máximo 512 × 512 px, sem ampliar; JPEG sai em
  JPEG e os demais em PNG.
- **O componente não envia nem armazena a imagem. A validação dele é só de conveniência: o app e o
  backend precisam validar o arquivo recebido** (tipo real, tamanho e conteúdo).

### `<genova-app-header>`

O botão do usuário agora usa o avatar de 36 px, com anéis para mouse em cima e menu aberto. Novo
atributo `user-avatar-src` (vazio mostra as iniciais, que ainda respeitam `user-initials`).


## Ações de linha, ícones, recorte e aviso (v0.8.0)

Mudança aditiva: tags, propriedades e eventos da 0.7.0 não mudam de nome. Contrato completo em
`specs/016-shared-profile-and-admin-data-ui/contracts/shared-elements-0.8.md`.

### Ações de linha do `<genova-table>`

- `variant: 'danger'` destaca uma ação destrutiva (`data-variant="danger"`).
- `disabled: true` usa `aria-disabled="true"` no lugar de `disabled`: o botão continua focável,
  é anunciado com o sufixo "(indisponível)" no idioma escolhido e não emite `genova-row-action`.
  Quem testava o atributo `disabled` nas ações de linha deve passar a testar `aria-disabled`.
  Os botões de célula (`TableCellButton`) não mudaram.

### `<genova-icon>`

Nomes novos: `edit`, `block`, `enable`, `delete`, `lock`, `camera`, `upload` e `chevron-right`.
Nome desconhecido desenha `info`. Com `label`, o SVG é uma imagem nomeada; sem `label`, fica
oculto para leitores de tela.

### `<genova-image-cropper>` (novo)

```ts
const cropper = document.querySelector('genova-image-cropper')!;
input.addEventListener('change', () => cropper.load(Array.from(input.files ?? [])));
cropper.addEventListener('genova-crop', (event) => {
  const { blob, fileName } = (event as CustomEvent<{ result: PhotoCropResult<Blob> }>).detail.result;
});
```

- **Propriedades:** `locale` (padrão `pt-BR`) e `maxSizeBytes` (padrão 5242880).
- **Método:** `load(files)`. Aceita um arquivo JPG, PNG ou WebP. O componente não tem seletor de
  arquivo: o app escolhe o arquivo e chama `load`.
- **Eventos:** `genova-crop` (`{ result }`), `genova-crop-cancel` e `genova-crop-reject`
  (`{ reason }`: `invalid-type`, `file-too-large`, `multiple-files` ou `unreadable`).
- **Saída:** sempre JPEG de 512 × 512 px; áreas menores são ampliadas.
- **Teclado:** setas movem a imagem em passos de 1/20 da área recortada; `+` ou `=` e `-` mudam o
  zoom em 0,1 (de 1 a 4).
- **A validação do componente é só de conveniência: o app e o backend precisam validar o arquivo.**

### `<genova-toast>`

Nova propriedade opcional `title`, exibida em destaque antes da mensagem, e `locale` para o rótulo
do botão de fechar.

## Verificação de email e sessão (v0.9.0)

Novo fluxo de verificação de email, reenvio limitado, renovação de sessão com cookie JWE e avatar padrão SVG. Contrato completo em
`specs/017-shared-session-email-verify-avatar/contracts/email-verification-contract.md`.

### `@genovalv/server` — novos exports

- **`IEmailVerificationRepository`** (`@genovalv/core`): contrato para persistência de hashes de verificação.
- **`IResendCounter`** (`@genovalv/core`): contrato para limite de reenvios (6/dia, 2/min).
- **`VerifyEmailUseCase`**: valida hash, expiração, URL de confiança e marca email como verificado.
- **`ResendVerificationEmailUseCase`**: reemite link com limite (2/min, 6/dia).
- **`RefreshSessionUseCase`**: renova sessão com `< 60s` de validade, `Promise` compartilhada.
- **`evaluateEmailVerified`**: extrai lógica de verificação de email dos claims Auth0 com fallback ao DB.
- **`buildVerifyResponse`**: helper de resposta com `Cache-Control: no-store` e `Referrer-Policy: no-referrer`.
- **`ClockPort` / `systemClock`**: port de tempo para testes determinísticos.
- **`TokenSet`**: tipo com `accessToken`, `refreshToken` (fallback `''`), `expiresIn`.
- **`JweTokenCookieGateway`**: criptografia JWE `dir` + `A256GCM` para cookies.
- **`buildTokenCookieHeaders`**: divisão em até 3 cookies (`genova_tokens`, `genova_refresh`, `genova_jwe`).

### Uso — Verificação de email

```ts
import { VerifyEmailUseCase, buildVerifyResponse, systemClock } from '@genovalv/server';

const uc = new VerifyEmailUseCase(emailVerificationRepo, systemClock);
const result = await uc.execute({
  hash: 'token-hash',
  verifyUrl: 'https://portal.genova.cloud/verify-email?u=https://app.genova.cloud',
});

const { body, headers } = buildVerifyResponse(
  result.ok,
  result.ok ? 'verified' : 'verify_failed',
  result.ok ? result.redirectUrl : undefined,
);
// headers: { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }
```

### Uso — Renovação de sessão

```ts
import { RefreshSessionUseCase, JweTokenCookieGateway, systemClock } from '@genovalv/server';

const gateway = new JweTokenCookieGateway(encryptionKey);
const uc = new RefreshSessionUseCase(auth0Gateway, gateway, systemClock);
const refreshed = await uc.execute({ refreshToken: 'existing-refresh-token' });
// refreshed.tokenSet: { accessToken, refreshToken, expiresIn }
```

### Cookies criptografados

`buildTokenCookieHeaders(tokenSet, encryptionKey)` retorna até 3 cookies:
- `genova_tokens` (accessToken, HttpOnly, Secure, SameSite=Lax)
- `genova_refresh` (refreshToken, HttpOnly, Secure, SameSite=Lax)
- `genova_jwe` (TokenSet cifrado em JWE dir+A256GCM)

Falha explícita se o total ultrapassar 3 cookies (~8 KB).

### Avatar padrão e recorte WebP

- `<genova-avatar>` sem foto mostra **SVG inline padrão** (silhueta), não mais iniciais.
- `<genova-image-cropper>` exporta **`image/webp` 512×512** (antes JPEG).
- i18n: `email_not_verified`, "Confirmando…", erro de recorte em `pt-BR`, `en-US`, `es-ES`.

### Teste real Auth0

Testes reais com Auth0 estão **desligados por padrão**. Para executar:

```bash
AUTH0_REAL_TEST=true npm run test --workspace=@genovalv/server -- --grep "real"
```

Requer credenciais descartáveis e limpeza automática em `afterAll`.

## Comandos

```powershell
cd New/Shareds
npm install
npm run build           # Compila core, tokens, elements e server (dist/ + .d.ts)
npm run test:unit       # Testes unitários e SSR/DOM (Vitest)
npm run test:coverage   # Cobertura 100% em @genovalv/core + testes do @genovalv/elements e @genovalv/server
npm run preview         # Sobe o Storybook em http://localhost:6006 (ou preview estático na 4173)
npm run test:e2e        # Testes E2E (Playwright desktop + mobile) sobre o playground
npm run test:edge       # Testes da borda local (Docker + Playwright): API, browser, resiliência
npm run test:edge:hmr   # HMR/WebSocket via borda
```

> Os testes que montam `<genova-table>` usam `jsdom` 31, que exige Node `^22.22.2`, `^24.15.0` ou `>=26`.

## Remotes no edge (v0.13.0)

O host `erp` roteia `https://erp.<domínio>/_remotes/<id>/` para o upstream de cada módulo (change `remotes-edge-routing`; `edge/nginx/templates/snippets/remotes.conf.template`, incluído no `server` do erp antes do `server-common`).

| Remote | Tipo | URL no edge | Variável de upstream | Porta interna (Dockerfile do módulo) |
| --- | --- | --- | --- | --- |
| `registrations` | web component | `/_remotes/registrations/` | `EDGE_UPSTREAM_REMOTE_REGISTRATIONS` | `80` |
| `finance` | web component | `/_remotes/finance/` | `EDGE_UPSTREAM_REMOTE_FINANCE` | `3105` |
| `factoryfloor` | web component | `/_remotes/factoryfloor/` | `EDGE_UPSTREAM_REMOTE_FACTORYFLOOR` | `3102` |
| `sales` | web component | `/_remotes/sales/` | `EDGE_UPSTREAM_REMOTE_SALES` | `3103` |
| `purchasinginventory` | web component | `/_remotes/purchasinginventory/` | `EDGE_UPSTREAM_REMOTE_PURCHASINGINVENTORY` | `80` |
| `fiscal` | web component | `/_remotes/fiscal/` | `EDGE_UPSTREAM_REMOTE_FISCAL` | `80` |
| `transport` | web component | `/_remotes/transport/` | `EDGE_UPSTREAM_REMOTE_TRANSPORT` | `80` |
| `hr` | web component | `/_remotes/hr/` | `EDGE_UPSTREAM_REMOTE_HR` | `80` |
| `dashboards` | iframe | `/_remotes/dashboards/` | `EDGE_UPSTREAM_REMOTE_DASHBOARDS` | `3001` |
| `reports` | iframe | `/_remotes/reports/` | `EDGE_UPSTREAM_REMOTE_REPORTS` | `3000` |

- O edge **remove o prefixo** `/_remotes/<id>/`: o upstream serve `remote-entry.js` (e assets) a partir da raiz.
- **Requisitos fora do edge (decisão 2026-12-07: edge remove o prefixo):** (1) a camada de roteamento de **produção** (ainda não definida) precisa fazer o mesmo rewrite `/_remotes/<id>/(.*)` -> `/$1`; (2) cada módulo deve buildar com caminho base `/_remotes/<id>/` (ex.: Vite `base`) para que chunks e assets sejam pedidos sob o prefixo, senão dão 404 na raiz do ERP.
- `remote-entry.js` sai com `Cache-Control: no-cache`; assets com extensão estática usam o `static-cache` do edge; `dashboards` e `reports` (iframe) recebem `Content-Security-Policy: frame-ancestors 'self'` (o edge não define `X-Frame-Options`).
- `/_remotes/<outro>/` responde `404` sem tocar upstream; remote parado ou sem DNS responde `502` (resolver dinâmico: o nginx sobe sem remotes e a falha de um não afeta os demais, nem o shell).
- API Fiscal: `/api/fiscal/*` -> `EDGE_UPSTREAM_FISCAL_API` (padrão `fiscal-api:80`), com `/api/fiscal/health` -> `/health`.
- Variáveis em `.env.example`; `edge/test.env` aponta os remotes para o `edge-origin-echo` (`hr` fica inexistente para o teste de 502). Testes: `edge/tests/remotes-routing.spec.ts` (`npm run test:edge`).
- **E2E:** `docker-compose.e2e.remotes.yml` (incluído por `docker-compose.e2e.yml`) builda os 10 remotes e a `fiscal-api` (contexto `E2E_REMOTE_<ID>_CONTEXT` / `E2E_FISCAL_API_CONTEXT`) com `healthcheck`; o `edge-proxy` depende de todos (`service_healthy`). Requer que cada módulo sirva `remote-entry.js` na raiz do container.

## E2E de todos os módulos: tour de rotas (v0.14.0)

`e2e-flow/route-tour.spec.ts` (change `all-modules-smoke`) loga e visita **todas as rotas existentes**: Admin (`/companies`, `/plans`, `/segments`, `/modules`, `/permissions`, `/users`), shell do ERP (`/`, `/profile`) e os 10 módulos (`e2e-flow/modules.data.ts`, paths em inglês). Por rota: remote montado (web component: `genova-ready` + custom element definido; iframe: `/_remotes/<id>/` no mesmo origin), `genova-*` internos atualizados (shadow DOM e iframes), **zero** `console.error`/`pageerror`/HTTP 4xx-5xx/request falha e **1 screenshot** em `playwright-report/tour/`.

| Comando | Modo |
| --- | --- |
| `npm run test:flow:tour` | headless (sobe a stack, roda `onboarding` e depois `tour`) |
| `npm run test:flow:tour:visual` | visual: Chromium com janela + `slowMo` 300 ms (`E2E_VISUAL=1`) |
| `npx playwright test -c playwright.flow.config.ts --project=selftest` | autoteste do `RouteProbe`, sem Docker |

- Projetos do `playwright.flow.config.ts`: `selftest`, `onboarding` e `tour` (depende de `onboarding`: usa o admin e o master criados lá; sessões salvas em `e2e-flow/.auth/`, ignorado pelo git).
- `ERP_ENABLED_REMOTES` do `erp-front` no compose E2E habilita os 10 módulos.
- **`test.fixme`:** `dashboards` e `reports` (iframe) até o shell do ERP ter host de iframe; "módulo desativado no plano" (sem fonte de plano no ERP). **Não são `fixme`** (falham de verdade): módulos que não servem `remote-entry.js` no caminho do edge.
- Remote quebrado: o teste aborta `/_remotes/finance/**` com `page.route` e confere erro isolado no slot com header e `/sales` seguindo abertos.

## Proxy de borda local (simulação Cloudflare)

> **Cloudflare em produção é opcional** (decisão de 2026-11-28, ver `New/README.md` §2 "Domínio, roteamento e hospedagem"). Este proxy local continua útil para validar TLS e o roteamento por host e caminho.
>
> **Simulação de desenvolvimento.** Não é equivalente funcional ao Cloudflare real: não há rede global, DDoS, Bot Management nem WAF gerenciado. Serve para validar o contrato de borda (HTTPS, headers `CF-*`, cache, rate limit e bloqueios básicos) antes do deploy.

Nginx em Docker (`edge/`, specs `002-cloudflare-edge-proxy` e `010-shared-cleanup-and-edge-proxy`), sem instalar Nginx/OpenSSL no host e sem serviço `postgres` no `docker-compose.yml`:

| Host local | Origem (padrão) |
| --- | --- |
| `https://playground.genova.localhost:3010` | `host.docker.internal:4173` |
| `https://admin.genova.localhost:3010` | `host.docker.internal:3103` |
| `https://erp.genova.localhost:3010` | `host.docker.internal:3101` |
| `https://factoryfloor.genova.localhost:3010` | `host.docker.internal:3102` |

`*.localhost` resolve para loopback nos navegadores modernos, sem editar o arquivo `hosts`.

```powershell
Copy-Item .env.example .env
docker compose up -d edge-proxy                 # gera o certificado (edge-certs-init) e sobe a borda na 3010
docker compose --profile playground up -d playground   # opcional: playground como origem em contêiner
```

O certificado é **autoassinado** (gerado em `C:\Docker-Volumes\genova\new-edge\certs`, fora do git): o navegador exibirá aviso. Remover a pasta `certs` e rodar `docker compose run --rm edge-certs-init` regenera.

**O que a borda faz**

- HTTP (`8080`) → HTTPS (`3010`, `301` preservando path e query).
- Injeta/sobrescreve `CF-Connecting-IP`, `CF-Ray`, `CF-IPCountry`, `CF-Visitor`, `X-Forwarded-For/Proto/Host` (valores `CF-*` forjados pelo cliente são descartados).
- Cache de estáticos (`X-Cache-Status` / `CF-Cache-Status`: `MISS`, `HIT`...); rotas dinâmicas nunca são cacheadas. O cache fica em `tmpfs` (bind mount do Windows quebra a validação de inode do Nginx).
- Rate limit por IP (`429`): padrão 100 r/s com burst 200 (`EDGE_RATE_LIMIT_RPS` / `EDGE_RATE_LIMIT_BURST`).
- WAF básico (`403` + `X-Edge-Rule`): métodos inválidos, `/.env`, `/.git`, path traversal, `wp-admin`, `phpmyadmin`, XSS/SQLi óbvios e user-agents de scanners (`sqlmap`, `nikto`, `masscan`, `nmap`). Traversal codificado (`..%2f`) é rejeitado com `400` pelo próprio parser do Nginx.
- WebSocket/HMR repassados (Vite/Next/Nuxt/Analog dev).

**Configuração** (`.env`): `EDGE_BASE_DOMAIN`, `EDGE_HTTP_PORT` (`8080`), `EDGE_HTTPS_PORT` (`3010`), `EDGE_UPSTREAM_PLAYGROUND|ADMIN|ERP|FACTORYFLOOR`, `EDGE_RATE_LIMIT_RPS|BURST`, `EDGE_CF_COUNTRY` (`BR`), `EDGE_CF_COLO` (`GRU`), `EDGE_CERT_DAYS`, `EDGE_DATA_DIR`. Contrato completo em `specs/002-cloudflare-edge-proxy/contracts/edge-contract.md`.

## E2E do fluxo de onboarding (spec 019)
`npm run test:flow`: gera chave ES256 de teste, sobe a stack Docker (`docker-compose.e2e.yml`, edge em `https://*.genova.localhost:3110`), roda Playwright (`playwright.flow.config.ts`), salva `playwright-report/flow-stack.log` e derruba a stack. `E2E_KEEP=1` mantem a stack. Detalhes: `specs/019-shared-e2e-onboarding-flow/`.

Estrutura (Page Object Model + fixtures + helpers, skill `playwright-best-practices`):
- `e2e-flow/onboarding.spec.ts`: so os 9 passos de negocio, sem seletores/fetch/SQL.
- `e2e-flow/pages/{admin,erp}/*.page.ts`: Page Objects. Web components `genova-*` usam `#id input` (excecao a `getByRole`/`getByLabel`).
- `e2e-flow/fixtures.ts`: `test.extend` (pages, `db`, `apiClient`, `auth0`, `emailVerification`, `masterSeed` com teardown).
- `e2e-flow/support/`: helpers sem estado e clientes (Postgres, Management API do simulator).
- `e2e-flow/simulator/`: Auth0 simulator; `POST /api/v2/jobs/verification-email` gera o link `{app_url_callback}?h=<hash>&u=<ticket>` lido em `GET /__test/verification-link` (porta 4400 so em loopback).
- Contornos ainda existentes: G7 (`masterSeed`: master no simulator + DB `erp_front`) e G8 (`emailVerification`: o Admin nao pede o e-mail do admin do `/setup`).
