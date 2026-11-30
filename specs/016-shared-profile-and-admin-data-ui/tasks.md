# Tasks: 016-shared-profile-and-admin-data-ui (v0.8.0, MINOR)

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md),
[data-model.md](data-model.md), [contrato](contracts/shared-elements-0.8.md),
[quickstart.md](quickstart.md)

**Tests**: obrigatórios (TDD, constituição do Shareds, princípio IV). Escreva o teste, veja falhar
e só então implemente.

## Regras para todas as tarefas

- Caminhos relativos à raiz da worktree `worktrees/016-shared-profile-and-admin-data-ui`.
- TypeScript `strict`, sem `any`, até 100 linhas por arquivo de código-fonte.
- Textos novos só pelas chaves do core (`createTranslator`). Cores e espaços só por tokens `--gnv-*`.
- Nada de `window`, `document` ou `customElements` no escopo de módulo.
- Testes usam valores fictícios.
- `git commit`, `git push`, PR e remoção de worktree: **só com autorização explícita do usuário,
  pedida a cada vez**. O hook de pre-commit não pode ser pulado.

## 0. Branch

- [X] T000 Aplicar `/openspec-worktree`: base `develop` em 24c2688, sincronizada com `origin/develop`
  (0 à frente e 0 atrás). Criada a branch `feature/016-shared-profile-and-admin-data-ui` e a worktree
  `worktrees/016-shared-profile-and-admin-data-ui`. `worktrees/` está no `.gitignore`. Criado
  `.specify/feature.json` com `{"feature_directory":"specs/016-shared-profile-and-admin-data-ui"}`

---

## Phase 1: Setup

- [X] T001 Rodar `npm install` na raiz da worktree (ela começa sem `node_modules`), depois
  `npm run build` e `npm run test:unit`, e anotar o resultado de partida na versão 0.7.0. Falhas
  pré-existentes são relatadas ao usuário.

---

## Phase 2: Foundational (pré-requisitos bloqueantes)

**Purpose**: chaves de texto usadas pelas histórias 1, 3 e 4.

- [X] T002 [P] Escrever o teste de paridade em `packages/core/tests/i18n.translator.test.ts`. As
  chaves `table.unavailable`, `toast.close`, `imageCrop.moveHint`, `imageCrop.zoom`,
  `imageCrop.cancel` e `imageCrop.confirm` devem existir em `pt-BR`, `en-US` e `es-ES`, e
  `createTranslator` deve cair para `pt-BR` quando o idioma não tiver a chave. Ver falhar antes.
- [X] T003 Acrescentar as seis chaves em `packages/core/src/domain/dtos/login-translation-key.dto.ts`
  e em `packages/core/src/domain/constants/login-translations.{pt,en,es}.ts`, com os textos da tabela
  R8 de [research.md](research.md): `table.unavailable` = indisponível / unavailable / no disponible;
  `toast.close` = Fechar / Close / Cerrar; `imageCrop.moveHint` = Arraste a imagem ou use as setas
  para posicionar / Drag the image or use the arrow keys to position it / Arrastre la imagen o use las
  flechas para posicionarla; `imageCrop.zoom` = Zoom / Zoom / Zoom; `imageCrop.cancel` = Cancelar /
  Cancel / Cancelar; `imageCrop.confirm` = Salvar imagem / Save image / Guardar imagen.
- [X] T004 Rodar `npm run test:coverage --workspace=@genovalv/core`: cobertura de 100% mantida.

**Checkpoint**: textos prontos. As histórias 1, 3 e 4 podem começar.

---

## Phase 3: US1 - Grade com ações por linha (P1) 🎯 MVP

**Goal**: ações bloqueadas continuam focáveis, são anunciadas como indisponíveis e não emitem
evento. Ação de perigo em destaque. Nenhuma regressão da grade (FR-005, FR-006, FR-011).

**Independent Test**: grade com uma ação bloqueada e uma de perigo, em 1280 px e 390 px. A ação
bloqueada recebe foco pelo teclado e não emite evento. A de perigo aparece em vermelho. As ações
continuam no cartão abaixo de 768 px.

### Testes da US1 (escrever antes e ver falhar)

- [X] T005 [P] [US1] Criar `packages/elements/tests/data-table.row-actions.test.ts`. Casos: ação
  bloqueada com `aria-disabled="true"`, sem atributo `disabled`, focável por `focus()`, com
  `aria-label` terminando em " (indisponível)". Ação disponível sem `aria-disabled`. Clique e Enter
  em ação bloqueada não emitem `genova-row-action`. `variant: 'danger'` gera `data-variant="danger"`.
  Sem `variant`, não há `data-variant`.
- [X] T006 [P] [US1] Estender `packages/elements/tests/data-table.mobile.test.ts`: abaixo de 768 px,
  as ações de linha continuam com `data-action` e `aria-label`, e a bloqueada mantém `aria-disabled`
  (FR-010).
- [X] T007 [US1] Ajustar `packages/elements/tests/data-table.cells.test.ts`. Hoje, a ação de linha
  com `disabled: true` (linha 38) e o teste "never from disabled ones" (linha 95) verificam
  `disabled`. Passam a verificar `aria-disabled` nas ações de linha. Os botões de célula
  (`TableCellButton.disabled`, linha 32) não mudam. Não acrescentar casos aqui: o arquivo já tinha
  106 linhas antes desta feature.

### Implementação da US1

- [X] T008 [US1] Em `packages/core/src/domain/dtos/data-table.dto.ts`, acrescentar a `TableRowAction`
  o campo `variant?: 'default' | 'danger'`. Padrão `default`. `danger` destaca a ação em vermelho
  (FR-006).
- [X] T009 [US1] Em `packages/elements/src/components/data/table/genova-table.body.ts`, calcular
  `unavailableLabel` com `t('table.unavailable')`, junto de `actionsLabel`. Em
  `packages/elements/src/components/data/table/genova-table.row.ts`, incluir `unavailableLabel` em
  `TableBodyRow` e passá-lo a `renderRowActions`.
- [X] T010 [US1] Em `packages/elements/src/components/data/table/genova-table.actions.ts`: trocar
  `?disabled` por `aria-disabled="true"` nas ações bloqueadas. O clique continua sem efeito quando a
  ação está bloqueada. Acrescentar " (indisponível)" ao `aria-label` quando bloqueada. Aplicar
  `data-variant` quando houver `variant`. Uma linha tem até três ações (FR-004), e a ação bloqueada
  continua focável (FR-005).
- [X] T011 [US1] Em `packages/elements/src/components/data/table/genova-table.actions.styles.ts`: o
  esmaecido (opacidade 0,35, cursor "não permitido") passa a valer para `[aria-disabled='true']`,
  mantendo `button:disabled` para os botões de célula. Criar `[data-variant='danger']` com
  `--gnv-error` (fallback `#bc3737`).
- [X] T012 [US1] Rodar `npm run test --workspace=@genovalv/elements -- tests/data-table` e confirmar
  que T005 a T007 passam, e que os demais testes da grade continuam verdes (FR-011).
- [X] T013 [US1] Estender `playground/src/stories/atoms/table.stories.ts` com uma linha de ação
  bloqueada ("Habilitar", bloqueada) e uma ação de perigo ("Excluir").
- [X] T014 [US1] Estender `playground/e2e/table-and-avatar.spec.ts`: a ação bloqueada recebe foco
  pelo Tab e não dispara evento, em `chromium-desktop` e `chromium-mobile`.

**Checkpoint**: US1 funciona e pode ser testada sozinha.

---

## Phase 4: US2 - Ícones de ação e de bloqueio (P1)

**Goal**: `genova-icon` com `edit`, `block`, `enable`, `delete`, `lock` e `camera`, a partir de um
catálogo único de formas (FR-012, FR-013).

**Independent Test**: cada nome renderiza uma forma não vazia. Sem `label`, o SVG fica com
`aria-hidden="true"`.

### Testes da US2

- [X] T015 [P] [US2] Criar `packages/elements/tests/icons.test.ts`. Cada nome do contrato (`edit`,
  `block`, `enable`, `delete`, `lock`, `camera`, `upload`, `chevron-right`, `check`, `close`, `plus`,
  `search`, `info`, `warning`, `chevron`, `user`) renderiza um `svg` com conteúdo. Nome desconhecido
  renderiza `info`. Com `label`, o SVG tem `role="img"` e `aria-label`. Sem `label`, tem
  `aria-hidden="true"`.

### Implementação da US2

- [X] T016 [US2] Criar `packages/elements/src/components/primitives/genova-icon.paths.ts` com as
  formas SVG, como templates `svg` do Lit. Uma forma pode ter mais de um elemento, como `block` e
  `lock`. Copiar a geometria atual de `genova-table.icons.ts`, de `avatar.icons.ts` (`camera` e
  `upload`) e de `genova-icon.ts`. Até 100 linhas.
- [X] T017 [US2] Em `packages/elements/src/components/primitives/genova-icon.ts`, usar o catálogo.
  `aria-hidden="true"` quando não houver `label`. Manter `check` como padrão e `info` como fallback.
- [X] T018 [US2] Em `packages/elements/src/components/data/table/genova-table.icons.ts`, usar as
  formas do catálogo para `edit`, `block`, `enable`, `delete`, `lock` e `chevron-right`. Manter o
  wrapper de 18 px.
- [X] T019 [US2] Em `packages/elements/src/components/data/avatar/avatar.icons.ts`, usar `camera` e
  `upload` do catálogo. `check` e `warning` continuam locais, porque o traço é diferente.
- [X] T020 [US2] Rodar `npm run test --workspace=@genovalv/elements -- tests/icons.test.ts tests/avatar.test.ts tests/data-table`.
- [X] T021 [US2] Estender `playground/src/stories/atoms/icons.stories.ts` com os nomes novos e as
  dicas em português.

**Checkpoint**: US2 funciona e pode ser testada sozinha.

---

## Phase 5: US3 - Recorte de imagem com arrastar e zoom (P2)

**Goal**: `genova-image-cropper` público, sobre o motor de recorte do avatar (FR-014 a FR-019, FR-022,
FR-023).

**Independent Test**: carregar JPG, PNG ou WEBP de até 5 MB. Arrastar, ampliar e mover com as setas.
Salvar entrega JPEG de 512×512. Cancelar não entrega resultado.

### Preparação

- [X] T022 [US3] Registrar a linha de base: `npm run test --workspace=@genovalv/elements -- tests/avatar-crop.test.ts tests/avatar.test.ts`
  deve passar antes de mover qualquer arquivo.

### Testes da US3

- [X] T023 [P] [US3] Criar `packages/elements/tests/image-cropper.test.ts`. Casos: `load` aceita JPG,
  PNG e WEBP até 5 MB (`AVATAR_UPLOAD_CONFIG`). Outro tipo dispara `genova-crop-reject` com
  `reason: 'invalid-type'`. Acima de 5 MB, `file-too-large`. Dois arquivos, `multiple-files`. Salvar
  emite `genova-crop` com `mimeType === 'image/jpeg'`, `width` e `height` iguais a 512 e `fileName`
  terminando em `.jpg`, mesmo com PNG de entrada. Cancelar emite `genova-crop-cancel` e nenhum
  `genova-crop`. As setas movem 1/20 da área recortada. `+` ou `=` somam 0,1 ao zoom e `-` subtrai 0,1. O zoom fica
  entre 1 e 4. Imagem menor que a área não deixa espaço vazio.

### Mover o motor de recorte (sem mudança de comportamento)

- [X] T024 [US3] Mover, com `git mv` para preservar o histórico, de
  `packages/elements/src/components/data/avatar/` para `packages/elements/src/components/media/crop/`:
  `crop-session.ts`, `crop-stage.ts`, `crop-gestures.ts`, `image-processing.ts` e `photo-intake.ts`.
- [X] T025 [US3] Separar `packages/elements/src/components/data/avatar/crop-dialog.template.ts`.
  `renderStage` e o tipo `Translate` vão para
  `packages/elements/src/components/media/crop/crop-stage.template.ts`, com os rótulos do palco como
  parâmetros. `renderPicker` continua em `crop-dialog.template.ts`. Atualizar os imports de
  `avatar-button.template.ts` e de `avatar.template.ts`, que importam `Translate`.
- [X] T026 [US3] Separar `packages/elements/src/components/data/avatar/crop-dialog.styles.ts`. As
  regras do palco (`.stage`, `.mask`, `.preview`, `.move-hint`, `.zoom`) vão para
  `packages/elements/src/components/media/crop/crop-stage.styles.ts`. O restante fica no avatar. Sem
  duplicar regras.
- [X] T027 [US3] Atualizar os imports de
  `packages/elements/src/components/data/avatar/genova-avatar-crop-dialog.ts` e, em
  `packages/elements/tests/avatar-crop.test.ts`, os caminhos das linhas 3 e 6 (`image-processing`).
- [X] T028 [US3] Em `packages/elements/src/components/media/crop/crop-session.ts`, receber um
  resolvedor do tipo de saída no construtor. Padrão `resolveCropMimeType` (avatar). O recorte público
  passa `() => 'image/jpeg'`.
- [X] T029 [US3] Rodar `npm run test --workspace=@genovalv/elements -- tests/avatar-crop.test.ts tests/avatar.test.ts`.
  Devem passar como na linha de base de T022.

### Implementação da US3

- [X] T030 [US3] Criar `packages/elements/src/components/media/genova-image-cropper.ts`, até 100
  linhas. Propriedades: `locale` (padrão `pt-BR`) e `maxSizeBytes` (padrão
  `AVATAR_UPLOAD_CONFIG.maxSizeBytes`). Método `load(files)`. Eventos `genova-crop` (`{ result }`),
  `genova-crop-cancel` e `genova-crop-reject` (`{ reason }`), todos com `bubbles` e `composed`.
  Botões Cancelar e Salvar com `imageCrop.cancel` e `imageCrop.confirm`. Registro com
  `registerCustomElement`. Constraints: zoom de 1 a 4; setas movem 1/20 da área recortada; `+` ou `=` e `-` alteram o
  zoom em 0,1; saída `image/jpeg`, 512×512, qualidade 0,9.
- [X] T031 [US3] Criar `packages/elements/src/components/media/genova-image-cropper.styles.ts`, até
  100 linhas, reaproveitando `crop-stage.styles.ts` e usando só tokens `--gnv-*`.
- [X] T032 [US3] Registrar `['genova-image-cropper', GenovaImageCropperElement]` em
  `packages/elements/src/registry/data-elements.ts`. Exportar o elemento e os tipos em
  `packages/elements/src/index.ts`.
- [X] T033 [US3] Rodar `npm run test --workspace=@genovalv/elements -- tests/image-cropper.test.ts` e
  confirmar que T023 passa.
- [X] T034 [US3] Criar `playground/src/stories/atoms/image-cropper.stories.ts`: o recorte e, ao lado,
  o tipo e o tamanho do resultado.
- [X] T035 [US3] Criar `playground/e2e/image-cropper.spec.ts`. Gerar a imagem dentro do próprio teste
  (canvas e `setInputFiles` com `buffer`). Arrastar, usar setas e zoom, Salvar (JPEG 512×512 no
  evento) e Cancelar, em `chromium-desktop` e `chromium-mobile`.

**Checkpoint**: US3 funciona e pode ser testada sozinha.

---

## Phase 6: US4 - Aviso com título (P3)

**Goal**: `genova-toast` com `title`, e rótulo de fechar traduzido (FR-020, FR-021).

**Independent Test**: aviso com e sem título. Rótulo de fechar em pt-BR e en-US.

- [X] T036 [P] [US4] Estender `packages/elements/tests/us2.feedback.test.ts`. Com `title`, existe
  `strong.title` antes da mensagem. Sem `title`, não existe `strong`. Com `locale="en-US"`, o botão
  de fechar tem `aria-label="Close"`. Em `pt-BR`, tem "Fechar". `genova-close` continua sendo emitido.
- [X] T037 [US4] Em `packages/elements/src/components/feedback/genova-toast.ts`, acrescentar `title` e
  `locale` (padrão `pt-BR`). Renderizar `strong.title` só quando houver título. Trocar
  `aria-label="Fechar"` por `createTranslator(locale)('toast.close')`. Manter `role="status"` e
  `data-status`.
- [X] T038 [US4] Estender `playground/src/stories/atoms/toast.stories.ts` com um aviso com título
  ("Senha alterada" e "Use a nova senha no próximo acesso.").

**Checkpoint**: US4 funciona e pode ser testada sozinha.

---

## Phase 7: Polish & concerns transversais

- [X] T039 [P] Conferir o limite de 100 linhas nos arquivos novos e tocados:
  `(Get-Content <arquivo> | Measure-Object -Line).Lines`. Exceção conhecida:
  `packages/elements/tests/data-table.cells.test.ts`, com 106 linhas antes desta feature.
- [X] T040 [P] Conferir que `packages/elements/src/index.ts` e
  `packages/elements/src/registry/data-elements.ts` continuam abaixo de 100 linhas.
- [X] T041 Atualizar o `README.md` da raiz com uma seção v0.8.0 que descreva: ações de linha
  (`variant`, `aria-disabled`), nomes novos do `genova-icon`, `genova-image-cropper` (propriedades,
  método, eventos e teclado) e `genova-toast` com `title` (FR-024).
- [X] T042 Versão 0.8.0 (minor) em `package.json` da raiz e em `packages/core/package.json`,
  `packages/tokens/package.json`, `packages/elements/package.json` e `packages/server/package.json`.
  Rodar `npm install` para atualizar o `package-lock.json`.
- [X] T043 Rodar `npm run build`: ESM e `.d.ts` de `core`, `tokens`, `elements` e `server`.
- [X] T044 Rodar `npm run test:unit` e `npm run test:coverage --workspace=@genovalv/core`
  (100% mantido). O `server` deve continuar verde.
- [X] T045 Rodar `npm run test:e2e` em `chromium-desktop` (1280×800) e `chromium-mobile` (390×844),
  com os casos de T014 e T035 e a suíte anterior.
- [X] T046 Validar o playground com `npm run preview` em `http://localhost:4173`, comparando com
  `design/senha-meus-dados.webp` e `design/empresas-usuarios.webp`.
- [X] T047 Conferir que `packages/elements/tests/elements.ssr.test.ts` passa com o novo elemento no
  barrel. Os arquivos novos não acessam `window`, `document` ou `customElements` no escopo de módulo
  (FR-018, FR-023).
- [X] T048 Revisar o código novo contra a constituição: sem `any`, textos via `createTranslator`,
  cores e espaços via tokens `--gnv-*`.
- [X] T049 Gerar os `.tgz` 0.8.0 com `npm pack --workspace=@genovalv/<pacote> --pack-destination dist\pack`
  para `core`, `tokens`, `elements` e `server`. São para o Admin, na feature 019, tarefa T032.
- [X] T050 Executar [quickstart.md](quickstart.md) de ponta a ponta e registrar o resultado.
- [X] T051 Após autorização explícita, para cada ação: commit com o trailer de co-autoria, push e PR
  para `develop`. Nada disso sem "sim" do usuário.
- [X] T052 Após o merge autorizado: abrir o gitflow `release/0.8.0` a partir de `develop`, como no
  0.7.0, e remover a worktree com `git worktree remove`.

---

## Dependencies & Execution Order

### Dependências entre fases

- **Phase 1 (Setup)**: sem dependências.
- **Phase 2 (Foundational)**: depende do Setup e bloqueia as histórias 1, 3 e 4.
- **US1 e US2**: dependem só da Phase 2, e são independentes entre si. US2 mexe em
  `genova-table.icons.ts`, que a US1 não altera.
- **US3**: depende da Phase 2. Usa `index.ts` e `data-elements.ts`, que nenhuma outra história altera.
- **US4**: depende da Phase 2. Mexe só no toast.
- **Phase 7 (Polish)**: depende de todas as histórias.

### Dentro de cada história

- Testes antes da implementação, sempre vendo-os falhar.
- Motor de recorte: mover e separar (T024–T028) antes de criar o elemento (T030).

### Oportunidades de paralelismo

Após a Phase 2, em paralelo:

```text
T005  testes da grade (US1)
T015  testes dos ícones (US2)
T023  testes do recorte (US3)
T036  testes do aviso (US4)
```

---

## Implementation Strategy

### MVP primeiro

1. Concluir Setup e Foundational.
2. Concluir US1 e US2, que são P1 e cobrem o que a feature 019 precisa na grade e nos ícones.
3. **Validar**: grade e ícones pelo playground e pelo E2E.

### Entrega incremental

1. US3 (recorte, P2), validada de forma independente.
2. US4 (aviso com título, P3).
3. Polish: versão, README, build, E2E, pacotes `.tgz`.

---

## Notes

- `[P]` = arquivos diferentes, sem dependência entre tarefas.
- `[USn]` liga a tarefa à história da spec, para rastreabilidade.
- Cada história tem checkpoint próprio e pode ser validada sozinha.
- Nenhuma tarefa de commit, push ou PR roda sem autorização explícita do usuário.
