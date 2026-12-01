# Implementation Plan: Sessão renovável, verificação de e-mail e avatar padrão (0.9.0)

**Branch**: `feature/017-shared-session-email-verify-avatar` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)

**Input**: [spec.md](spec.md); decisões em `New/decisoes-erp-meu-perfil-e-auth0.md` (§2.4, §3.2, §5.2, §5.3, §5.3.1, §5.5, §7, Entrega 1)

## Summary

Release **0.9.0** do `@genovalv/*` (MINOR: funcionalidade nova compatível). Três frentes independentes:

1. **`@genovalv/server`**: sessão com refresh token e cookie criptografado (JWE); erro `email_not_verified`; casos de uso de verificação e de reenvio com contratos de repositório; BFF busca o segredo de setup nos metadados.
2. **`@genovalv/elements`**: avatar padrão em SVG no lugar das iniciais; `genova-image-cropper` entrega WebP 512×512.
3. **Teste real, build e release**: teste real do Auth0 desligado por padrão; `dist/` limpo antes do `npm pack`; `.tgz` 0.9.0 e gitflow.

## Technical Context

**Language/Version**: TypeScript 5 `strict`, ES2022, sem `any`; arquivos de código-fonte com até 100 linhas

**Primary Dependencies**: `jose` (já usada no `JoseSessionTokenGateway`; JWE com `CompactEncrypt`/`compactDecrypt`, algoritmo `dir` + `A256GCM`), Lit 3 (elements), Vitest. **Nenhuma dependência nova.**

**Storage**: nenhum no Shared. Contagem do reenvio e busca/gravação pelo hash por **interfaces de repositório** implementadas por cada app

**Testing**: Vitest (`server` em `node`; `elements` com `happy-dom` e teste SSR em Node); TDD obrigatório; teste real em suíte separada, ligado por variável de ambiente

**Target Platform**: Node 20+ (BFF H3/Next/AnalogJS/Nuxt) e navegadores (elements)

**Project Type**: monorepo de pacotes npm (`packages/core`, `elements`, `server`, `tokens`)

**Performance Goals**: renovar token em no máximo 1 chamada ao Auth0 por vencimento por sessão; recorte gera arquivo < 2 MB

**Constraints**: SSR-safe; sem segredo no Shared; `u` jamais em log; cookies até ~4 KB; o BFF deve funcionar com e sem CPF/segredo nos tokens

**Scale/Scope**: 3 apps consumidores (Admin, ERP, FactoryFloor); só ERP e Admin usam verificação nesta entrega

## Constitution Check

| Princípio | Resultado |
| --- | --- |
| I. Pacotes híbridos | OK. Tipos e contratos puros em `core`; Node/Auth0/JWE em `server`; Lit em `elements`. `core` sem Node/DOM |
| II. Design System | OK. Avatar padrão segue `DESIGN.md` e `tokens`; sem cor fixa fora dos tokens |
| III. SSR-Safety | OK. Sem `window`/`document` no topo de módulo; registro via `registerCustomElement()` |
| IV. TDD, Clean Code, 100 linhas | OK. Teste antes do código; módulos pequenos (ver Project Structure). `auth0.gateway.ts` e `password-login.usecase.ts` já passam de 90 linhas: extrair antes de crescer |
| V. Governança | OK. Sem segredo no Shared; commit/push/PR só com autorização; worktree em `## 0. Branch` |
| VI. Nginx local | N/A (não muda o `edge/`) |

Reavaliar após o desenho (Fase 1): sem violações previstas.

## Decisões de desenho

1. **Cookie de tokens**: `genova_tokens` (nome configurável), `HttpOnly`, `SameSite=Lax`, `Secure` fora de dev, valor = JWE compacto (`dir` + `A256GCM`) de `{ accessToken, refreshToken, accessExpiresAt }`. Chave de 32 bytes por variável de ambiente do app (`SESSION_ENCRYPTION_KEY`), distinta da chave de assinatura do cookie de sessão. O cookie de sessão atual (JWT HS256) **continua** identificando a sessão.
2. **Limite de 4 KB**: medir em teste com tokens reais do Auth0 de dev. Se passar de ~3,5 KB, **dividir em até 3 cookies** (`genova_tokens.0..n`) com remontagem; a divisão fica atrás de uma função única para o app não conhecer o formato.
3. **Renovação**: no BFF, `RefreshSessionUseCase` renova quando faltarem menos de 60 s para `accessExpiresAt`. Duas requisições simultâneas na mesma instância compartilham a mesma `Promise` (mesmo padrão do `ManagementTokenCache`, spec `015`). Falha de renovação → sessão encerrada.
4. **`email_not_verified`**: `password-login.usecase.ts` passa a mapear o erro do Auth0 para 403 com `message: 'email_not_verified'`. Credencial errada continua `401 Invalid credentials`. A Action do Auth0 (§5.3) é quem devolve o código; o mapeamento reconhece o `error_description` configurado e, como apoio, `claims.email_verified === false`.
5. **Verificação**: `VerifyEmailUseCase` em `server`, sem H3. Entrada `{ hash, verifyUrl }`; dependências: `IEmailVerificationRepository` (contrato em `core`), `ClockPort`. Saída: `{ ok: true, redirectUrl }` ou `{ ok: false }` (resposta única de recusa). `isTrustedVerifyUrl(url, auth0Domain)` é função pura em `core`.
6. **Reenvio**: `ResendVerificationEmailUseCase` limita 1/min e 5/dia **pela interface** `IResendCounter` (cada app guarda no banco). Pede o e-mail por `Auth0Gateway.requestVerificationEmail(userId, clientId)` (`POST /api/v2/jobs/verification-email`) e pede ao repositório um novo hash e `email_verify_expires_at`. Resposta sempre igual.
7. **Segredo de setup**: `verifyAppSetupLogin` passa a tentar as claims e, se ausentes, buscar nos metadados (`getUserMetadata`) — já existe fallback para o caso de faltarem as três claims; ampliar para faltar só o segredo.
8. **Avatar**: SVG inline em `avatar.default.ts` (constante de template Lit), sem arquivo externo, `aria-hidden` quando houver nome; `initials` deixa de ser exibido (propriedade mantida por compatibilidade, marcada como obsoleta).
9. **Cropper**: `resolveMimeType: () => 'image/webp'`, saída 512×512, qualidade 0.85 (ajustável por teste para ficar < 2 MB); fallback de navegador sem WebP → erro traduzido (todos os alvos suportam WebP).
10. **Teste real**: `server/tests/real/` com `describe.skipIf(!process.env.AUTH0_REAL_TEST)`; credenciais do `.env.test`; usuário descartável com senha aleatória, removido em `afterAll`.
11. **Build**: script `clean` (`rimraf dist` via Node `fs.rmSync`) chamado antes de `vite build` em `elements` e `server`; sem dependência nova.

## Project Structure

### Documentation (this feature)

```text
specs/017-shared-session-email-verify-avatar/
├── spec.md
├── plan.md
├── data-model.md
├── contracts/
│   └── email-verification-contract.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
packages/core/src/
├── domain/server-auth/
│   ├── iemail-verification-repository.ts   # novo: contrato de repositório
│   ├── iresend-counter.ts                  # novo: contrato do limite de reenvio
│   ├── token-set.ts                        # novo: tipo TokenSet
│   └── iauth0-gateway.ts                   # + requestVerificationEmail, + refreshTokens
└── validation/is-trusted-verify-url.ts     # novo: função pura (HTTPS, domínio, caminho)

packages/server/src/
├── application/use-cases/auth/
│   ├── password-login.usecase.ts           # mapeia email_not_verified; guarda TokenSet
│   ├── refresh-session.usecase.ts          # novo
│   ├── verify-email.usecase.ts             # novo
│   └── resend-verification-email.usecase.ts# novo
├── infrastructure/auth0/
│   ├── exchange-auth0-token.ts             # devolve refresh_token
│   └── request-verification-email.ts       # novo
├── infrastructure/security/jwe-token-cookie.gateway.ts  # novo: JWE
└── infrastructure/http/build-token-cookie-headers.ts    # novo: 1..3 cookies

packages/elements/src/components/
├── data/avatar/avatar.default.ts           # novo: SVG padrão
├── data/avatar/avatar.template.ts          # usa o SVG
└── media/genova-image-cropper.ts           # image/webp 512x512

packages/server/tests/ , packages/elements/tests/ , packages/server/tests/real/
```

**Structure Decision**: tudo dentro dos pacotes existentes; nenhum pacote novo.

## Riscos

| Risco | Mitigação |
| --- | --- |
| Tokens > 4 KB | Medir; dividir em até 3 cookies (decisão 2) |
| Refresh token rotation do Auth0 (se habilitada) invalida o token em renovação concorrente | `Promise` compartilhada por sessão (decisão 3); tratar `invalid_grant` como sessão encerrada |
| Action do Auth0 não bloqueia login (visto em 2026-12-01) | Mapeamento reconhece também `email_verified === false` nas claims; teste real (US5) valida |
| `user_metadata` editável | Nenhum app pede o escopo; `u` sempre validado (FR-013, FR-020) |
| Quebrar apps 0.8.0 | Mudanças só aditivas; `initials` mantido; cookie de sessão atual intacto |

## Versionamento (gitflow)

`0.8.0` → **`0.9.0`** (MINOR). Branch `feature/017-…` a partir da `develop`; ao final, branch `release/0.9.0`, merge em `main`, tag `v0.9.0`, back-merge em `develop`. Gerar `.tgz` de `core`, `elements` e `server` (e `tokens` se mudar). Skill: `devops-security-agent-skills-semantic-versioning`.
