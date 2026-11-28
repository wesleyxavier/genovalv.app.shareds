# Implementation Plan: Cache do token administrativo do Auth0

**Branch**: `feature/015-auth0-mgmt-token-cache` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/015-auth0-mgmt-token-cache/spec.md`

## Summary

`Auth0Gateway.obtainManagementToken()` passa a reaproveitar o Management token em memória, com
margem de renovação de 5 minutos e requisição compartilhada (single-flight). A lógica de cache e a
requisição ao `/oauth/token` saem do gateway para dois módulos novos em `@genovalv/server`. O
contrato `IAuth0Gateway` não muda. Decisões em [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript `strict`, ES2022, Node

**Primary Dependencies**: nenhuma nova (`fetch` injetado, já usado pelo gateway)

**Storage**: memória da instância; nada persistido

**Testing**: Vitest em ambiente `node` (`packages/server/tests/`), `vi.useFakeTimers()` para a validade

**Target Platform**: BFF Node dos apps, inclusive serverless (Vercel)

**Project Type**: biblioteca (monorepo `npm workspaces`)

**Performance Goals**: 1 emissão por instância dentro da validade (SC-001, SC-002)

**Constraints**: assinatura e formato de resultado inalterados; até 100 linhas por arquivo; sem `any`

**Scale/Scope**: 3 módulos novos, 1 gateway alterado, 1 arquivo de teste novo, bump PATCH

## Constitution Check

| Princípio | Resultado | Observação |
| --- | --- | --- |
| I. Pacotes e TS compartilhado | OK | Cache fica em `@genovalv/server`; `core` não muda |
| II. Design System | N/A | Sem UI |
| III. SSR-Safety | OK | Estado por instância, nada no escopo de módulo |
| IV. TDD, Clean Code, 100 linhas | OK | Testes antes; `auth0.gateway.ts` hoje tem 108 linhas e precisa terminar com até 100 |
| V. Governança e segurança | OK | `New/Shareds` continua sem persistir segredos ou tokens; o token fica só na memória do processo do app consumidor, sem log (FR-009) |
| VI. Borda local | N/A | Sem mudança na borda |

Reavaliação pós-design: sem violações.

## Project Structure

### Documentation (this feature)

```text
specs/015-auth0-mgmt-token-cache/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/management-token-contract.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
packages/server/
├── src/infrastructure/auth0/
│   ├── auth0.gateway.ts              # alterado: delega ao cache
│   ├── management-token-cache.ts     # novo: validade, margem, single-flight
│   ├── request-management-token.ts   # novo: POST /oauth/token (client_credentials)
│   └── fetch-management-user.ts      # novo: GET /api/v2/users/{id}?fields= (hoje duplicado)
└── tests/
    ├── management-token-cache.test.ts     # novo
    ├── management-token-failures.test.ts  # novo
    └── management-token-fixtures.ts       # novo
```

**Structure Decision**: módulos internos, sem export novo no `src/index.ts`. O cache é um campo
privado de `Auth0Gateway`; o construtor não muda.

## Versionamento e entrega

- PATCH sobre a versão da `develop` no início da implementação (`0.7.1` se a `014` já estiver
  mergeada, senão `0.6.2`).
- Se a `014` for mergeada depois da criação desta branch, atualizar a branch a partir da
  `develop` e refazer o cálculo da versão antes do PR.
- O Admin consome o novo `.tgz` em change própria no repositório dele.

## Complexity Tracking

Sem violações.
