# Feature Specification: Sessão renovável, verificação de e-mail e avatar padrão no Shared

**Feature Branch**: `feature/017-shared-session-email-verify-avatar`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Shared 0.9.0 (Entrega 1 de `New/decisoes-erp-meu-perfil-e-auth0.md`): avatar padrão no lugar das iniciais; recorte de foto em WebP 512x512; sessão do BFF com refresh token e cookie criptografado; erro de e-mail não verificado com código fixo; caso de uso de verificação de e-mail por link com hash de uso único e reenvio limitado; teste real com Auth0 desligado por padrão; build que limpa `dist/`; release 0.9.0."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Entender por que o login foi recusado e confirmar o e-mail (Priority: P1)

Como pessoa usuária recém-criada (cliente do ERP ou administrador), quero receber um aviso claro de que meu e-mail ainda não foi confirmado e poder confirmá-lo pelo link recebido, para conseguir entrar sem pedir ajuda ao suporte.

**Why this priority**: sem isso, o usuário recém-criado vê "credenciais inválidas" sem saber o motivo, e o provisionamento Admin → ERP não fecha o ciclo de primeiro acesso.

**Independent Test**: criar um usuário com e-mail não confirmado, tentar entrar (recebe o aviso próprio), abrir o link do e-mail e entrar com sucesso.

**Acceptance Scenarios**:

1. **Given** um usuário com e-mail não confirmado e senha correta, **When** ele tenta entrar, **Then** o app consumidor recebe um erro de acesso recusado com o código fixo `email_not_verified` (e não "credenciais inválidas"), que pode ser traduzido na tela.
2. **Given** um usuário com senha errada, **When** ele tenta entrar, **Then** continua recebendo o erro de credenciais inválidas, sem revelar se o e-mail existe.
3. **Given** um link de confirmação válido, **When** a tela do app repassa o código do link e o endereço de confirmação do Auth0, **Then** o usuário é localizado pelo código, o e-mail é marcado como confirmado, o código é invalidado e o usuário é encaminhado ao endereço de confirmação do Auth0.
4. **Given** o mesmo link usado uma segunda vez, **When** a verificação é pedida de novo, **Then** ela é recusada, porque o código é de uso único.
5. **Given** um link com mais de 24 horas desde o pedido do e-mail, **When** a verificação é pedida, **Then** ela é recusada por expiração e o usuário pode pedir um novo link.

---

### User Story 2 - Receber um novo link de confirmação (Priority: P2)

Como pessoa usuária cujo link expirou ou se perdeu, quero pedir um novo e-mail de confirmação na tela de login, para não depender de um administrador.

**Why this priority**: o link vale 24 horas; sem reenvio, qualquer atraso trava o primeiro acesso.

**Independent Test**: pedir reenvio duas vezes em menos de um minuto e conferir que só o primeiro é atendido; pedir para um e-mail inexistente e conferir que a resposta é idêntica.

**Acceptance Scenarios**:

1. **Given** um usuário com e-mail não confirmado, **When** ele pede o reenvio, **Then** um novo e-mail é solicitado em nome do aplicativo correto (ERP ou Admin), um novo código é emitido e a validade de 24 horas é renovada.
2. **Given** um pedido de reenvio nos últimos 60 segundos, **When** outro chega, **Then** ele não gera novo e-mail.
3. **Given** 5 reenvios no mesmo dia para o mesmo usuário, **When** o sexto chega, **Then** ele não gera novo e-mail.
4. **Given** um e-mail inexistente, já confirmado, ou fora do limite, **When** o reenvio é pedido, **Then** a resposta é sempre a mesma mensagem genérica.

---

### User Story 3 - Sessão que não derruba o usuário a cada expiração (Priority: P2)

Como pessoa usuária do ERP, quero continuar logada enquanto uso o sistema, e como time de segurança quero que os tokens da sessão não sejam legíveis por quem obtiver o cookie, para que o app repasse o token de acesso à API sem expor credenciais.

**Why this priority**: o ERP passa a repassar o token de acesso ao backend Go (Entregas 3, 6 e 7). Hoje o BFF não guarda esse token, descarta o refresh token e usa um cookie apenas assinado.

**Independent Test**: logar, deixar o token de acesso vencer e fazer uma requisição; conferir que a sessão continua e que o conteúdo do cookie não é legível sem a chave.

**Acceptance Scenarios**:

1. **Given** um login bem-sucedido, **When** a sessão é criada, **Then** o BFF guarda o token de acesso e o refresh token num cookie `HttpOnly` criptografado, separado do cookie de sessão atual.
2. **Given** um token de acesso vencido e um refresh token válido, **When** o app o pede, **Then** o BFF renova de forma transparente e atualiza o cookie.
3. **Given** um refresh token inválido, revogado ou expirado, **When** a renovação falha, **Then** a sessão é encerrada e o usuário é levado ao login.
4. **Given** um cookie adulterado ou criptografado com outra chave, **When** o app o lê, **Then** ele é rejeitado como ausente.
5. **Given** o Auth0 com ou sem CPF e segredo de configuração do app nos tokens, **When** o usuário entra, **Then** o login funciona nos dois casos.

---

### User Story 4 - Ver um avatar padrão e enviar fotos já no tamanho final (Priority: P3)

Como pessoa usuária, quero ver um desenho padrão de pessoa quando não tenho foto, e que a foto que eu enviar seja recortada em formato quadrado leve, para a identidade visual ser consistente e o armazenamento não estourar.

**Why this priority**: destrava a tela "Meu perfil" do ERP (Entrega 7), mas não bloqueia a sessão nem a verificação de e-mail.

**Independent Test**: renderizar o componente de avatar sem foto e recortar uma imagem de teste, conferindo o desenho padrão e o arquivo gerado.

**Acceptance Scenarios**:

1. **Given** um avatar sem foto, **When** ele é exibido, **Then** aparece o desenho padrão (pessoa dentro de um círculo) e não as iniciais.
2. **Given** uma foto removida, **When** o avatar é exibido, **Then** volta ao desenho padrão.
3. **Given** uma imagem enviada pelo usuário, **When** ele conclui o recorte, **Then** o arquivo gerado tem 512×512 px em WebP.
4. **Given** uma imagem de origem em JPG, PNG ou WebP, **When** o recorte é concluído, **Then** o formato de saída é sempre WebP.

---

### User Story 5 - Validar a verificação contra o Auth0 de verdade, só quando quiser (Priority: P3)

Como mantenedor, quero um teste real com um usuário de teste no Auth0, desligado por padrão, para validar o fluxo de ponta a ponta sem gastar a cota do provedor de e-mail nem poluir a base de usuários nas execuções normais.

**Why this priority**: valida os supostos do desenho (§5.3 e §6 do registro de decisões) antes de remover a consulta redundante de e-mail verificado.

**Independent Test**: rodar a suíte normal (o teste real não executa) e rodar com o interruptor ligado (o teste real executa e limpa o que criou).

**Acceptance Scenarios**:

1. **Given** a suíte rodada sem o interruptor, **When** ela termina, **Then** nenhum pedido real ao Auth0 foi feito.
2. **Given** o interruptor ligado, **When** o teste real roda, **Then** ele cria um usuário de teste, valida o bloqueio por e-mail não verificado e remove o usuário ao final, mesmo se falhar.

---

### Edge Cases

- Endereço de confirmação (`u`) fora do HTTPS, de outro domínio que não o do Auth0 ou de outro caminho que não o esperado: rejeitado, sem redirecionar; nunca se redireciona ao endereço de callback do app sem conferir.
- O endereço `u` contém credencial do Auth0: não pode ir para logs de acesso, relatórios de erro nem mensagens de exceção.
- Um scanner de e-mail que apenas abre o link por GET não consome a verificação (o consumo só ocorre no POST).
- Código inexistente, já usado ou vazio: mesma resposta de recusa, sem diferenciar.
- Duas verificações simultâneas com o mesmo código: apenas uma vence.
- Ticket `u` expirado no Auth0 depois de o banco já marcar o e-mail como confirmado: o login continua decidido pelo Auth0; o espelho no banco é acertado no login.
- Tokens que não cabem no limite de cerca de 4 KB de um cookie: a sessão deve ser guardada em mais de um cookie, ou a falha deve ser explícita e testada.
- Renovações simultâneas do mesmo refresh token (duas abas): uma só renovação efetiva, sem derrubar a sessão.
- Imagem de origem corrompida ou de formato não suportado: o recorte recusa com mensagem traduzida, sem gerar arquivo.
- Foto com proporção não quadrada: o recorte respeita a área escolhida pelo usuário, sem distorcer.
- Teste real ligado sem credenciais de teste configuradas: falha com mensagem clara, sem tocar no Auth0.

## Requirements *(mandatory)*

### Functional Requirements

**Sessão e tokens**

- **FR-001**: O login MUST pedir ao Auth0 o acesso offline, para receber um refresh token além do token de acesso.
- **FR-002**: O BFF MUST guardar o token de acesso e o refresh token num cookie `HttpOnly` criptografado, separado do cookie de sessão atual, que continua válido para identificar a sessão.
- **FR-003**: O cookie MUST ser ilegível e infalsificável sem a chave do app; cookie adulterado ou de outra chave MUST ser tratado como ausente.
- **FR-004**: O BFF MUST renovar o token de acesso quando ele vencer (ou faltar pouco para vencer), de forma transparente, e MUST encerrar a sessão quando a renovação for recusada.
- **FR-005**: O comportamento MUST funcionar tanto com os tokens atuais (que contêm CPF e segredo de configuração do app) quanto com tokens sem esses dados.
- **FR-006**: O BFF MUST obter o segredo de configuração do app a partir dos metadados do usuário no Auth0 quando ele não vier nos tokens, para que a retirada futura dessas claims (Entrega 2, adiada) não quebre o login.

**Erro de e-mail não verificado**

- **FR-007**: Quando as credenciais estiverem corretas e o Auth0 recusar por e-mail não verificado, o BFF MUST devolver ao app um erro 403 com o código fixo `email_not_verified`, em vez de "credenciais inválidas".
- **FR-008**: Credenciais erradas MUST continuar produzindo o erro de credenciais inválidas, sem revelar a existência do e-mail.
- **FR-009**: A consulta extra de "e-mail verificado" feita hoje depois do login MUST permanecer até o teste real (US5) confirmar que o erro do Auth0 basta; só então MUST ser removida.

**Verificação de e-mail**

- **FR-010**: O pacote MUST oferecer um caso de uso de verificação que receba o código (`h`) e o endereço de confirmação do Auth0 (`u`) e execute, nesta ordem: validar `u`; localizar o usuário pelo código; conferir a validade; marcar o e-mail como confirmado; invalidar o código; devolver o endereço para o app redirecionar.
- **FR-011**: O código MUST ser um GUID v4, comparado por igualdade, sem criptografia, de **uso único**; ao ser usado, o campo MUST ficar vazio (ausência de valor, não texto vazio).
- **FR-012**: A validade do código MUST ser de 24 horas contadas a partir do pedido do e-mail (não da criação do usuário), e MUST ser renovada no reenvio.
- **FR-013**: O endereço `u` MUST ser aceito somente se for HTTPS, do domínio exato do Auth0 do ambiente e do caminho esperado de verificação; caso contrário, a verificação MUST ser recusada sem efeito colateral.
- **FR-014**: A verificação MUST ocorrer só por POST. O GET da tela do app apenas exibe "Confirmando…" e repassa os dados; nenhum estado é alterado por GET.
- **FR-015**: As respostas da verificação MUST sair com `Cache-Control: no-store` e `Referrer-Policy: no-referrer`; `u` MUST NOT aparecer em logs, relatórios de erro nem mensagens de exceção.
- **FR-016**: Recusas por código inexistente, usado, vazio ou expirado MUST ter resposta externa indistinguível entre si quanto à existência do usuário.
- **FR-017**: A localização do usuário pelo código e a gravação do resultado MUST ocorrer por contrato de repositório definido no pacote, implementado por cada app (Admin e ERP/Go), sem schema nem SQL no Shared.
- **FR-018**: O e-mail de confirmação MUST ser pedido ao Auth0 em nome do aplicativo correto (ERP para clientes; Admin para administradores), nunca pelo aplicativo global.
- **FR-019**: O reenvio MUST limitar a 1 pedido por minuto e 5 por dia por usuário, e MUST responder sempre a mesma mensagem, qualquer que seja o resultado (inexistente, já confirmado, fora do limite, enviado).
- **FR-020**: O endereço de callback do app (`app_url_callback`) e o código da verificação (`email_verify_hash`) MUST ficar no **`user_metadata`** do usuário no Auth0 (decisão do §5.3 do registro). Risco aceito e registrado: se algum aplicativo pedir o escopo `update:current_user_metadata`, o usuário poderia alterar o endereço; por isso nenhum aplicativo do Genova pode pedir esse escopo, e a verificação nunca confia no endereço do metadado sem conferir `u` (FR-013). Reavaliar `app_metadata` caso o risco deixe de ser aceitável.

**Avatar e recorte**

- **FR-021**: O componente de avatar MUST exibir o desenho padrão (pessoa dentro de um círculo, embutido no próprio componente, sem arquivo externo) sempre que não houver foto, no lugar das iniciais.
- **FR-022**: O componente de recorte MUST sempre entregar imagem de **512×512 px em WebP**, a partir de origem JPG, PNG ou WebP, com qualquer proporção de origem.
- **FR-023**: Os textos novos visíveis MUST existir em `pt-BR`, `en-US` e `es-ES`, com fallback para `pt-BR`.

**Teste real, build e release**

- **FR-024**: Deve existir um teste real contra um Auth0 de teste com usuário descartável, **desligado por padrão** e ligado por interruptor explícito; ele MUST limpar o que criou, mesmo em falha.
- **FR-025**: O build MUST limpar o `dist/` antes de empacotar, para que os `.tgz` não carreguem arquivos de versões antigas.
- **FR-026**: A entrega MUST gerar os pacotes `@genovalv/*` na versão **0.9.0**, pelo gitflow, como as versões 0.7.0 e 0.8.0.

### Key Entities *(include if feature involves data)*

- **Código de verificação de e-mail (`email_verify_hash`)**: GUID v4 de uso único, único por usuário, com momento de expiração; vive no banco de cada app e nos metadados do usuário no Auth0.
- **Sessão do BFF**: cookie de sessão atual (identidade) mais cookie criptografado com token de acesso e refresh token.
- **Pedido de reenvio**: contagem por usuário em janela de 1 minuto e de 1 dia, usada para limitar os reenvios.
- **Avatar padrão**: desenho único embutido no componente.
- **Imagem recortada**: arquivo 512×512 px em WebP produzido pelo componente de recorte.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% das tentativas de login com e-mail não confirmado e senha correta mostram o aviso de e-mail não confirmado em vez de credenciais inválidas.
- **SC-002**: Uma pessoa usuária confirma o e-mail em até 3 interações (abrir o e-mail, clicar no link, entrar) sem intervenção de suporte.
- **SC-003**: Um link usado ou vencido nunca confirma o e-mail uma segunda vez (0 reutilizações bem-sucedidas nos testes).
- **SC-004**: Mais de 5 reenvios por dia, ou mais de 1 por minuto, para o mesmo usuário geram 0 e-mails adicionais.
- **SC-005**: Nenhuma resposta do reenvio ou da verificação permite distinguir "usuário inexistente" de "usuário existente" por conteúdo ou status.
- **SC-006**: Uma sessão com token de acesso vencido e refresh token válido continua sem pedir novo login; o conteúdo do cookie não é legível sem a chave.
- **SC-007**: Nenhum valor do endereço `u` aparece em logs ou relatórios de erro nos testes.
- **SC-008**: Toda imagem recortada tem exatamente 512×512 px, em WebP, e pesa menos de 2 MB (o limite de envio da feature "Meu perfil").
- **SC-009**: A suíte padrão roda sem nenhum pedido real ao Auth0; o teste real só roda quando ligado.
- **SC-010**: Os `.tgz` 0.9.0 não contêm arquivos órfãos de versões anteriores.

## Assumptions

- A configuração externa (Auth0, Resend, Action de bloqueio, modelo de e-mail) já está feita em desenvolvimento (Entrega 0); esta spec não a altera.
- **Allow Offline Access** na API do ERP precisa estar ativo, mesmo em desenvolvimento, para o refresh token existir; a conferência é do mantenedor (§8.2, Entrega 0, e §9 do registro).
- O Shared **não** guarda segredo, não acessa banco e não implementa tela: os contratos de repositório e os casos de uso ficam aqui; as telas, o banco e o repasse ao Go ficam em cada app.
- A retirada de CPF e do segredo dos tokens (Entrega 2) fica **fora desta spec** e só ocorre depois da publicação da 0.9.0; esta spec garante apenas que o BFF funcione com e sem essas claims.
- O código de verificação tem a mesma forma para clientes do ERP e para administradores; cada app define seu endereço de callback.
- Validade do token de acesso (sugestão de 3600 s) é configuração do Auth0, ainda a confirmar pelo mantenedor; o BFF lê a validade devolvida pelo Auth0.
- Fora de escopo: alterar a Action ou as claims do Auth0, back-channel logout, bloqueio de usuário, tabelas do Go e do Admin, tela "Meu perfil" e armazenamento de fotos.
- Depende da 0.8.0 já publicada; a spec `016` (perfil e dados no Admin) não é pré-requisito.
