# Tasks: 014-table-avatar-evolution (v0.7.0)

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md),
[data-model.md](data-model.md), [contrato](contracts/elements-contract.md),
[quickstart.md](quickstart.md), imagens em [design/](design/)

**Tests**: obrigatórios (TDD, constitution IV). Escreva o teste, veja falhar e só então
implemente.

## Regras para todas as tarefas

- Caminhos relativos à raiz da worktree. Abreviações: `core` = `packages/core`,
  `el` = `packages/elements`.
- TypeScript `strict`, sem `any`, até 100 linhas por arquivo de código-fonte criado ou dividido
  nesta change; dividir quando passar.
- Sem acesso a `window`, `document` ou `customElements` no escopo de módulo.
- Eventos públicos com `bubbles: true, composed: true`. `:host([hidden]) { display: none; }`
  sempre que `:host` definir `display`.
- Todo texto visível ou nome acessível novo usa `createTranslator(locale)`, em pt-BR, en-US e
  es-ES; `locale` padrão `pt-BR`.
- Cores por tokens `--gnv-*` de `packages/tokens/src/tokens.css`.
- `git commit`, `git push`, PR e remoção de worktree: **só com autorização explícita do usuário,
  pedida a cada vez**. O hook de pre-commit do graphify não pode ser pulado.

## 0. Branch

- [X] T000 Aplicar `/openspec-worktree`: confirmar a base `develop` e criar
  `worktrees/014-table-avatar-evolution` na branch `feature/014-table-avatar-evolution` a partir
  da `develop` local (a spec já está commitada nela, não há pasta a mover) e criar na worktree
  `.specify/feature.json` (ignorado pelo Git) com
  `{"feature_directory":"specs/014-table-avatar-evolution"}`

---

## Phase 1: Setup

- [X] T001 Rodar `npm install`, `npm run build`, `npm run test:coverage` e `npm run test:e2e` na
  worktree e anotar o resultado de partida (falhas pré-existentes são relatadas ao usuário)

## Phase 2: Foundational (bloqueia todas as histórias)

- [X] T002 [P] Dividir `core/src/index.ts` (hoje 109 linhas) em barrels sob `core/src/exports/`,
  mantendo todos os exports públicos; ajustar o `exclude` de cobertura em
  `core/vitest.config.ts` para barrels
- [X] T003 [P] Extrair a lista `ELEMENTS` e `registerGenovaElements` de `el/src/index.ts` (hoje
  109 linhas) para `el/src/element-registry.ts` (dividir também os imports/exports se
  necessário), mantendo a API pública; `el/tests/etapa1.elements.test.ts` e
  `el/tests/elements.ssr.test.ts` devem continuar passando
- [X] T004 Rodar `npm run build` e `npm run test:coverage`

### Commit do grupo Foundational

- [X] T005 Pedir autorização e então `git commit` + `git push`

---

## Phase 3: US1 - Conteúdo rico, ações e paginação compacta (P1) 🎯 MVP

**Goal**: reproduzir a listagem "Empresas clientes" com a tabela compartilhada.

**Independent Test**: listagem de 6 linhas com todos os tipos de célula, ações e "1–6 de 6";
usos legados sem alteração.

### Testes primeiro

- [X] T006 [P] [US1] Criar `core/tests/data-table.test.ts` para `normalizeColumns` ("`string`
  vira `{ id: índice, label }`") e `normalizeRows` ("`string[]` vira linha com id igual ao
  índice e células pelo id da coluna"; "Célula ausente é exibida vazia"; célula `string`
  equivale a `text`; formatos novos passam inalterados)
- [X] T007 [P] [US1] Criar `el/tests/data-table.cells.test.ts`: tipos `text`, `stacked`, `mono`,
  `badge`, `buttons`; coluna de ações alinhada à direita só quando alguma linha define
  `actions`; `genova-row-action` com `{ rowId, actionId }`; desabilitados não emitem; ícones com
  nome acessível; `slot="footer"`; formato legado `string[]`/`string[][]`; texto nunca é
  interpretado como HTML
- [X] T008 [P] [US1] Criar `el/tests/pagination.test.ts`: padrão `numbered` inalterado em
  pt-BR; `variant="compact"` com "1–6 de 6", só anterior e próxima, desabilitados em página
  única; total zero no compacto exibe "0 de 0"; textos e `aria-label` nos três idiomas nos dois
  modos; `genova-page-change` com `{ page }`

### Implementação

- [X] T009 [US1] Criar `core/src/domain/dtos/data-table.dto.ts` com os tipos de
  `data-model.md`: `TableColumn` (`id`, `label`, `align?: 'start' | 'end'`, `sortable?`),
  `TableRow` (`id`, `label?`, `cells`, `actions?`), `TableRowAction` (`id`, `label`, `icon`,
  `disabled?`), `TableCellButton` (`id`, `label`, `variant?: 'primary' | 'secondary'`, `icon?`,
  `disabled?`), `TableActionIcon`
  (`'edit' | 'block' | 'enable' | 'delete' | 'lock' | 'chevron-right'`), `TableSort`,
  `TableViewState` (`'ready' | 'loading' | 'error'`) e `TableCell` (`text`: `value`, `muted?`;
  `stacked`: `primary`, `secondary?`; `mono`: `value`; `badge`: `label`,
  `variant: 'success' | 'error' | 'warning' | 'neutral'`; `buttons`: `buttons`; ou `string`)
- [X] T010 [US1] Criar `core/src/domain/helpers/data-table.helpers.ts` (`normalizeColumns`,
  `normalizeRows`) e exportar tipos e funções pelos barrels do core
- [X] T011 [US1] Adicionar chaves `table.actionsColumn` e `pagination.*` (rótulo de navegação,
  anterior, próxima, intervalo `{start}–{end} de {total}`, vazio "0 de 0") em
  `core/src/domain/dtos/login-translation-key.dto.ts` e nos três
  `core/src/domain/constants/login-translations.{pt,en,es}.ts`
- [X] T012 [US1] Mover `el/src/components/data/genova-table.ts` para
  `el/src/components/data/table/` e implementar `genova-table.ts`, `genova-table.cells.ts`,
  `genova-table.actions.ts`, `genova-table.icons.ts` e `genova-table.styles.ts` conforme o
  contrato e `design/ref-listagem-empresas.webp` (cartão, cabeçalho em maiúsculas, selos,
  botões, ações à direita, textos longos sem sobrepor colunas, `slot="footer"`); atualizar o
  import no registro
- [X] T013 [US1] Em `el/src/components/data/genova-pagination.ts` e
  `genova-pagination.styles.ts`, adicionar `variant: 'numbered' | 'compact'` (padrão
  `numbered`) e `locale`
- [X] T014 [US1] Criar a story "Empresas clientes" (6 linhas, dados fictícios da imagem, barra
  `genova-list-toolbar` e paginação compacta) em
  `playground/src/stories/flows/company-list.stories.ts`, mantendo
  `playground/src/stories/atoms/table.stories.ts` sem alteração
- [X] T015 [US1] Rodar `npm run build` e `npm run test:coverage` (core em 100%)

### Commit do grupo US1

- [X] T016 [US1] Pedir autorização e então `git commit` + `git push`

---

## Phase 4: US2 - Troca de foto com recorte (P2)

**Goal**: escolher, recortar e acompanhar o envio de uma foto pelo avatar.

**Independent Test**: troca por clique, teclado e arraste com envio simulado, em sucesso e
falha.

### Testes primeiro

- [X] T017 [P] [US2] Criar `core/tests/photo-crop.test.ts`: "`zoom` limitado a 1..4";
  "`sourceSize = min(imageWidth, imageHeight) / zoom`"; "O deslocamento é limitado para o
  recorte não sair da imagem"; "`outputSize = max(1, min(512, floor(sourceSize)))`: nunca
  amplia o original"; "`image/jpeg` mantém; os demais viram `image/png`";
  `AVATAR_UPLOAD_CONFIG` (JPG, PNG, WebP; aceita 5.242.880 bytes, recusa 5.242.881);
  progresso limitado a 0..100
- [X] T018 [P] [US2] Criar `el/tests/avatar.test.ts`: uso atual (`name`, `src`, `size = 40`) sem
  edição; `initials`; nome vazio mostra "G"; `loading`; erro da imagem volta às iniciais e novo
  `src` é tentado; `decorative`; sem `editable` não há botão, selo, dica nem reação a arraste;
  Enter/Espaço/clique abrem o modal; selo de câmera a partir de 48 px; `uploading` mostra anel
  e percentual e ignora clique, teclado e drop; `success` volta a `idle` em 3 s (timers falsos),
  emite `genova-upload-settled` e cancela o timer ao desconectar; `error` mantém `src`
- [X] T019 [P] [US2] Criar `el/tests/avatar-crop.test.ts` (processamento de imagem simulado):
  motivos `invalid-type`, `file-too-large`, `multiple-files`, `unreadable` (inclui 0 byte) com
  `genova-photo-reject` e mensagem no modal; `max-size-bytes` sobrescreve; arraste que não é
  arquivo é ignorado; drop válido abre o recorte; cancelar e Esc não emitem e devolvem o foco;
  confirmar emite `genova-photo-crop` com `PhotoCropResult`; nenhum outro evento do diálogo sai
  do avatar; guardar `showModal` quando ausente

### Implementação

- [X] T020 [US2] Criar `core/src/domain/dtos/photo.dto.ts` (`PhotoUploadState`
  `'idle' | 'uploading' | 'success' | 'error'`, `PhotoRejectReason`
  `'invalid-type' | 'file-too-large' | 'multiple-files' | 'unreadable'`, `CropInput`
  `imageWidth, imageHeight, zoom, offsetX, offsetY`, `CropRect`
  `sx, sy, sourceSize, outputSize`, `PhotoCropResult`
  `blob, fileName, mimeType, width, height`) e
  `core/src/domain/helpers/photo-crop.helpers.ts` (`computeCropRect`, `resolveCropMimeType`,
  `clampUploadProgress`, `AVATAR_UPLOAD_CONFIG`); exportar pelos barrels. `Blob` é só tipo: não
  usar APIs de DOM no core; se a tipagem exigir DOM, declarar tipo estrutural mínimo
- [X] T021 [US2] Adicionar chaves `avatar.*` (dica "Alterar foto", nome acessível, título do
  modal, escolher/soltar arquivo, formatos e limite, zoom, mover, confirmar, cancelar, fechar,
  4 mensagens de recusa, enviando `{progress}%`, sucesso, falha) no dto de chaves e nos três
  dicionários; se algum arquivo passar de 100 linhas, dividir por domínio
- [X] T022 [US2] Criar `el/src/components/data/avatar/image-processing.ts`: decodificar com
  `createImageBitmap(file, { imageOrientation: 'from-image' })`, falha vira `unreadable`;
  recortar em canvas; JPEG com qualidade 0,9, demais PNG; animada usa o primeiro quadro
- [X] T023 [US2] Criar em `el/src/components/data/avatar/` o elemento interno
  `genova-avatar-crop-dialog.ts`, com `crop-gestures.ts` e `crop-dialog.styles.ts`: `<dialog>`
  nativo com `showModal`; área de escolher/soltar quando sem arquivo; recorte quadrado com
  máscara circular; arraste por Pointer Events, setas movem, `+`/`-` e controle deslizante de
  zoom 1..4; comunica-se com o avatar por propriedades de callback (sem `CustomEvent`); libera
  `ImageBitmap` e URLs ao fechar
- [X] T024 [US2] Mover `el/src/components/data/genova-avatar.ts` para
  `el/src/components/data/avatar/` e implementar `genova-avatar.ts`, `avatar.template.ts`,
  `avatar-drag.ts`, `avatar-upload.ts` e `avatar.styles.ts` conforme contrato e
  `design/ref-foto-perfil-estados.webp` (11 estados; iniciais em roxo sólido com texto branco;
  `dragleave` sem piscar via `relatedTarget`; região `aria-live`; `progressbar`; sucesso e erro
  com ícone além da cor; a nova foto só aparece quando o app atualiza `src`); o módulo registra
  o diálogo com `registerCustomElement`; atualizar o import no registro
- [X] T025 [US2] Criar `playground/src/stories/flows/profile-photo.stories.ts` com os 11 estados
  e controle de envio simulado em sucesso e falha
- [X] T026 [US2] Rodar `npm run build` e `npm run test:coverage`; ampliar
  `el/tests/elements.ssr.test.ts` com `GenovaAvatarElement`

### Commit do grupo US2

- [X] T027 [US2] Pedir autorização e então `git commit` + `git push`

---

## Phase 5: US3 - Ordenação, seleção e estados (P3)

**Goal**: ordenar, selecionar e comunicar carregamento, vazio e erro.

**Independent Test**: alternar ordem, seleção e os três estados em uma listagem de exemplo.
Depende da US1.

### Testes primeiro

- [ ] T028 [P] [US3] Ampliar `core/tests/data-table.test.ts`: `nextSort` ("outra coluna começa
  em `asc`; a mesma alterna `asc` e `desc`"), `headerSelectionState` (`none`, `some`, `all`;
  lista vazia é `none`), `pruneSelection` ("remove ids que não estão mais visíveis")
- [ ] T029 [P] [US3] Criar `el/tests/data-table.states.test.ts`: cabeçalho ordenável é botão
  com `aria-sort`; `genova-sort-change`; `selectable` padrão `false`; caixas com nome acessível
  (usa `row.label` ou id); "selecionar todas" com estado parcial; `genova-selection-change`,
  inclusive após poda; `loading`, vazio (`ready` sem linhas) e `error` com `genova-retry`;
  `loading` e `error` têm prioridade sobre linhas; `empty-message` e `error-message`

### Implementação

- [ ] T030 [US3] Adicionar `nextSort`, `headerSelectionState` e `pruneSelection` em
  `core/src/domain/helpers/` (arquivo próprio se passar de 100 linhas) e exportar
- [ ] T031 [US3] Adicionar chaves `table.*` (carregando, vazio, erro, tentar novamente,
  selecionar todas, selecionar `{row}`, ordenar por, crescente, decrescente) nos dicionários
- [ ] T032 [US3] Implementar `sort`, `selectable`, `selectedIds`, `state`, `emptyMessage`
  (`empty-message`), `errorMessage` (`error-message`) em
  `el/src/components/data/table/`, com `genova-table.header.ts`, `genova-table.states.ts` e
  `genova-table.selection.ts`; o componente não reordena as linhas
- [ ] T033 [US3] Adicionar stories de ordenação, seleção e estados em
  `playground/src/stories/flows/company-list.stories.ts`
- [ ] T034 [US3] Rodar `npm run build` e `npm run test:coverage`

### Commit do grupo US3

- [ ] T035 [US3] Pedir autorização e então `git commit` + `git push`

---

## Phase 6: US4 - Tela estreita, tamanhos e menu superior (P4)

**Goal**: cartões abaixo de 768 px, avatar nos quatro tamanhos e no menu superior.

**Independent Test**: listagem em 390 px; avatar em 72, 36, 32 e 24 px; três estados no menu.
Depende de US1, US2 e US3.

### Testes primeiro

- [ ] T036 [P] [US4] Criar `el/tests/data-table.mobile.test.ts`: papéis ARIA explícitos de
  tabela, linha, cabeçalho e célula; `data-label` por célula; barra do modo cartão com
  ordenação e "selecionar todas" que emite os mesmos eventos
- [ ] T037 [P] [US4] Ampliar `el/tests/app-header.test.ts`: o botão `user-avatar-btn` contém
  `genova-avatar` com `size` 36, `decorative` e `initials` (respeita `userInitials`);
  `user-avatar-src` repassa `src`; funciona registrando só o header; contratos atuais mantidos
- [ ] T038 [P] [US4] Ampliar `el/tests/avatar.test.ts` para 72, 36, 32 e 24 px, com foto e
  iniciais, com fonte proporcional e legível

### Implementação

- [ ] T039 [US4] Criar `el/src/components/data/table/genova-table.mobile.styles.ts` com
  `@media (max-width: 767.98px)` (cartões com rótulo) e `genova-table.mobile-bar.ts`
- [ ] T040 [US4] Ajustar a proporção das iniciais por tamanho em
  `el/src/components/data/avatar/avatar.styles.ts` e `avatar.template.ts`
- [ ] T041 [US4] Adicionar `userAvatarSrc` (`user-avatar-src`, `string`, vazio) em
  `el/src/components/navigation/app-header/genova-app-header.ts`, repassar por
  `genova-app-header-right.ts`, renderizar `genova-avatar` em `genova-app-header-user.ts`
  (garantindo o registro) e, em `genova-app-header.styles.ts`, anéis: sem anel em repouso,
  claro em `:hover`, forte em `[aria-expanded="true"]`, sem selo de câmera
- [ ] T042 [US4] Adicionar stories dos 4 tamanhos e dos 3 estados de menu em
  `playground/src/stories/flows/profile-photo.stories.ts`
- [ ] T043 [US4] Criar `playground/e2e/table-and-avatar.spec.ts` (desktop e mobile): listagem e
  eventos; 390 px sem rolagem horizontal da página; histórias 1 a 3 só por teclado; troca de
  foto com recorte real em canvas, Esc e retorno do foco; imagem JPEG com EXIF rotacionado e
  arquivo corrompido (fixtures sintéticas em `playground/e2e/fixtures/`); textos em en-US e
  es-ES
- [ ] T044 [US4] Rodar `npm run build`, `npm run test:coverage` e `npm run test:e2e`

### Commit do grupo US4

- [ ] T045 [US4] Pedir autorização e então `git commit` + `git push`

---

## Phase 7: Polish, pré-PR e release 0.7.0

- [ ] T046 Executar os 10 cenários de `quickstart.md` no Storybook, comparar com as imagens de
  `design/` e registrar diferenças em `research.md`
- [ ] T047 Verificar o limite de 100 linhas nos arquivos de código criados ou divididos, ausência
  de `any` e de textos fixos novos
- [ ] T048 Atualizar `README.md`: cabeçalho de versão `v0.7.0`, propriedades, eventos e
  exemplos de tabela, paginação, avatar e `user-avatar-src`; avisar a mudança visual das
  iniciais e que o app e o backend devem validar o arquivo recebido
- [ ] T049 Nova versão SemVer **MINOR `0.6.1 → 0.7.0`** em `package.json`,
  `packages/{core,tokens,elements,server}/package.json`, `playground/package.json`,
  dependências internas `@genovalv/*` (inclusive `peerDependencies` `^0.7.0` em
  `packages/server/package.json`) e `package-lock.json` (via `npm install`); confirmar que não
  resta referência interna a `0.6.1`
- [ ] T050 Rodar `npm run build`, `npm run test:coverage` e `npm run test:e2e`; empacotar com
  `npm pack` em `dist/tarballs/*-0.7.0.tgz`; rodar `graphify update .`

## Phase 8: Commit final e PR

- [ ] T051 Pedir autorização e então fazer o commit final + `git push` e criar o PR no GitHub
  (`source: feature/014-table-avatar-evolution`, `target: develop`)
- [ ] T052 Após o merge e com autorização, remover
  `worktrees/014-table-avatar-evolution` e atualizar `develop`

---

## Dependencies & Execution Order

```text
T000 -> Setup -> Foundational -> US1 -> US3 --\
                          \----> US2 ----------> US4 -> Polish -> PR
```

- Execução sequencial na ordem P1 a P4. US2 não depende de US1 no comportamento, mas as duas
  editam os dicionários, os barrels e o registro: não rodar em paralelo na mesma worktree.
- Em cada história: testes (falhando) -> tipos e helpers -> traduções -> elementos -> stories.

## Parallel Opportunities

| Fase | Tarefas paralelas |
| --- | --- |
| Foundational | T002, T003 |
| US1 | T006, T007, T008 |
| US2 | T017, T018, T019 |
| US3 | T028, T029 |
| US4 | T036, T037, T038 |

## Implementation Strategy

- **MVP**: T000 a T016 (US1). Parar e validar a listagem antes de seguir.
- **Incremental**: cada história termina com um gate de commit autorizado.
- A versão 0.7.0 e o PR só acontecem com as quatro histórias concluídas.
