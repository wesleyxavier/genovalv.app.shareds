# Contrato público: elementos (v0.7.0)

Todos os eventos usam `bubbles: true, composed: true`. Tipos em [data-model](../data-model.md).
Todos os componentes abaixo aceitam `locale` (padrão `pt-BR`).

## `genova-table`

| Propriedade (atributo) | Tipo | Padrão |
| --- | --- | --- |
| `columns` | `(string \| TableColumn)[]` | `[]` |
| `rows` | `(string[] \| TableRow)[]` | `[]` |
| `selectable` | `boolean` | `false` |
| `selectedIds` (propriedade) | `string[]` | `[]` |
| `sort` (propriedade) | `TableSort \| null` | `null` |
| `state` | `TableViewState` | `ready` |
| `emptyMessage` (`empty-message`) | `string` | texto i18n |
| `errorMessage` (`error-message`) | `string` | texto i18n |

| Evento | `detail` |
| --- | --- |
| `genova-row-action` | `{ rowId, actionId }` (ícones e botões de célula) |
| `genova-sort-change` | `{ columnId, direction }` |
| `genova-selection-change` | `{ selectedIds }` |
| `genova-retry` | `{}` |

- `slot="footer"`: área dentro do cartão da tabela, usada para a paginação.
- A coluna de ações aparece quando ao menos uma linha define `actions`.
- `actionId` deve ser único na linha, entre botões e ações.
- O componente atualiza `sort` e `selectedIds` e emite o evento; o app pode sobrescrevê-los.
- Quando `rows` muda, a seleção é podada. A poda emite `genova-selection-change`.

## `genova-pagination`

Mantém `page`, `page-size`, `total-items` e `genova-page-change` (`{ page }`).
Novo: `variant="numbered | compact"`. No compacto, total zero exibe "0 de 0" (traduzido).

## `genova-avatar`

| Propriedade (atributo) | Tipo | Padrão |
| --- | --- | --- |
| `name`, `src`, `size` | como hoje | `size = 40` |
| `initials` | `string` | derivado de `name` |
| `editable` | `boolean` | `false` (somente leitura) |
| `loading` | `boolean` | `false` |
| `uploadState` (`upload-state`) | `PhotoUploadState` | `idle` |
| `uploadProgress` (`upload-progress`) | `number` | `0` |
| `maxSizeBytes` (`max-size-bytes`) | `number` | `5242880` |
| `decorative` | `boolean` | `false` (quando `true`, oculto do leitor de tela) |

| Evento | `detail` |
| --- | --- |
| `genova-photo-crop` | `PhotoCropResult` (o app envia) |
| `genova-photo-reject` | `{ reason: PhotoRejectReason }` |
| `genova-upload-settled` | `{}` (fim do destaque de sucesso) |

A mensagem de recusa é exibida pelo próprio componente, no modal; se o arquivo foi solto no
avatar, o modal abre na área de escolha com a mensagem. O selo de câmera é exibido a partir de
48 px. Os eventos do diálogo interno não saem do avatar.

## `genova-app-header`

Novo: `userAvatarSrc` (`user-avatar-src`, `string`, vazio). Demais contratos inalterados;
`data-testid="user-avatar-btn"` permanece.

## Uso de referência

```html
<genova-table selectable state="ready">
  <genova-pagination slot="footer" variant="compact" page="1" page-size="10" total-items="6">
  </genova-pagination>
</genova-table>
<genova-avatar editable size="72" name="Admin Demo"></genova-avatar>
```

Em Angular, React e Vue, `columns`, `rows`, `sort` e `selectedIds` são passados como
**propriedades**, não atributos.
