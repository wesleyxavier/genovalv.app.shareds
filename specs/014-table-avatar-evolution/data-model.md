# Data Model: 014-table-avatar-evolution

Tipos puros em `@genovalv/core`. Sem persistência.

## Tabela (`dtos/data-table.dto.ts`)

| Tipo | Campos |
| --- | --- |
| `TableColumn` | `id`, `label`, `align?: 'start' \| 'end'`, `sortable?` |
| `TableRow` | `id`, `label?` (nome acessível), `cells: Record<columnId, TableCell>`, `actions?` |
| `TableRowAction` | `id`, `label` (nome acessível), `icon: TableActionIcon`, `disabled?` |
| `TableCellButton` | `id`, `label`, `variant?: 'primary' \| 'secondary'`, `icon?`, `disabled?` |
| `TableSort` | `columnId`, `direction: 'asc' \| 'desc'` |
| `TableViewState` | `'ready' \| 'loading' \| 'error'` |
| `TableActionIcon` | `'edit' \| 'block' \| 'enable' \| 'delete' \| 'lock' \| 'chevron-right'` |

`TableCell` (discriminado por `type`):

| `type` | Campos |
| --- | --- |
| `text` | `value`, `muted?` |
| `stacked` | `primary`, `secondary?` |
| `mono` | `value` |
| `badge` | `label`, `variant: 'success' \| 'error' \| 'warning' \| 'neutral'` |
| `buttons` | `buttons: TableCellButton[]` |

Uma célula também pode ser `string` (equivale a `text`).

**Regras** (`helpers/data-table.helpers.ts`):

- `normalizeColumns`: `string` vira `{ id: índice, label }`.
- `normalizeRows`: `string[]` vira linha com id igual ao índice e células pelo id da coluna.
- Célula ausente é exibida vazia. Ids devem ser únicos e estáveis (responsabilidade do app).
- `nextSort(atual, columnId)`: outra coluna começa em `asc`; a mesma alterna `asc` e `desc`.
- `headerSelectionState(visíveis, selecionados)`: `none`, `some` ou `all`.
- `pruneSelection(visíveis, selecionados)`: remove ids que não estão mais visíveis.

**Estados**: o vazio é derivado de `state = 'ready'` com `rows.length = 0`. `loading` e `error`
têm prioridade sobre as linhas.

## Foto (`dtos/photo.dto.ts`)

| Tipo | Campos |
| --- | --- |
| `PhotoUploadState` | `'idle' \| 'uploading' \| 'success' \| 'error'` |
| `PhotoRejectReason` | `'invalid-type' \| 'file-too-large' \| 'multiple-files' \| 'unreadable'` |
| `CropInput` | `imageWidth`, `imageHeight`, `zoom`, `offsetX`, `offsetY` |
| `CropRect` | `sx`, `sy`, `sourceSize`, `outputSize` |
| `PhotoCropResult` | `blob`, `fileName`, `mimeType`, `width`, `height` |

**Regras** (`helpers/photo-crop.helpers.ts`):

- `zoom` limitado a 1..4. `offsetX` e `offsetY` são o deslocamento do centro em pixels da imagem.
- `sourceSize = min(imageWidth, imageHeight) / zoom`.
- O deslocamento é limitado para o recorte não sair da imagem.
- `outputSize = max(1, min(512, floor(sourceSize)))`: nunca amplia o original.
- `resolveCropMimeType`: `image/jpeg` mantém; os demais viram `image/png` (ver R6).
- Constante `AVATAR_UPLOAD_CONFIG`: extensões e MIME de JPG, PNG e WebP; 5.242.880 bytes.

**Transições do envio**:

```text
idle      --app--> uploading
uploading --app--> success | error
success   --3 s--> idle         (componente; emite genova-upload-settled)
error     --nova escolha ou app--> idle | uploading
```

Em `uploading`, o avatar ignora clique, teclado e arquivos soltos. `uploadProgress` é limitado
a 0..100.

## Paginação

`PaginationSummary` e `computePaginationRange` permanecem. Novo
`variant: 'numbered' | 'compact'`, com padrão `numbered`.
