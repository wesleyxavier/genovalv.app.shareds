# Research: 014-table-avatar-evolution

## R1. Entrega de células ricas em três frameworks

- **Decision**: modelo declarativo (união discriminada `TableCell`) tipado em `@genovalv/core` e
  renderizado pelo Lit. Ações voltam por `CustomEvent`.
- **Rationale**: mesmo objeto em Angular, React e Vue; sem templates por framework; testável.
- **Alternatives**: `slot` por célula (nomes dinâmicos e light DOM verboso em cada app); funções
  de render com `TemplateResult` (acopla os apps ao Lit).
- **Trade-off**: tipo de célula novo exige mudança na biblioteca. Sem HTML arbitrário (evita XSS).

## R2. Compatibilidade dos formatos atuais

- **Decision**: `columns` aceita `string | TableColumn` e `rows` aceita `string[] | TableRow`.
  Helpers puros normalizam; linhas legadas recebem o índice como id.
- **Alternatives**: propriedades novas em paralelo (duas APIs para manter).

## R3. Layout em cartões

- **Decision**: mesmo DOM, com `@media (max-width: 767.98px)`, rótulo por `data-label` e papéis
  ARIA explícitos (mudar `display` remove a semântica de tabela). Ordenação e "selecionar todas"
  ganham uma barra própria no modo cartão, porque o cabeçalho fica oculto.
- **Alternatives**: `matchMedia` com dois templates (arriscado em SSR); container query (a spec
  define o corte pela largura da tela).

## R4. Modal de troca e recorte

- **Decision**: elemento interno `genova-avatar-crop-dialog` sobre `<dialog>` nativo
  (`showModal`), que oferece contenção de foco e Esc. Foco volta ao avatar ao fechar.
- **Rationale**: `genova-modal` não contém nem devolve o foco, tem "Fechar" fixo em pt-BR e emite
  `genova-close` com `composed`, que vazaria do avatar para o app.
- **Alternatives**: corrigir o `genova-modal` (amplia o escopo e afeta usos atuais).
- **Trade-off**: dois diálogos na biblioteca até o `genova-modal` ser revisto.
- **Teste**: guardar chamada de `showModal`, pois o suporte no happy-dom não foi verificado.

## R5. Recorte sem dependência nova

- **Decision**: canvas nativo e Pointer Events. Geometria em funções puras no core; zoom de 1x a
  4x por controle deslizante e teclas `+`/`-`; mover por arraste e setas.
- **Alternatives**: Cropper.js e similares (peso e estilo dentro do Shadow DOM).
- **Limite**: sem gesto de pinça; no toque o zoom usa o controle deslizante.
- **Decodificação**: `createImageBitmap` com `imageOrientation: 'from-image'`; falha vira
  `unreadable`. Arquivo de 0 byte também vira `unreadable`.

## R6. Formato da imagem recortada (precisa de aprovação)

- **Decision proposta**: entrada JPEG sai em JPEG (qualidade 0,9); PNG e WebP saem em PNG.
- **Rationale**: preserva transparência; JPEG e PNG são gerados pelo canvas nos navegadores-alvo.
- **Alternatives**: sempre WebP (menor, mas nem todo navegador gera WebP pelo canvas); sempre
  JPEG (perde transparência).

## R7. Validação de arquivo

- **Decision**: reutilizar `validateUploadFile` com `AVATAR_UPLOAD_CONFIG` (JPG, PNG, WebP,
  `5 * 1024 * 1024` bytes). `max-size-bytes` sobrescreve o limite.

## R8. Estado de envio

- **Decision**: o avatar nunca troca `src` sozinho. O app informa `uploadState` e
  `uploadProgress` e, no sucesso, atualiza `src`. Assim a falha mantém a foto anterior.
- Após 3 s de `success`, o avatar volta `uploadState` para `idle` e emite
  `genova-upload-settled`, para o app sincronizar. O timer é cancelado ao desconectar.

## R9. i18n

- **Decision**: chaves `table.*`, `pagination.*` e `avatar.*` em `LOGIN_TRANSLATIONS`, via
  `createTranslator(locale)`; atributo `locale` em cada componente (padrão `pt-BR`).
- **Alternatives**: dicionário separado (contraria o `AGENTS.md`).
- **Nota**: textos fixos de `genova-app-header`, `genova-modal` e `genova-list-toolbar` ficam
  fora desta entrega.

## R10. Avatar no menu superior

- **Decision**: o botão do `genova-app-header` passa a renderizar `genova-avatar` (36 px,
  decorativo), com nova propriedade `userAvatarSrc` (`user-avatar-src`). Anéis via CSS no botão
  (`:hover` e `[aria-expanded="true"]`). O avatar ganha `initials` para respeitar `userInitials`.
- O header deve garantir o registro do `genova-avatar`, mesmo se registrado isoladamente.
- Nos testes atuais do header, não achei verificação do texto das iniciais dentro do botão.

## R11. Referência visual

- **Achado**: a constitution e a FR-025 citam `DESIGN.md` e `design/`, mas a busca não achou o
  arquivo da `Genova Cloud Console` no workspace Genova (só `DESIGN.md` de outros projetos).
- **Decision**: usar `packages/tokens/src/tokens.css` como fonte dos tokens e as imagens em
  [design/](design/) como referência de layout.
- **Mudança visível**: as iniciais passam de fundo lilás claro para roxo sólido com texto branco,
  como na imagem; isso altera a aparência dos avatares já em uso, sem exigir mudança de código.

## R12. DOM de teste da tabela

- **Achado**: o happy-dom 17.6.3 descarta `<tr>`, `<th>` e `<td>` com atributos dinâmicos em
  templates do Lit (`Detected duplicate attribute bindings`). Reproduzido em teste mínimo.
- **Decision** (aprovada pelo usuário durante a implementação): `jsdom` como `devDependency` de
  `packages/elements`, só nos testes que montam a tabela (`// @vitest-environment jsdom`). Os
  demais seguem em `happy-dom`. A tabela continua usando `<table>` nativa.
- **Alternatives**: atualizar o happy-dom (afeta todos os testes; correção não verificada);
  tabela com `div` e ARIA (perde a semântica nativa por causa da ferramenta de teste).
- **Nota**: `jsdom` 31 exige Node `^22.22.2`, `^24.15.0` ou `>=26`.

## R13. `Blob` no core sem tipagem de DOM

- **Achado**: `packages/core` compila só com `lib: ES2022`; `Blob` não é tipo garantido ali.
- **Decision**: `PhotoCropResult<TBlob extends PhotoBlob = PhotoBlob>`, com `PhotoBlob`
  estrutural (`size`, `type`). Apps no navegador usam `PhotoCropResult<Blob>`, e é o que o
  avatar emite em `genova-photo-crop`.

## R14. Validação do quickstart (T046) e diferenças para as referências

Os 10 cenários foram executados no Storybook em Chromium, por script e pelo E2E. Comparação
visual por captura de tela, sem medição pixel a pixel. Diferenças observadas:

| Item | Referência | Implementado |
| --- | --- | --- |
| Tipografia | maior | proporcionalmente menor (`tokens.css` define raiz de 13 px) |
| Setas da paginação compacta | ícones | caracteres `<` e `>`, claros quando desabilitados |
| Botão "Nova empresa" (story) | roxo sólido | cinza; o `genova-button` não foi alterado (fora do escopo) |
| Mouse em cima, foco e arraste (story de estados) | desenhos fixos | só aparecem com interação |
| Cabeçalho "Ações" sem linhas | sem desenho | some, pois depende de linhas com ações |
| Modo cartão e barra de ordenação/seleção | sem desenho | definidos em R3 |

- O arraste foi simulado com eventos do navegador; não foi arrastado um arquivo do sistema.
- Orientação EXIF: validada com imagem sintética (`Orientation=6`) no E2E.
- Toque em aparelho real e leitores de tela não foram testados.

## R15. Botão do menu superior em pixels

- **Achado**: com a raiz em 13 px, `2.25rem` deixava o botão menor que o avatar de 36 px e a foto
  cobria os anéis.
- **Decision**: botão com `36px`; coberto por `playground/e2e/top-menu-avatar.spec.ts`.
