# Data Model: Grade com ações, ícones, recorte de imagem e aviso com título

Os nomes de campos e eventos seguem o código (inglês). A descrição é em português.

## Ação de linha (`TableRowAction`, estendida)

| Campo | Tipo | Regra |
| --- | --- | --- |
| `id` | string | Identificador da ação, único dentro da linha |
| `label` | string | Rótulo, dica e nome acessível. Ao ficar bloqueada, recebe o sufixo "(indisponível)" |
| `icon` | `TableActionIcon` | `edit`, `block`, `enable`, `delete`, `lock` ou `chevron-right` |
| `disabled` | boolean, opcional | Bloqueia a ação. Padrão `false` |
| `variant` | `'default' \| 'danger'`, opcional | Novo. Padrão `default`. `danger` destaca a ação em vermelho |

Regras:

- Uma linha tem até três ações. Regra de design, documentada e não validada no código.
- Ação bloqueada: aparece esmaecida, continua focável e não emite evento.
- Ação disponível: acionada por mouse, Enter ou barra de espaço, emite `genova-row-action`.

Estados: `disponível` ⇄ `bloqueada`. A troca acontece quando a linha é atualizada com `disabled`.

## Evento de ação (`genova-row-action`)

| Campo | Tipo |
| --- | --- |
| `rowId` | string |
| `actionId` | string |

Emitido somente para ação disponível, com `bubbles` e `composed`.

## Ícone (catálogo)

Mapa de nome para caminho SVG, compartilhado por `genova-icon`, pela grade e pelo avatar.

- Nomes existentes: `check`, `close`, `plus`, `search`, `info`, `warning`, `chevron`, `user`.
- Nomes novos ou compartilhados: `edit`, `block`, `enable`, `delete`, `lock`, `chevron-right`, `camera`, `upload`.
- Nome desconhecido: cai em `info`, como hoje.

## Aviso (`genova-toast`)

| Campo | Tipo | Regra |
| --- | --- | --- |
| `title` | string, opcional | Novo. Destaque acima da mensagem |
| `message` | string | Texto do aviso |
| `status` | `info` \| `success` \| `error` | Cor do aviso |
| `open` | boolean | Visível quando `true` |
| `locale` | string | Idioma do rótulo de fechar. Padrão `pt-BR` |

Transição: `open = true` → clique em fechar → `open = false` e evento `genova-close`.

## Sessão de recorte (`genova-image-cropper`)

Estado interno: imagem decodificada, enquadramento (`zoom` de 1 a 4, `offsetX`, `offsetY`), motivo de rejeição, indicador de salvamento e nome e tipo do arquivo de entrada.

Estados e transições:

1. `vazio` → `load(files)` aceito → `pronto`.
2. `vazio` ou `pronto` → `load(files)` recusado → `vazio`, com o motivo preenchido e evento `genova-crop-reject` (`reason`).
3. `pronto` → arrastar, setas, `+` ou `-`, ou zoom → `pronto`, com novo enquadramento sempre dentro da imagem.
4. `pronto` → Salvar → `salvando` → `vazio`, com evento `genova-crop` (`result`).
5. `pronto` → Cancelar → `vazio`, com evento `genova-crop-cancel`.

Regras:

- Tipo e tamanho: `AVATAR_UPLOAD_CONFIG` do core (JPG, PNG e WEBP, até 5 MB).
- Zoom: de 1 a 4.
- Área de recorte: quadrada e sempre dentro da imagem.

## Resultado do recorte (`PhotoCropResult<Blob>`)

| Campo | Valor |
| --- | --- |
| `blob` | JPEG gerado em canvas, qualidade 0,9 |
| `mimeType` | `image/jpeg`, sempre no recorte público |
| `fileName` | Nome original com extensão `.jpg` |
| `width` e `height` | 512 |

## Chaves de texto novas (core)

`table.unavailable`, `toast.close`, `imageCrop.moveHint`, `imageCrop.zoom`, `imageCrop.cancel` e `imageCrop.confirm`. Cada uma existe em `pt`, `en` e `es`, e no tipo de chaves.

## Relacionamentos

- Grade → linhas → ações. Uma linha tem de zero a três ações.
- Ação disponível → evento para o app, com `rowId` e `actionId`.
- Recorte → resultado → app. O elemento não envia nada ao servidor; o app decide o upload.
