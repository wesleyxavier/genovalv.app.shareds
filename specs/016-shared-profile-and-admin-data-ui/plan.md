# Implementation Plan: Grade com ações, ícones, recorte de imagem e aviso com título

**Branch**: `feature/016-shared-profile-and-admin-data-ui` | **Date**: 2026-11-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/016-shared-profile-and-admin-data-ui/spec.md`

## Summary

Fechar as lacunas do pedido da feature 019 do Admin sobre `@genovalv/elements`, reaproveitando a 0.7.0 sempre que possível:

- **Grade**: `genova-table` já tem ações por linha, etiquetas, subtítulo, ordenação, seleção e cartões abaixo de 768 px. Faltam a variante de perigo e a ação bloqueada focável (`aria-disabled`).
- **Ícones**: `genova-icon` ganha `edit`, `block`, `enable`, `delete`, `lock` e `camera`, a partir de um catálogo único de formas.
- **Recorte**: novo `genova-image-cropper` público sobre o motor do avatar, com arrastar, zoom e teclado, saída JPEG de 512×512 e eventos de salvar, cancelar e rejeitar.
- **Aviso**: `genova-toast` ganha `title` e rótulo de fechar traduzido.
- **Entrega**: versão 0.8.0, README, pacotes `.tgz` e playground.

Abordagem: TDD. O motor de recorte vai para `components/media/crop/` sem mudar o comportamento do avatar. Textos novos entram no core nos três idiomas.

## Technical Context

**Language/Version**: TypeScript (strict, ES2022, sem `any`); Lit 3 para Web Components.

**Primary Dependencies**: `lit` 3; `@genovalv/core` (DTOs, i18n, regras de upload e de recorte); `@genovalv/tokens` (variáveis `--gnv-*`); Vite para o build de biblioteca e `tsc` para as declarações.

**Storage**: N/A.

**Testing**: Vitest com happy-dom em `packages/elements/tests/`; Vitest com cobertura de 100% em `packages/core`; teste SSR com `@vitest-environment node`; Playwright em `playground/e2e/` (`chromium-desktop` 1280×800 e `chromium-mobile` 390×844).

**Target Platform**: navegadores modernos com Pointer Events, `createImageBitmap` e canvas. Os pacotes são carregados em SSR pelo AnalogJS (Admin), Next.js (ERP) e Nuxt (FactoryFloor).

**Project Type**: biblioteca em monorepo npm workspaces (`core`, `tokens`, `elements`, `server`), com playground Storybook.

**Performance Goals**: arrastar e ajustar o zoom sem atraso visível no playground. Não há meta numérica nesta versão; a validação é visual.

**Constraints**: arquivos com até 100 linhas; sem dependências de framework; registro de elementos por `registerCustomElement`; eventos com `bubbles` e `composed`; textos por `createTranslator`; cores e espaçamentos por tokens; nenhum acesso a `window`, `document` ou `customElements` no escopo de módulo.

**Scale/Scope**: 4 elementos alterados ou criados (`genova-table`, `genova-icon`, `genova-toast`, `genova-image-cropper`); 1 motor movido (recorte do avatar); 6 chaves de texto nos 3 idiomas; 1 campo novo no tipo de ação; versão 0.8.0 em 5 `package.json`.

## Constitution Check

*GATE: antes da pesquisa e de novo após o desenho.*

| Princípio | Situação | Como é atendido |
| --- | --- | --- |
| I. Arquitetura de pacotes | Atende | Tipos e textos no `core`; componentes no `elements`; nenhuma dependência de Angular, React ou Vue; `server` intacto |
| II. Design system | Atende | Cores e espaços por `--gnv-*`; referências visuais em `design/` desta spec |
| III. Compatibilidade e SSR | Atende | `registerCustomElement`; DOM só dentro de funções; teste SSR do novo elemento |
| IV. TDD, Clean Code e 100 linhas | Atende com cuidado | Testes antes do código; catálogo único de ícones evita duplicação; arquivos novos pequenos |
| V. Governança | Atende | Worktree pelo `/openspec-worktree`; sem commit, push ou PR sem autorização; versão 0.8.0 nas tasks |
| VI. Paridade com a borda | Não se aplica | Nenhuma mudança em Nginx, Docker ou borda |

**Resultado**: sem violações. Não há justificativa de complexidade a registrar.

## Project Structure

### Documentação (esta feature)

```text
specs/016-shared-profile-and-admin-data-ui/
├── spec.md              # Especificação, aprovada na fase de specify e revisada
├── plan.md              # Este arquivo
├── research.md          # Fase 0
├── data-model.md        # Fase 1
├── quickstart.md        # Fase 1
├── contracts/
│   └── shared-elements-0.8.md
├── checklists/
│   └── requirements.md
├── design/
│   ├── senha-meus-dados.webp
│   └── empresas-usuarios.webp
└── tasks.md             # Criado por /speckit-tasks
```

### Código (alterações previstas)

```text
packages/core/src/domain/
├── dtos/data-table.dto.ts                       # TableRowAction.variant
├── dtos/login-translation-key.dto.ts            # chaves novas
└── constants/login-translations.{pt,en,es}.ts   # chaves novas

packages/elements/src/components/
├── primitives/
│   ├── genova-icon.ts                 # nomes novos; aria-hidden sem label
│   └── genova-icon.paths.ts           # novo: catálogo único de formas SVG
├── data/table/
│   ├── genova-table.actions.ts        # aria-disabled, variante e rótulo "(indisponível)"
│   ├── genova-table.actions.styles.ts # esmaecido por aria-disabled; cor de perigo
│   └── genova-table.icons.ts          # importa caminhos do catálogo
├── data/avatar/
│   ├── avatar.icons.ts                # importa camera e upload do catálogo
│   ├── crop-dialog.template.ts        # fica só renderPicker (seletor do avatar)
│   ├── crop-dialog.styles.ts          # fica o restante do diálogo
│   └── genova-avatar-crop-dialog.ts   # importa o motor de media/crop
├── media/crop/                        # novo: motor compartilhado, movido de data/avatar
│   ├── crop-session.ts                # resolvedor do tipo de saída
│   ├── crop-stage.ts
│   ├── crop-gestures.ts
│   ├── crop-stage.template.ts         # renderStage com rótulos como parâmetros
│   ├── crop-stage.styles.ts           # regras do palco
│   ├── image-processing.ts
│   └── photo-intake.ts
├── media/genova-image-cropper.ts      # novo elemento público
├── media/genova-image-cropper.styles.ts
└── feedback/genova-toast.ts           # title, locale e rótulo de fechar

packages/elements/src/registry/data-elements.ts   # registra genova-image-cropper
packages/elements/src/index.ts                    # exporta o elemento e os tipos novos
packages/elements/tests/
├── data-table.cells.test.ts           # atualizar: aria-disabled e variante
├── data-table.states.test.ts          # revisar se usa disabled
├── image-cropper.test.ts              # novo
├── icons.test.ts                      # novo
├── us2.feedback.test.ts               # estender: título e fechar traduzido
├── avatar-crop.test.ts                # sem mudança: rede de segurança
└── elements.ssr.test.ts               # estender: novo elemento

playground/src/stories/atoms/
├── table.stories.ts                   # ação bloqueada e de perigo
├── icons.stories.ts                   # nomes novos
├── toast.stories.ts                   # título
└── image-cropper.stories.ts           # novo
playground/e2e/
├── image-cropper.spec.ts              # novo
└── table-and-avatar.spec.ts          # estender: foco em ação bloqueada

README.md                              # seção da v0.8.0
package.json, package-lock.json        # versão 0.8.0 (raiz e 4 pacotes)
```

**Structure Decision**: o motor de recorte sai de `components/data/avatar/` para `components/media/crop/`, porque passa a ser compartilhado. O elemento público fica em `components/media/`. Os demais elementos ficam onde já estão.

## Decisões que precisam de aprovação

1. **WEBP na foto**: o avatar aceita JPG, PNG e WEBP. O Admin pediu só JPG e PNG. O plano mantém a regra do core. Restringir exige mudar `AVATAR_UPLOAD_CONFIG`, o que também afeta o avatar.
2. **Ação bloqueada focável**: a grade passa a usar `aria-disabled` nas ações de linha. As células de botão continuam com `disabled`.
3. **Versão 0.8.0**: novos componentes e funções aditivas, como minor.
4. **Recorte com botões próprios**: o componente tem Salvar e Cancelar e emite eventos. O Admin o envolve no `genova-modal`.

## Riscos e mitigação

- **Regressão no avatar**: ao mover o motor, rodar `avatar-crop.test.ts`, `avatar.test.ts` e `table-and-avatar.spec.ts` antes e depois da mudança.
- **Mudança de DOM na grade**: atualizar os testes que procuram `disabled` nas ações de linha.
- **Formato de saída**: o recorte público força `image/jpeg`. O avatar mantém a regra atual, que gera PNG para WEBP.
- **Pedido do Admin desatualizado**: o Admin pode atualizar para 0.7.0 já para a grade, sem esperar esta versão.

## Complexity Tracking

Sem violações da constituição. Nenhuma justificativa adicional.
