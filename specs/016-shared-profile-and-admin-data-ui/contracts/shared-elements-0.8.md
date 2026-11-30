# Contrato: pacotes `@genovalv/*` 0.8.0

**Compatibilidade**: aditivo. Os nomes de tags, propriedades e eventos existentes não mudam. Apps na 0.7.0 não precisam mudar.

## 1. `genova-table`: ações de linha

Propriedades existentes usadas: `columns`, `rows`, `selectable`, `state`, `emptyMessage` e `locale`.

Tipo da ação (`@genovalv/core`):

```ts
interface TableRowAction {
  id: string;
  label: string;
  icon: TableActionIcon; // 'edit' | 'block' | 'enable' | 'delete' | 'lock' | 'chevron-right'
  disabled?: boolean;
  variant?: 'default' | 'danger'; // novo
}
```

Evento `genova-row-action` (`bubbles` e `composed`):

```ts
detail: { rowId: string; actionId: string }
```

Emitido somente quando a ação não está bloqueada.

Contrato de DOM:

- Cada ação é um `button` com `data-action="<id>"`, `title="<label>"` e `aria-label="<label>"`.
- Ação bloqueada: `aria-disabled="true"` e `aria-label` com o sufixo " (indisponível)". Não tem o atributo `disabled`, então continua focável.
- Ação de perigo: `data-variant="danger"`.

## 2. `genova-icon`

Propriedades: `name` (padrão `check`), `size` (padrão 18) e `label` (padrão vazio).

| Nome | Uso |
| --- | --- |
| `edit` | Editar (lápis) |
| `block` | Desabilitar (bloquear) |
| `enable` | Habilitar (confirmar em círculo) |
| `delete` | Excluir (lixeira) |
| `lock` | Campo ou ação bloqueada (cadeado) |
| `camera` | Trocar foto (câmera) |
| `upload` | Enviar arquivo |
| `chevron-right` | Avançar |
| `check`, `close`, `plus`, `search`, `info`, `warning`, `chevron`, `user` | Já existentes |

Nome desconhecido renderiza `info`.

Acessibilidade: com `label`, o SVG tem `role="img"` e `aria-label`. Sem `label`, o SVG tem `aria-hidden="true"`.

## 3. `genova-image-cropper` (novo)

Tag: `genova-image-cropper`. Só no navegador: importar o módulo em SSR não pode falhar.

Propriedades:

- `locale` (padrão `pt-BR`).
- `maxSizeBytes` (padrão `AVATAR_UPLOAD_CONFIG.maxSizeBytes`, 5 MB).

Método:

- `load(files: readonly File[]): Promise<void>`. Aceita um arquivo. Arquivo recusado dispara `genova-crop-reject`.

Eventos (`bubbles` e `composed`):

| Evento | Detail | Quando |
| --- | --- | --- |
| `genova-crop` | `{ result: PhotoCropResult<Blob> }` | Ao salvar. `mimeType` é `image/jpeg`; `width` e `height` são 512 |
| `genova-crop-cancel` | nenhum | Ao cancelar |
| `genova-crop-reject` | `{ reason: PhotoRejectReason }` | Arquivo recusado: `invalid-type`, `file-too-large`, `multiple-files` ou `unreadable` |

Teclado:

| Tecla | Ação |
| --- | --- |
| Setas | Move a imagem 1/20 da área recortada (mesmo passo do avatar) |
| `+` ou `=` | Aumenta o zoom em 0,1 |
| `-` | Diminui o zoom em 0,1 |
| Tab | Percorre palco, zoom, Cancelar e Salvar |

Acessibilidade: o palco tem `role="group"` e rótulo `imageCrop.moveHint`. O controle de zoom tem rótulo `imageCrop.zoom`. Os botões usam `imageCrop.cancel` e `imageCrop.confirm`. Erros usam `role="alert"`.

## 4. `genova-toast`

Propriedades: `title` (novo, opcional), `message`, `status` (`info`, `success` ou `error`), `open` (padrão `true`) e `locale` (novo, padrão `pt-BR`).

Evento `genova-close` (existente), com `bubbles` e `composed`.

Contrato de DOM:

- Contêiner `[role="status"]` com `data-status`.
- Título em `strong.title`, somente quando `title` tem valor.
- Botão de fechar com `aria-label` vindo da chave `toast.close`.

## 5. `@genovalv/core`

- `TableRowAction.variant` (novo, opcional).
- Seis chaves novas em `login-translation-key.dto.ts` e nos dicionários `pt`, `en` e `es`: `table.unavailable`, `toast.close`, `imageCrop.moveHint`, `imageCrop.zoom`, `imageCrop.cancel` e `imageCrop.confirm`.

## 6. Versão e pacotes

- Versão 0.8.0 na raiz e em `core`, `tokens`, `elements` e `server`.
- Pacotes `.tgz` gerados com `npm pack` para consumo pelos apps.
