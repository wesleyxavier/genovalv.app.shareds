# Implementation Plan: Evolução da tabela de listagem e do avatar com foto

**Branch**: `014-table-avatar-evolution` | **Date**: 2026-11-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/014-table-avatar-evolution/spec.md`

## Summary

Evoluir `genova-table`, `genova-pagination`, `genova-avatar` e o botão de usuário do
`genova-app-header`, com compatibilidade de API. Células ricas por modelo declarativo, regras em
funções puras no core, recorte com canvas nativo em um diálogo interno, textos nos três idiomas
e versão 0.7.0. Decisões em [research.md](research.md).

## Technical Context

**Language/Version**: TypeScript `strict`, ES2022

**Primary Dependencies**: Lit 3; nenhuma dependência nova de execução (`jsdom` só para testes, R12)

**Storage**: N/A

**Testing**: Vitest (core em `node`, 100%; elements em `happy-dom` e SSR em Node); Playwright
sobre o Storybook em 1280×800 e 390×844

**Target Platform**: navegadores dos portais AnalogJS, Next.js e Nuxt, com SSR

**Project Type**: biblioteca de Web Components em monorepo `npm workspaces`

**Performance Goals**: nenhuma meta numérica na spec; paginação de dados fica no app

**Constraints**: SSR-safe; até 100 linhas por arquivo de código; sem HTTP em core e elements;
sem `any`

**Scale/Scope**: 4 componentes evoluídos, 1 elemento interno, 3 idiomas

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Antes | Depois do design | Observação |
| --- | --- | --- | --- |
| I. Pacotes | Passa | Passa | tipos e regras no core; DOM e canvas só em elements |
| II. Design System | Ressalva | Ressalva | `DESIGN.md` e `design/` não localizados (R11) |
| III. SSR-Safety | Passa | Passa | canvas, timers e `dialog` só em eventos ou ciclo no cliente |
| IV. TDD e 100 linhas | Passa | Passa | testes primeiro; dividir os dois `index.ts` tocados (hoje 109) |
| V. Segurança | Passa | Passa | sem tokens nem envio; células sem HTML arbitrário |
| VI. Borda local | N/A | N/A | não altera `edge/` |

A ressalva do princípio II usa `tokens.css` e as imagens de referência, e depende da sua
aprovação junto com este plano.

## Project Structure

### Documentation (this feature)

```text
specs/014-table-avatar-evolution/
├── spec.md, plan.md, research.md, data-model.md, quickstart.md
├── contracts/elements-contract.md
├── checklists/requirements.md
├── design/                       # imagens de referência
└── tasks.md                      # gerado por /speckit-tasks
```

### Source Code (repository root)

```text
packages/core/
├── src/domain/dtos/              # data-table.dto.ts, photo.dto.ts
├── src/domain/helpers/           # data-table.helpers.ts, photo-crop.helpers.ts
├── src/domain/constants/         # traduções pt, en, es
├── src/index.ts                  # dividir em barrels menores
└── tests/                        # data-table.test.ts, photo-crop.test.ts
packages/elements/
├── src/components/data/table/    # elemento, células, ações, estados, estilos, estilos mobile
├── src/components/data/avatar/   # elemento, template, arraste, envio, estilos,
│                                 # diálogo de recorte, gestos, processamento de imagem
├── src/components/data/          # genova-pagination.ts e estilos
├── src/components/navigation/app-header/
├── src/index.ts                  # extrair registro para element-registry.ts
└── tests/                        # data-table, pagination, avatar, avatar-crop, header, SSR
playground/
├── src/stories/                  # stories de todos os estados
└── e2e/table-and-avatar.spec.ts
```

**Structure Decision**: manter os pacotes atuais. `genova-table.ts` e `genova-avatar.ts` passam
para subpastas `table/` e `avatar/`, divididos por responsabilidade; as tags e os nomes de
classe exportados não mudam.

## Ordem de entrega

Segue as prioridades da spec; cada grupo é testável sozinho.

1. Base: tipos, helpers, traduções e divisão dos `index.ts`.
2. P1: células ricas, ações, compatibilidade e paginação compacta.
3. P2: avatar, envio e recorte.
4. P3: ordenação, seleção e estados.
5. P4: cartões no mobile, tamanhos e menu superior.
6. Stories, E2E, README e versão 0.7.0 (raiz, pacotes, playground e dependências internas).

## Riscos

- Canvas e `dialog` podem não funcionar no happy-dom: isolar o processamento de imagem para
  simular nos testes unitários e validar o recorte real no E2E.
- Mudança visual nas iniciais do avatar em usos atuais (R11).
- O modo cartão depende de papéis ARIA explícitos; validar a navegação por teclado.

## Complexity Tracking

Nenhuma violação a justificar. A ressalva do princípio II está no Constitution Check.
