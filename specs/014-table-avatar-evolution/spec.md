# Feature Specification: Evolução da tabela de listagem e do avatar com foto

**Feature Branch**: `014-table-avatar-evolution`

**Created**: 2026-11-28

**Status**: Draft

**Input**: User description: "Evoluir `genova-table` e `genova-avatar` conforme as imagens de referência
(listagem 'Empresas clientes' e 'Foto do perfil · estados'). Grid com células ricas, ações por
linha, estados vazio/carregando/erro, layout mobile, ordenação e seleção de linhas; paginação
anterior/próxima. Avatar com todos os estados da imagem, modal de recorte, JPG/PNG/WebP até 5 MB,
tamanhos 72/36/32/24 px e estados no menu superior."

## User Scenarios & Testing *(mandatory)*

Atores: **pessoa usuária** dos portais `Admin`, `ERP` e `FactoryFloor` e **app consumidor**
(o portal que usa os componentes, fornece os dados e executa as operações).

### User Story 1 - Listar registros com conteúdo rico e ações (Priority: P1)

A pessoa usuária consulta uma listagem como "Empresas clientes": cada linha mostra nome com
texto secundário, documento em fonte monoespaçada, selo de situação colorido, botões ou texto
informativo e ações por ícone. Abaixo, vê o intervalo exibido e avança ou volta de página.

**Why this priority**: sem células ricas e ações, nenhum portal consegue montar a listagem de
referência com o componente compartilhado.

**Independent Test**: montar a listagem de referência com dados de exemplo e acionar cada botão,
ação e controle de página.

**Acceptance Scenarios**:

1. **Given** colunas e linhas com os tipos de conteúdo acima, **When** a tabela é exibida,
   **Then** cada célula aparece conforme seu tipo, com a coluna de ações alinhada à direita.
2. **Given** uma ação habilitada, **When** é acionada por clique ou teclado, **Then** o app é
   informado de qual ação e de qual linha se trata.
3. **Given** uma ação desabilitada, **When** a pessoa tenta acioná-la, **Then** ela aparece
   esmaecida e nada é informado ao app.
4. **Given** 6 registros em uma única página, **When** a paginação compacta é exibida, **Then**
   mostra "1–6 de 6" com anterior e próxima desabilitados.
5. **Given** uma listagem existente que usa apenas texto simples, **When** a biblioteca é
   atualizada, **Then** ela continua funcionando sem alteração no app.

---

### User Story 2 - Trocar a foto do perfil com recorte (Priority: P2)

A pessoa usuária aciona o avatar, ou solta um arquivo sobre ele, enquadra a foto no modal de
recorte e confirma. O avatar mostra o progresso do envio e o resultado.

**Why this priority**: é a segunda entrega pedida e tem valor independente da listagem.

**Independent Test**: com um app de exemplo que simula o envio, trocar a foto por clique, por
teclado e por arrastar, forçando sucesso e falha.

**Acceptance Scenarios**:

1. **Given** um avatar editável, **When** o mouse passa sobre ele, **Then** a foto escurece,
   aparece o ícone de câmera e a dica "Alterar foto".
2. **Given** o avatar com foco de teclado, **When** a pessoa pressiona Enter ou Espaço,
   **Then** o modal de troca de foto abre.
3. **Given** um arquivo arrastado sobre o avatar, **When** está sobre ele, **Then** aparecem
   contorno tracejado e ícone de envio; **When** é solto e é válido, **Then** o recorte abre.
4. **Given** um recorte confirmado, **When** o app informa progresso de 60%, **Then** o avatar
   mostra anel de progresso e "60%" e não aceita nova troca.
5. **Given** um envio em andamento, **When** o app informa sucesso, **Then** a nova foto aparece
   com anel e selo de sucesso e o avatar volta ao normal em 3 segundos.
6. **Given** um envio em andamento, **When** o app informa falha, **Then** a foto anterior é
   mantida, com anel e selo de erro, e é possível tentar outra troca.
7. **Given** o modal aberto, **When** a pessoa cancela ou pressiona Esc, **Then** nada é
   enviado, a foto não muda e o foco volta ao avatar.
8. **Given** um arquivo de tipo não aceito ou acima do limite, **When** é escolhido ou solto,
   **Then** o recorte não prossegue e uma mensagem explica o motivo.

---

### User Story 3 - Ordenar, selecionar e acompanhar o estado da listagem (Priority: P3)

A pessoa usuária ordena por uma coluna, seleciona uma ou várias linhas e entende quando a lista
está carregando, vazia ou com erro.

**Why this priority**: amplia o uso da tabela, mas a listagem básica já entrega valor sem isso.

**Independent Test**: alternar ordenação, seleção e os três estados em uma listagem de exemplo.

**Acceptance Scenarios**:

1. **Given** uma coluna ordenável, **When** o cabeçalho é acionado, **Then** o indicador alterna
   entre crescente e decrescente e o app recebe a coluna e a direção.
2. **Given** seleção habilitada, **When** "selecionar todas" é marcado, **Then** todas as linhas
   visíveis ficam selecionadas e o app recebe a lista de linhas selecionadas.
3. **Given** só parte das linhas selecionada, **When** a tabela é exibida, **Then**
   "selecionar todas" aparece em estado parcial.
4. **Given** carregamento, ausência de registros ou erro informados pelo app, **When** a tabela
   é exibida, **Then** mostra o estado correspondente; no erro, oferece "Tentar novamente".

---

### User Story 4 - Usar em tela estreita e no menu superior (Priority: P4)

A pessoa usuária consulta a listagem no celular sem rolagem horizontal da página, e reconhece o
avatar em listas, no modo compacto e no menu superior.

**Why this priority**: é adaptação de apresentação sobre as histórias anteriores.

**Independent Test**: exibir a listagem em 390 px e o avatar nos quatro tamanhos e no menu.

**Acceptance Scenarios**:

1. **Given** largura menor que 768 px, **When** a listagem é exibida, **Then** cada linha vira um
   cartão com rótulo por campo, mantendo ações, seleção e ordenação disponíveis.
2. **Given** os tamanhos 72, 36, 32 e 24 px, **When** o avatar é exibido com foto ou iniciais,
   **Then** permanece circular e legível.
3. **Given** o avatar no menu superior, **When** está em repouso, com mouse em cima ou com o menu
   aberto, **Then** mostra, respectivamente, sem anel, anel claro ou anel forte.

### Edge Cases

- Imagem que não carrega: volta para as iniciais; uma nova foto informada é tentada de novo.
- Foto ainda carregando: espaço reservado neutro do mesmo tamanho, sem salto de layout.
- Nome vazio: mostra a inicial padrão já usada hoje.
- Somente leitura: sem selo de câmera, dica, foco de edição ou reação a arquivos arrastados.
- Mais de um arquivo solto de uma vez: recusado com mensagem.
- Arquivo com extensão aceita mas conteúdo corrompido: mensagem de erro, sem recorte.
- Item arrastado que não é arquivo: ignorado.
- Textos longos nas células: não podem sobrepor colunas vizinhas nem as ações.
- Troca das linhas (ex.: nova página): a seleção reflete somente linhas ainda presentes.
- Total igual a zero: a paginação compacta mostra "0 de 0" com os dois botões desabilitados; o
  texto do modo numerado não muda.
- Linha sem nenhuma ação: coluna de ações vazia, mantendo o alinhamento.

## Requirements *(mandatory)*

### Functional Requirements

**Tabela**

- **FR-001**: A tabela MUST suportar células com: texto simples, texto principal com secundário,
  texto monoespaçado, selo de situação (sucesso, erro, alerta, neutro), grupo de botões
  (principal e secundário, com ícone opcional) e texto informativo esmaecido.
- **FR-002**: A tabela MUST suportar uma coluna de ações por ícone, definidas por linha, cada uma
  com nome acessível e podendo ser desabilitada.
- **FR-003**: Botões e ações MUST informar ao app a ação e o identificador estável da linha. A
  tabela MUST NOT decidir regras de negócio sobre quando uma ação é permitida.
- **FR-004**: Os formatos atuais (lista de títulos e linhas de texto) MUST continuar funcionando.
- **FR-005**: Colunas marcadas como ordenáveis MUST informar coluna e direção ao app e indicar a
  ordenação atual visual e acessivelmente. A reordenação dos dados é responsabilidade do app.
- **FR-006**: A seleção MUST ser opcional, desativada por padrão, com caixa por linha e
  "selecionar todas" (marcado, desmarcado, parcial) limitada às linhas exibidas.
- **FR-007**: A tabela MUST apresentar os estados carregando, vazio e erro, este com pedido de
  nova tentativa ao app.
- **FR-008**: Abaixo de 768 px, a tabela MUST apresentar as linhas como cartões rotulados.

**Paginação**

- **FR-009**: A paginação MUST oferecer um modo compacto com intervalo ("1–6 de 6"), anterior e
  próxima. O modo numerado atual MUST continuar sendo o padrão.
- **FR-010**: Todos os textos visíveis e nomes acessíveis da paginação, nos dois modos, MUST
  seguir o idioma escolhido.

**Avatar: exibição**

- **FR-011**: O avatar MUST apresentar os estados: sem foto (iniciais), com foto, carregando,
  imagem não carregada e somente leitura.
- **FR-012**: A edição MUST ser ativada explicitamente. Sem isso, o avatar permanece apenas de
  exibição, como hoje, preservando os usos existentes.
- **FR-013**: Quando editável, MUST apresentar selo de câmera, estado de mouse em cima com dica,
  foco de teclado visível e estado de arquivo arrastado sobre a foto.
- **FR-014**: O avatar MUST suportar 72, 36, 32 e 24 px e continuar aceitando os demais tamanhos
  já em uso. Os estados completos de edição são exigidos no tamanho de 72 px.
- **FR-015**: O menu superior compartilhado MUST apresentar o avatar nos estados normal, mouse em
  cima e menu aberto, sem selo de câmera.

**Avatar: escolha, recorte e envio**

- **FR-016**: Acionar o avatar editável MUST abrir um modal onde se pode escolher ou soltar um
  arquivo. Soltar um arquivo válido no avatar MUST abrir o mesmo modal já no recorte.
- **FR-017**: O recorte MUST ser quadrado, com prévia circular, permitir mover e ampliar a imagem
  por mouse, toque e teclado, e oferecer confirmar e cancelar.
- **FR-018**: MUST aceitar JPG, PNG e WebP de até 5 MB (limite inclusive). O app MUST poder
  alterar o limite de tamanho.
- **FR-019**: Ao confirmar, o componente MUST entregar ao app a imagem recortada. Ele MUST NOT
  enviar, armazenar ou transmitir a imagem por conta própria.
- **FR-020**: O app MUST poder informar: enviando (com percentual), sucesso e falha.
- **FR-021**: No sucesso, o destaque MUST sumir em 3 segundos. Na falha, MUST manter a foto
  anterior; o destaque de erro permanece até nova tentativa ou novo estado informado pelo app.

**Gerais**

- **FR-022**: Todos os textos novos (incluindo dica, modal, erros e estados da tabela) MUST
  existir em pt-BR, en-US e es-ES, com retorno para pt-BR.
- **FR-023**: Tudo MUST ser operável por teclado, com mudanças de estado anunciadas a leitores de
  tela; cor não pode ser o único indicador de situação, sucesso ou erro.
- **FR-024**: Os componentes MUST funcionar de forma equivalente nos três portais, inclusive com
  renderização no servidor.
- **FR-025**: O visual MUST seguir o `DESIGN.md` e as imagens de referência; em divergência,
  prevalecem os tokens do `DESIGN.md` e a diferença é registrada no plano.
- **FR-026**: A entrega MUST ser publicada como versão 0.7.0 (adições compatíveis), com README
  atualizado e exemplos de todos os estados no ambiente de demonstração.

### Key Entities

- **Coluna**: identificador, título, alinhamento, se é ordenável.
- **Linha**: identificador estável, conteúdo por coluna, ações disponíveis, se está selecionada.
- **Ação de linha**: identificador, nome acessível, ícone, se está desabilitada.
- **Situação de envio da foto**: parado, enviando (percentual), sucesso, falha.
- **Restrições de arquivo**: tipos aceitos e tamanho máximo.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A listagem "Empresas clientes" da referência é reproduzida com todas as suas
  colunas, 6 linhas e paginação sem que o app crie componente visual próprio para as células.
- **SC-002**: Os 11 estados de foto, os 4 tamanhos e os 3 estados de menu da referência podem ser
  demonstrados individualmente.
- **SC-003**: Uma pessoa troca a foto em menos de 30 segundos, descontado o tempo de envio.
- **SC-004**: 100% das ações das histórias 1 a 3 podem ser concluídas somente com teclado.
- **SC-005**: Em 390 px de largura, não há rolagem horizontal da página.
- **SC-006**: Os usos existentes de tabela, paginação e avatar funcionam sem nenhuma mudança.
- **SC-007**: Nos três idiomas, nenhum texto novo ou da paginação aparece fora do idioma.

## Assumptions

- Busca, filtros e o botão "Nova empresa" continuam na barra de listagem existente
  (`genova-list-toolbar`); ajustes visuais nela estão fora do escopo.
- Título, trilha de navegação e demais itens do menu superior da imagem estão fora do escopo.
- Ordenação por uma coluna de cada vez; filtro, ordenação e paginação de dados são do app.
- A seleção vale para as linhas exibidas; não há "selecionar todos de todas as páginas".
- Ações em lote sobre a seleção ficam por conta do app.
- Confirmação de ações destrutivas (ex.: excluir) é responsabilidade do app.
- O modal sem arquivo escolhido mostra a área de escolha; a referência não traz esse desenho.
- A imagem recortada é entregue quadrada, com no máximo 512 × 512 px, sem ampliar originais
  menores; a máscara circular é só de apresentação.
- Remover foto, capturar pela câmera do dispositivo e girar a imagem estão fora do escopo.
- Imagens animadas são tratadas como estáticas (primeiro quadro).
- A validação do componente é de conveniência; o app e o backend continuam obrigados a validar o
  arquivo recebido.
