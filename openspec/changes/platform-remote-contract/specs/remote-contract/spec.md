## ADDED Requirements

### Requirement: Atributos de entrada do remote
O contrato SHALL definir os atributos que o shell repassa a todo remote web component: `tenant-id`, `locale`, `theme`, `support-mode` e `base-path`. O `@genovalv/core` MUST exportar a constante `GENOVA_REMOTE_ATTRIBUTES` com esses nomes e a interface `GenovaRemoteContext { tenantId: string; locale: SupportedLocale; theme: GenovaRemoteTheme; supportMode: boolean; basePath: string }`. Não existe atributo nem modo `sandbox`.

#### Scenario: Constantes de atributos
- **WHEN** um remote importa `GENOVA_REMOTE_ATTRIBUTES` de `@genovalv/core`
- **THEN** obtém exatamente `tenant-id`, `locale`, `theme`, `support-mode` e `base-path`

#### Scenario: Locale restrito aos suportados
- **WHEN** um shell monta `GenovaRemoteContext` com `locale: 'fr-FR'`
- **THEN** o compilador TypeScript MUST acusar erro de tipo

#### Scenario: support-mode booleano
- **WHEN** o shell está em sessão de suporte
- **THEN** o atributo `support-mode` está presente (atributo booleano HTML) e `supportMode` é `true`; fora de suporte o atributo está ausente

### Requirement: tenant-id é a empresa ativa e não é confiável
O `tenant-id` SHALL ser a empresa ativa obtida da sessão do BFF e repassada pelo shell como atributo. O contrato MUST declarar que o atributo é apenas contexto de UI e não é confiável: BFF e API Go MUST validar o vínculo usuário↔tenant em toda chamada.

#### Scenario: Atributo adulterado
- **WHEN** o `tenant-id` de um remote é alterado no DOM para outra empresa
- **THEN** o contrato documenta que BFF/API Go rejeitam chamadas sem vínculo usuário↔tenant e o remote não obtém dados da outra empresa

#### Scenario: Admin da plataforma com tenant da matriz
- **WHEN** o admin da plataforma (vinculado à empresa matriz criada no `/setup`) entra no ERP
- **THEN** o shell repassa o `tenant-id` da matriz e os remotes funcionam para testes

### Requirement: Eventos de saída do web component
O remote web component SHALL comunicar o shell somente pelos eventos `genova-navigate`, `genova-title`, `genova-session-expired` e `genova-ready`, disparados como `CustomEvent` com `{ bubbles: true, composed: true }`. O `@genovalv/core` MUST exportar a constante `GENOVA_REMOTE_EVENTS` e o mapa de tipos `GenovaRemoteEventDetailMap` (`genova-navigate`: `{ path: string; replace?: boolean }`; `genova-title`: `{ title: string }`; `genova-session-expired`: `{}`; `genova-ready`: `{}`).

#### Scenario: Navegação atravessa Shadow DOM
- **WHEN** um remote dentro de Shadow DOM dispara `genova-navigate` com `{ path: '/finance/payables' }`
- **THEN** o shell recebe o evento no host do slot, com `detail.path` tipado

#### Scenario: Path de navegação inseguro
- **WHEN** `genova-navigate` chega com `path` absoluto (`https://...`), protocol-relative (`//host`) ou com `\`
- **THEN** `isGenovaRemoteMessage` retorna `false` (`isSafeRemotePath`)

#### Scenario: Evento fora do contrato
- **WHEN** código tipado tenta referenciar `GenovaRemoteEventDetailMap['genova-sandbox']`
- **THEN** o compilador TypeScript MUST acusar erro

### Requirement: iframe same-origin com cookie HttpOnly
Remotes em iframe SHALL ser servidos no mesmo domínio `erp` (por path), para que o cookie `HttpOnly` flua ao BFF sem expor JWT ao JavaScript. Se o iframe usar o atributo `sandbox`, ele MUST incluir `allow-same-origin allow-scripts`.

#### Scenario: Sandbox incompleto
- **WHEN** o shell cria o iframe com `sandbox="allow-scripts"` apenas
- **THEN** o contrato classifica a configuração como inválida (cookie same-origin não flui)

### Requirement: postMessage apenas de UI com origin validado
`postMessage` MUST ser usado somente para os eventos de UI (`genova-navigate`, `genova-title`, `genova-session-expired`, `genova-ready`) e MUST NOT transportar token ou credencial. O receptor MUST validar `event.origin` contra a lista de origens permitidas. O `@genovalv/core` MUST exportar `GenovaRemoteMessage`, `isGenovaRemoteMessage(data)` e `isAllowedRemoteOrigin(origin, allowedOrigins)`.

#### Scenario: Mensagem válida de origem permitida
- **WHEN** o shell recebe `{ type: 'genova-title', detail: { title: 'Dashboard' } }` de `https://erp.<dominio>`
- **THEN** `isAllowedRemoteOrigin` retorna `true`, `isGenovaRemoteMessage` retorna `true` e o shell atualiza o título

#### Scenario: Origem não permitida
- **WHEN** chega mensagem válida de origem fora da lista
- **THEN** `isAllowedRemoteOrigin` retorna `false` e a mensagem é descartada

#### Scenario: Payload fora do contrato
- **WHEN** chega `{ type: 'genova-token', detail: { jwt: '...' } }` ou payload não-objeto
- **THEN** `isGenovaRemoteMessage` retorna `false`

#### Scenario: Mensagem com campo extra de credencial
- **WHEN** chega `{ type: 'genova-ready', detail: {}, token: 'x' }`
- **THEN** `isGenovaRemoteMessage` retorna `false`

### Requirement: Convenção de entrada e timeout
O core SHALL exportar `GENOVA_REMOTES_PREFIX` (`/_remotes`), `GENOVA_REMOTE_ENTRY_FILE` (`remote-entry.js`), `GENOVA_REMOTE_READY_TIMEOUT_MS` (15 000) e os helpers `genovaRemoteTagName(id)` (`genova-<id>-app`) e `genovaRemoteEntryUrl(id)` (`/_remotes/<id>/remote-entry.js`), idênticos ao contrato operacional do shell.

#### Scenario: Derivação por id
- **WHEN** o shell ou um remote chama `genovaRemoteTagName('finance')` e `genovaRemoteEntryUrl('finance')`
- **THEN** obtém `genova-finance-app` e `/_remotes/finance/remote-entry.js`

### Requirement: Lazy load por rota
O shell SHALL carregar o bundle (ou criar o iframe) de um remote somente quando a rota sob seu `basePath` for aberta, baixando apenas o framework do módulo aberto.

#### Scenario: Rota de outro módulo
- **WHEN** o usuário está em `/finance/`
- **THEN** nenhum bundle de `sales`, `hr` ou outro remote é baixado

### Requirement: Isolamento de falha do remote
Falha ao carregar ou executar um remote SHALL ficar contida no slot do remote: o shell MUST exibir estado de erro no slot e continuar operando (header, menu e navegação para outros módulos).

#### Scenario: Bundle indisponível
- **WHEN** o bundle de `/fiscal/` retorna erro de rede
- **THEN** o slot mostra erro com opção de tentar novamente e o menu do shell continua navegável

### Requirement: Documentação normativa do contrato
O repositório SHALL conter `docs/remote-contract.md` descrevendo atributos, eventos, regras de iframe/postMessage/origin/`sandbox`, cookie `HttpOnly` same-origin, lazy load, isolamento de falha, `tenant-id` não confiável e o cenário do admin com tenant da matriz, referenciando os tipos exportados pelo `@genovalv/core`. O README MUST apontar para esse documento.

#### Scenario: Doc publicado
- **WHEN** um dev de remote abre `docs/remote-contract.md`
- **THEN** encontra a tabela de atributos, a tabela de eventos com `detail`, as regras de segurança e os nomes dos tipos TS

### Requirement: Passo E2E admin no ERP com tenant da matriz
A suíte `e2e-flow/` SHALL ganhar o passo "admin da plataforma entra no ERP com tenant da matriz". Enquanto ERP shell/BFF não suportarem o fluxo, o passo MUST existir marcado como pendente (`test.fixme`) com referência a esta change.

#### Scenario: Passo registrado
- **WHEN** a suíte `e2e-flow` é listada
- **THEN** o passo aparece (ativo ou `fixme`) após o onboarding da matriz
