# Feature Specification: Grade com ações, ícones, recorte de imagem e aviso com título

**Feature Branch**: `feature/016-shared-profile-and-admin-data-ui`

**Created**: 2026-11-30

**Status**: Draft

**Input**: User description: "Pedido do Admin (feature 019, contrato shared-elements) ao Shareds, versão 0.8.0: grade com ações por linha em genova-table; genova-icon com lápis, bloquear, confirmar em círculo, lixeira, cadeado e câmera; novo genova-image-cropper com arrastar, zoom e saída JPEG 512×512, operável por teclado; e title no genova-toast."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Grade com ações por linha (Priority: P1)

Como desenvolvedor de um app Genova, quero montar listas com colunas, título e subtítulo nas células, etiquetas de situação e ações por linha usando a grade compartilhada, para que nenhum app precise criar tabela própria.

**Why this priority**: bloqueia as listas de Usuários e Empresas do Admin. A constituição proíbe grade própria nos apps.

**Independent Test**: renderizar uma grade com linhas com e sem ações, incluindo uma ação bloqueada e uma disponível; acionar a disponível e conferir o evento recebido.

**Acceptance Scenarios**:

1. **Given** colunas com alinhamentos diferentes e células com título e subtítulo, **When** a grade é exibida, **Then** cada célula mostra seu título e subtítulo no alinhamento da coluna.
2. **Given** uma linha com situação "Ativa" na variante de sucesso e outra "Desabilitada" na variante neutra, **When** a grade é exibida, **Then** cada situação aparece como etiqueta na variante informada.
3. **Given** uma linha com as ações editar, desabilitar e excluir, **When** o usuário aciona "Excluir", **Then** o app recebe um único evento com o identificador da linha e o identificador da ação.
4. **Given** uma ação bloqueada, **When** o usuário passa o ponteiro sobre ela, foca ou tenta acioná-la, **Then** a ação aparece esmaecida, é anunciada como indisponível e nenhum evento é emitido.
5. **Given** uma grade sem linhas, **When** é exibida, **Then** mostra o estado vazio com a mensagem informada pelo app.

---

### User Story 2 - Ícones de ação e de bloqueio (Priority: P1)

Como usuário administrativo, quero reconhecer editar, desabilitar, habilitar, excluir, campo bloqueado e trocar foto pelos ícones, com dica e nome acessível, para não depender só da cor.

**Why this priority**: os ícones são usados pelas ações da grade (história 1) e pelos campos bloqueados.

**Independent Test**: exibir cada um dos seis ícones isoladamente e conferir desenho, nome acessível e dica.

**Acceptance Scenarios**:

1. **Given** o catálogo de ícones, **When** lápis, bloquear, confirmar em círculo, lixeira, cadeado e câmera são exibidos, **Then** cada um aparece com o desenho correspondente.
2. **Given** um ícone usado como ação, **When** o usuário passa o ponteiro sobre ele ou o foca, **Then** a dica mostra o nome da ação informado pelo app (por exemplo, "Editar", "Desabilitar", "Habilitar", "Excluir").
3. **Given** um ícone apenas decorativo, **When** um leitor de tela percorre a página, **Then** o ícone é ignorado.

---

### User Story 3 - Recorte de imagem com arrastar e zoom (Priority: P2)

Como admin, quero escolher uma foto, arrastar a imagem, ajustar o zoom e confirmar, para que a foto de perfil fique no tamanho padrão, usando mouse ou teclado.

**Why this priority**: a troca de foto em "Meus dados" depende dele. Não bloqueia as outras abas.

**Independent Test**: carregar uma imagem, mover e ampliar a área, confirmar e verificar que o resultado é JPEG de 512×512 px.

**Acceptance Scenarios**:

1. **Given** uma imagem carregada, **When** o usuário arrasta a imagem e usa o zoom, **Then** a área quadrada mostra a parte escolhida.
2. **Given** a área ajustada, **When** o usuário confirma, **Then** o app recebe uma imagem JPEG de 512×512 px.
3. **Given** a área ajustada, **When** o usuário cancela, **Then** nenhum resultado é emitido.
4. **Given** apenas o teclado, **When** o usuário move a área, ajusta o zoom, confirma ou cancela, **Then** consegue concluir cada ação com foco visível.

---

### User Story 4 - Aviso com título (Priority: P3)

Como admin, quero que os avisos (por exemplo, "Senha alterada") tenham um título em destaque acima do texto, para entender a mensagem de imediato.

**Why this priority**: melhora a apresentação. O aviso já funciona só com texto.

**Independent Test**: exibir um aviso com título e mensagem e outro só com mensagem.

**Acceptance Scenarios**:

1. **Given** um aviso com título "Senha alterada" e mensagem "Use a nova senha no próximo acesso.", **When** é exibido, **Then** o título aparece destacado acima da mensagem.
2. **Given** um aviso sem título, **When** é exibido, **Then** aparece exatamente como hoje.

---

### Edge Cases

- Ação bloqueada acionada pelo teclado: nenhum evento é emitido e o leitor de tela informa que a ação está indisponível.
- Linha sem ações: a célula de ações fica vazia e as demais colunas não mudam de posição.
- Título ou subtítulo longo: o texto é cortado com reticências, e o texto completo fica disponível na dica e para leitor de tela.
- Abaixo de 768 px: a grade usa o layout em cartões já existente, e as ações continuam acessíveis.
- Ordenação, seleção de linhas e estados de visualização existentes: continuam iguais para quem não usa as ações novas.
- Imagem menor que a área de recorte: o zoom mínimo impede área vazia.
- Foto com orientação gravada pelo celular: é exibida na orientação correta antes do recorte.
- Confirmação sem nenhum ajuste: gera o recorte central da imagem.
- Idioma sem texto traduzido: os textos padrão usam pt-BR.
- Renderização no servidor (sem navegador): os componentes não falham e não exigem recursos do navegador.

## Requirements *(mandatory)*

### Functional Requirements

**Grade com ações por linha**

- **FR-001**: A grade MUST aceitar colunas com título e alinhamento de início ou de fim.
- **FR-002**: Uma célula MUST poder mostrar título e subtítulo.
- **FR-003**: Uma célula MUST poder mostrar uma etiqueta de situação com variante de cor semântica (sucesso, erro, alerta ou neutra).
- **FR-004**: Cada linha MUST poder ter até três ações, cada uma com ícone, dica, nome acessível e estado disponível ou bloqueado.
- **FR-005**: Uma ação bloqueada MUST aparecer esmaecida, MUST continuar alcançável por teclado e MUST ser anunciada como indisponível. Ela MUST NOT emitir evento.
- **FR-006**: Uma ação MUST poder ter variante de perigo, com destaque visual para excluir.
- **FR-007**: Ao acionar uma ação disponível, a grade MUST emitir um evento com o identificador da linha e o identificador da ação.
- **FR-008**: A grade MUST exibir estado vazio, com mensagem informada pelo app, quando não houver linhas.
- **FR-009**: Todas as ações MUST ser operáveis por teclado e anunciadas por leitor de tela.
- **FR-010**: A grade MUST ser utilizável a partir de 768 px de largura. Abaixo disso, o layout em cartões MUST manter as ações acessíveis.
- **FR-011**: Ordenação, seleção de linhas e estados de visualização existentes MUST continuar funcionando sem alteração.

**Ícones**

- **FR-012**: O catálogo de ícones MUST incluir lápis, bloquear, confirmar em círculo, lixeira, cadeado e câmera.
- **FR-013**: Ícones que transmitem ação ou estado MUST ter nome acessível e dica. Ícones decorativos MUST ser ignorados por leitor de tela.

**Recorte de imagem**

- **FR-014**: O recorte MUST mostrar uma área quadrada sobre a imagem carregada e permitir arrastar a imagem e ajustar o zoom.
- **FR-015**: Ao confirmar, o recorte MUST gerar JPEG de 512×512 px e emitir o resultado ao app.
- **FR-016**: O recorte MUST ter as ações Salvar e Cancelar. Ao cancelar, MUST NOT emitir resultado; MUST emitir apenas o aviso de cancelamento.
- **FR-017**: O recorte MUST ser operável por teclado (mover a área, ajustar o zoom, confirmar e cancelar), com foco visível.
- **FR-018**: O recorte MUST funcionar somente no navegador e MUST NOT falhar na renderização no servidor.
- **FR-019**: O recorte MUST NOT mostrar área sem imagem. O zoom mínimo MUST cobrir toda a área.

**Aviso**

- **FR-020**: O aviso MUST aceitar título além da mensagem, exibido em destaque acima do texto. Sem título, o comportamento atual MUST permanecer.

**Transversais**

- **FR-021**: Os textos padrão dos componentes (estado vazio, rótulos do recorte e nomes de ação sugeridos) MUST existir em pt-BR, en-US e es-ES.
- **FR-022**: Os componentes MUST seguir o design de referência (Genova Cloud Console) e os tokens visuais compartilhados.
- **FR-023**: A carga dos pacotes MUST NOT falhar em ambiente sem navegador.
- **FR-024**: A versão 0.8.0 MUST ser publicada para consumo pelos apps, com o README atualizado. Apps na versão 0.7.0 MUST continuar funcionando sem mudança.

### Key Entities

- **Ação de linha**: identificador, ícone, dica, nome acessível, estado (disponível ou bloqueado) e variante (padrão ou perigo).
- **Evento de ação**: identificador da linha e identificador da ação.
- **Imagem recortada**: JPEG de 512×512 px gerado a partir da área escolhida pelo usuário.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: As listas de Usuários e Empresas da feature 019 do Admin são montadas com a grade compartilhada, sem tabela própria, e a troca de foto usa o recorte compartilhado.
- **SC-002**: 100% das ações bloqueadas nos testes ficam esmaecidas e não disparam evento.
- **SC-003**: Os seis ícones aparecem com nome acessível e dica em pt-BR, en-US e es-ES.
- **SC-004**: 100% das confirmações de recorte geram JPEG de 512×512 px.
- **SC-005**: Um usuário recorta e confirma uma foto em menos de 1 minuto, com mouse ou só com teclado.
- **SC-006**: 100% dos testes existentes da grade (ordenação, seleção, estados e layout em cartões) continuam passando.
- **SC-007**: Todas as ações da grade e o recorte podem ser concluídos só com teclado nos testes de acessibilidade.

## Assumptions

- Versão proposta: **0.8.0** (minor: funções novas e compatíveis). Confirmada na aprovação da spec.
- Linhas em árvore ficam fora desta versão, pois a feature 019 não as usa.
- Até três ações por linha, no padrão do design de referência.
- Tipo e tamanho da foto seguem a regra de upload de foto já usada pelo avatar: JPG, PNG e WEBP até 5 MB, definida em `@genovalv/core`. O Admin pediu JPG e PNG; restringir só a esses formatos mudaria a regra para todos os apps (decisão a confirmar na aprovação).
- A grade já existe na versão 0.7.0, com ações por linha, etiquetas, células com subtítulo, ordenação, seleção e estados. Esta feature acrescenta o que falta; a mudança é aditiva.
- Rótulos e dicas das ações são informados pelo app. Os nomes de ação citados acima são sugestões de texto padrão.
- Referência visual: `design/senha-meus-dados.webp` (Meus dados e recorte) e `design/empresas-usuarios.webp` (grades de Empresas e Usuários), copiadas da feature 019 do Admin.
- Regras de negócio (permissões, provisionamento, empresa principal, exclusões) ficam fora do Shareds.
- Compatibilidade: as mudanças são aditivas. Os apps ERP e FactoryFloor continuam na versão atual até decidirem atualizar.
- O Admin consome esta versão na feature 019. Esta spec não altera a feature 019.

## Dependencies

- Constituição do Shareds v2.0.0 (princípios I a VI).
- Origem do pedido: contrato `shared-elements.md` da feature 019 do Admin.
- Base: `develop` na versão 0.7.0 (commit `24c2688`).
