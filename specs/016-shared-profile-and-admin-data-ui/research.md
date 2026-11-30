# Research: Grade com ações, ícones, recorte de imagem e aviso com título

**Base**: `develop` 24c2688, pacotes `@genovalv/*` na versão 0.7.0.

## R0. Correção do pedido da feature 019 (Admin)

A pesquisa R6 da feature 019 foi feita sobre `@genovalv/elements` 0.6.1 e afirma que `genova-table` "só aceita texto". Isso está desatualizado. A versão 0.7.0 já tem ações por linha, etiquetas, células com título e subtítulo, ordenação, seleção, estados e layout em cartões abaixo de 768 px.

Consequências:

- O trabalho real desta feature é menor: ícones, `genova-image-cropper`, `title` no `genova-toast` e três ajustes na grade (variante de perigo, ação bloqueada focável e aviso de indisponível).
- O Admin está com o pacote vendorizado em 0.5.0 (`.vendor/`, conforme o AGENTS do Admin). Pode atualizar para 0.7.0 já para a grade, sem esperar esta versão.

## R1. Mapa de cobertura (spec × código atual)

| Requisito | Já existe em 0.7.0 | Falta |
| --- | --- | --- |
| FR-001 colunas com título e alinhamento | `TableColumn` com `align: 'start' \| 'end'` | Nada (centro não é pedido pelo design) |
| FR-002 título e subtítulo | Célula `stacked` (`primary` e `secondary`) | Nada |
| FR-003 etiqueta de situação | Célula `badge` com `success`, `error`, `warning`, `neutral` | Nada |
| FR-004 até 3 ações por linha | `TableRow.actions` renderizado por `renderRowActions` com `aria-label` e `title` | Limite de 3 só documentado, não validado |
| FR-005 bloqueada e esmaecida, sem evento | `disabled` com `opacity: 0.35` e clique ignorado | `disabled` tira o botão da ordem de tabulação |
| FR-006 variante de perigo | Nenhuma | `variant?: 'default' \| 'danger'` |
| FR-007 evento com linha e ação | `genova-row-action` com `{ rowId, actionId }` | Nada |
| FR-008 estado vazio | `emptyMessage` | Nada |
| FR-009 teclado e leitor de tela | Botões nativos | Nome "indisponível" para ação bloqueada |
| FR-010 a partir de 768 px | `@media (max-width: 767.98px)` com layout em cartões | Confirmar que as ações aparecem no cartão |
| FR-011 ordenação, seleção e estados | `genova-sort-change`, `genova-selection-change`, `state` | Nada |
| FR-012 ícones da lista | `TableActionIcon` (`edit`, `block`, `enable`, `delete`, `lock`, `chevron-right`) em `genova-table.icons.ts`, privado | Expor em `genova-icon`. Falta `camera` |
| FR-012 ícone de câmera | `camera` em `avatar.icons.ts`, privado | Expor em `genova-icon` |
| FR-013 nome acessível e dica | `aria-label` e `title` nas ações | Ícones decorativos com `aria-hidden` (já existe) |
| FR-014 a FR-016 recorte com arrastar, zoom, salvar e cancelar | `CropSession`, `cropStage`, `renderStage`, `drawPreview`, `crop-gestures`, dentro de `genova-avatar-crop-dialog` (interno) | Componente público; saída sempre JPEG |
| FR-015 JPEG 512×512 | `AVATAR_MAX_OUTPUT_SIZE = 512`, `computeCropRect` | Saída JPEG fixa. Hoje `resolveCropMimeType` devolve PNG para tudo que não é JPEG, inclusive WEBP |
| FR-017 teclado e foco visível | `.stage` com `tabindex="0"`, setas movem 1/20 da área recortada, `+`, `=`, `-` alteram o zoom | Conferir o foco visível no CSS |
| FR-018 sem navegador | Registro com `registerCustomElement`; `document` só dentro de funções | Teste SSR do novo elemento |
| FR-019 zoom mínimo cobre a área | `clampCropZoom` e `settleView` | Nada |
| FR-020 título no aviso | `message`, `status`, `open` | `title` |
| FR-021 textos em três idiomas | `createTranslator` e dicionários `pt`, `en`, `es` no core | Botão de fechar tem `aria-label="Fechar"` fixo; novas chaves |
| FR-022 tokens visuais | `--gnv-*` nos estilos | Nada |
| FR-024 versão 0.8.0 e README | 0.7.0 em cinco `package.json` | Bump, README e pacotes `.tgz` |

## R2. Grade: reaproveitar `genova-table`

- **Decisão**: usar o `genova-table` da 0.7.0 e acrescentar só o que falta.
- **Motivo**: a grade já cobre os tipos de célula, as ações por linha, a ordenação, a seleção e o layout em cartões. A constituição (princípio I) proíbe grade própria nos apps.
- **Alternativa rejeitada**: criar um componente de grade novo. Duplicaria a grade existente.

## R3. Ação bloqueada precisa continuar focável

- **Decisão**: nas ações de linha, trocar `disabled` por `aria-disabled="true"`. O clique, o Enter e a barra de espaço não fazem nada quando a ação está bloqueada. O estilo esmaecido passa a usar `[aria-disabled='true']`. O rótulo acessível recebe o sufixo "(indisponível)", da chave `table.unavailable`.
- **Motivo**: um botão com `disabled` nativo sai da ordem de tabulação. Assim, teclado e leitor de tela não alcançam a ação, o que contraria FR-005 e o cenário 4 da história 1. O padrão WAI-ARIA para controle indisponível que continua descobrível é `aria-disabled`.
- **Escopo**: só as ações de linha. As células do tipo `buttons` (`TableCellButton.disabled`) mantêm o comportamento atual, para não alterar outros consumidores.

## R4. Variante de perigo

- **Decisão**: `TableRowAction` ganha `variant?: 'default' | 'danger'`. O padrão continua igual ao atual. A variante `danger` usa o token `--gnv-error`, que já é usado pelo toast.

## R5. Ícones: um catálogo só

- **Situação**: há três mapas separados de ícones. `genova-icon` tem 8 nomes. `genova-table.icons.ts` tem 6, e `avatar.icons.ts` tem 4, incluindo `camera`.
- **Decisão**: criar um catálogo de formas SVG em `components/primitives/`, como templates `svg` do Lit, porque `block`, `enable`, `lock` e `camera` têm mais de um elemento. O catálogo tem `edit`, `block`, `enable`, `delete`, `lock`, `chevron-right`, `camera` e `upload`. O `genova-icon` renderiza esses nomes e os 8 que já tem. A tabela e o avatar importam as formas compartilhadas, com a mesma geometria, então nada muda visualmente. Os `check` e `warning` do avatar têm traçado diferente e continuam locais.
- **Mapa dos nomes**: lápis → `edit`; bloquear → `block`; confirmar em círculo → `enable`; lixeira → `delete`; cadeado → `lock`; câmera → `camera`.
- **Alternativa rejeitada**: duplicar os caminhos dentro de `genova-icon`. Viola o princípio IV (zero duplicação).

## R6. Recorte: reaproveitar o motor do avatar

- **Situação**: o motor de recorte já existe e é usado pelo `genova-avatar-crop-dialog`, que é interno:
  - `CropSession` valida tipo e tamanho com `intakePhoto` e `AVATAR_UPLOAD_CONFIG`, decodifica com orientação EXIF e gera o recorte.
  - `cropStage` trata arrastar com Pointer Events e as teclas.
  - `renderStage` cria o palco focável (`role="group"`) e o controle de zoom de 1 a 4.
  - `drawPreview` desenha a prévia em canvas de 512 px.
- **Decisão**:
  - Criar o `genova-image-cropper` público sobre esse motor, em forma de painel na página, sem modal. Ele tem palco, zoom, botões Cancelar e Salvar, e emite eventos. O Admin o envolve no próprio `genova-modal`.
  - Forçar a saída em JPEG. A `CropSession` recebe um resolvedor de tipo de saída. O avatar mantém `resolveCropMimeType`; o recorte usa sempre `image/jpeg`.
  - Mover as peças genéricas (`crop-session`, `crop-stage`, `crop-gestures`, `image-processing`, `photo-intake`) para `components/media/crop/`. Separar de `crop-dialog.template` o `renderStage` e o tipo `Translate`, e de `crop-dialog.styles` as regras do palco. O `renderPicker` (seletor de arquivo do avatar) fica no avatar. O avatar passa a importar delas, sem mudança de comportamento. Os testes `avatar-crop.test.ts`, `avatar.test.ts` e `table-and-avatar.spec.ts` servem de rede de segurança.
  - Tornar as chaves de rótulo do `renderStage` parâmetros: o avatar passa `avatar.*`, o recorte passa `imageCrop.*`.
  - Validar com `intakePhoto` e `AVATAR_UPLOAD_CONFIG` (JPG, PNG e WEBP, até 5 MB). Isso evita duplicar regra fora do core. Quem decide se WEBP entra é a aprovação, porque o Admin pediu só JPG e PNG.
- **Eventos**: `genova-crop` com `{ result: PhotoCropResult<Blob> }`, `genova-crop-cancel` e `genova-crop-reject` com `{ reason }`. Todos com `bubbles` e `composed`.
- **Método**: `load(files)`, que devolve uma promessa. Rejeições viram `genova-crop-reject`.
- **Alternativas rejeitadas**:
  - Usar `<dialog>` como o avatar. O Admin já tem `genova-modal`, e o recorte não precisa ser modal.
  - Copiar o motor. Duplicaria código.
  - Expor só o palco, sem botões. A spec exige o resultado da confirmação vindo do componente.

## R7. Aviso com título

- **Decisão**: `genova-toast` ganha `title` opcional, mostrado em destaque acima da mensagem, e `locale`. O botão de fechar passa a usar a chave `toast.close`. Sem título, o aviso se comporta como hoje.
- **Motivo do ajuste extra**: o `aria-label="Fechar"` está fixo em português. Como o componente já está sendo alterado, a correção entra aqui (FR-021 e princípio de i18n).

## R8. Textos (core)

Chaves novas, nos três dicionários (`pt`, `en`, `es`), e no tipo `login-translation-key.dto.ts`:

| Chave | pt-BR | en-US | es-ES |
| --- | --- | --- | --- |
| `table.unavailable` | indisponível | unavailable | no disponible |
| `toast.close` | Fechar | Close | Cerrar |
| `imageCrop.moveHint` | Arraste a imagem ou use as setas para posicionar. | Drag the image or use the arrow keys to position it. | Arrastre la imagen o use las flechas para posicionarla. |
| `imageCrop.zoom` | Zoom | Zoom | Zoom |
| `imageCrop.cancel` | Cancelar | Cancel | Cancelar |
| `imageCrop.confirm` | Salvar imagem | Save image | Guardar imagen |

As mensagens de rejeição reutilizam `avatar.rejectInvalidType`, `avatar.rejectTooLarge`, `avatar.rejectMultiple` e `avatar.rejectUnreadable`, porque as regras são as mesmas.

## R9. Versão, empacotamento e documentação

- Subir 0.7.0 para 0.8.0 no `package.json` da raiz e em `core`, `tokens`, `elements` e `server`. Atualizar o `package-lock.json` com `npm install`.
- Atualizar o `README.md` da raiz com uma seção da v0.8.0.
- Gerar os `.tgz` com `npm pack` (`core`, `tokens`, `elements` e `server`) para o consumo pelos apps em `.vendor/`.
- Fluxo gitflow: `feature/016` → `develop` → `release/0.8.0`. Commit, push e PR só com autorização explícita.

## R10. Testes e playground

- **Unitários**: Vitest com happy-dom em `packages/elements/tests/`, e Vitest com cobertura de 100% no `core`. Código novo no core precisa de cobertura total.
- **SSR**: teste com `@vitest-environment node` para o novo elemento.
- **E2E**: Playwright em `playground/e2e/`, em `chromium-desktop` (1280×800) e `chromium-mobile` (390×844), para o teclado no recorte e o foco nas ações da grade.
- **Storybook**: atualizar `stories/atoms/table.stories.ts`, `icons.stories.ts` e `toast.stories.ts`, e criar `stories/atoms/image-cropper.stories.ts`.

## R11. Dívidas conhecidas (fora desta feature)

- As constantes `AVATAR_MIN_ZOOM`, `AVATAR_MAX_ZOOM` e `AVATAR_MAX_OUTPUT_SIZE` mantêm o nome de avatar, apesar de serem reutilizadas. Renomear é uma mudança separada.
- `TableCellButton.disabled` continua com `disabled` nativo.
- O limite de 3 ações por linha não é validado no código.
