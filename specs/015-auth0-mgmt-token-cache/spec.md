# Feature Specification: Cache do token administrativo do Auth0

**Feature Branch**: `feature/015-auth0-mgmt-token-cache`

**Created**: 2026-11-28

**Status**: Draft

**Input**: User description: "Cache em memória do Auth0 Management token em `@genovalv/server`: reaproveitar o token enquanto válido, renovar quando faltarem menos de 5 minutos, compartilhar a requisição em andamento, não guardar erros nem respostas sem validade, sem mudar a assinatura pública nem a configuração do Auth0."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Reaproveitar a credencial administrativa válida (Priority: P1)

Como mantenedor de um app que usa o pacote compartilhado, quero que a credencial administrativa já emitida seja reaproveitada enquanto estiver válida, para que provisionamento, ticket de senha e verificações de login não peçam uma nova a cada operação.

**Why this priority**: é o ganho central. Hoje cada operação administrativa pede uma credencial nova.

**Independent Test**: executar duas operações administrativas seguidas na mesma instância e contar os pedidos de credencial.

**Acceptance Scenarios**:

1. **Given** uma instância sem credencial guardada, **When** a primeira operação pede a credencial, **Then** ocorre um pedido ao provedor e a credencial é devolvida.
2. **Given** uma credencial guardada com 5 minutos ou mais de validade restante, **When** outra operação a pede, **Then** a mesma credencial é devolvida sem novo pedido.
3. **Given** uma credencial guardada com menos de 5 minutos de validade restante, **When** uma operação a pede, **Then** ocorre um novo pedido e a nova credencial substitui a anterior.

---

### User Story 2 - Pedidos simultâneos geram uma só emissão (Priority: P2)

Como mantenedor, quero que operações simultâneas sem credencial válida aguardem o mesmo pedido, para que um pico de logins não gere uma rajada de emissões.

**Why this priority**: sem isso, o reaproveitamento não protege o momento de maior concorrência (instância recém-iniciada ou credencial vencendo).

**Independent Test**: disparar várias operações ao mesmo tempo numa instância sem credencial e contar os pedidos.

**Acceptance Scenarios**:

1. **Given** nenhuma credencial válida, **When** 10 operações a pedem ao mesmo tempo, **Then** ocorre um único pedido e as 10 recebem o mesmo resultado.
2. **Given** um pedido compartilhado que termina em recusa ou falha de rede, **When** ele termina, **Then** todas as operações que aguardavam recebem a mesma falha, e a próxima operação faz um novo pedido.

---

### User Story 3 - Falhas e respostas incompletas não ficam guardadas (Priority: P3)

Como mantenedor, quero que o comportamento de erro continue igual ao atual, para que uma recusa temporária não persista e os fluxos alternativos já existentes sigam funcionando.

**Why this priority**: evita regressão, em especial no provisionamento, que usa o status de recusa para escolher um caminho alternativo.

**Independent Test**: simular recusa seguida de sucesso e conferir o resultado de cada chamada.

**Acceptance Scenarios**:

1. **Given** o provedor recusa o pedido, **When** a operação recebe o resultado, **Then** recebe o mesmo status e corpo de erro de hoje, e nada é guardado.
2. **Given** uma resposta de sucesso sem validade informada, ou com validade inválida, **When** a credencial é devolvida, **Then** ela serve à chamada atual (e às que já aguardavam) e não é reaproveitada depois.
3. **Given** uma resposta de sucesso com validade menor que 5 minutos, **When** outra operação posterior pede a credencial, **Then** ocorre um novo pedido.

---

### Edge Cases

- Validade informada como zero, negativa, texto ou valor não finito: tratada como ausente.
- Validade restante exatamente igual a 5 minutos: a credencial ainda é reaproveitada.
- Falha de rede ou resposta ilegível: a falha chega ao chamador como hoje, e o pedido em andamento é descartado.
- Falha numa renovação (menos de 5 minutos restantes): a falha é devolvida; a credencial anterior não é usada como substituta.
- Permissões alteradas no provedor, ou credencial revogada, durante a validade: a instância continua usando a credencial guardada até a renovação ou até ser encerrada.
- Duas instâncias do gateway (configurações ou processos diferentes): cada uma guarda a própria credencial.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O pacote compartilhado MUST guardar, apenas em memória e por instância do gateway, a credencial administrativa emitida com sucesso e o seu momento de expiração.
- **FR-002**: A expiração MUST ser calculada a partir da validade informada pelo provedor, contada desde o início do pedido, sem validade padrão presumida.
- **FR-003**: Com 5 minutos ou mais de validade restante, a credencial MUST ser reaproveitada; com menos, MUST ser pedida uma nova.
- **FR-004**: Enquanto houver um pedido em andamento, novas chamadas MUST aguardar esse pedido em vez de iniciar outro.
- **FR-005**: Recusas, falhas de rede e respostas ilegíveis MUST NOT ser guardadas; a chamada seguinte MUST fazer um novo pedido.
- **FR-006**: Resposta de sucesso sem validade numérica positiva MUST NOT ser guardada.
- **FR-007**: A forma de pedir a credencial e o formato do resultado (sucesso, ou status e corpo de erro) MUST permanecer inalterados; os apps consumidores não precisam mudar código.
- **FR-008**: Todas as operações do pacote que precisam da credencial administrativa MUST usar o mesmo reaproveitamento.
- **FR-009**: A credencial MUST NOT ser persistida, registrada em log nem exposta ao cliente/navegador.
- **FR-010**: A mudança MUST NOT exigir nova variável de ambiente nem alteração de configuração no Auth0.

### Key Entities

- **Credencial administrativa guardada**: valor da credencial e momento de expiração; existe somente na memória de uma instância.
- **Pedido em andamento**: emissão ainda sem resposta, compartilhada por quem chega enquanto ela não termina.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Numa instância ativa, 100 operações administrativas sequenciais dentro da validade geram exatamente 1 emissão de credencial.
- **SC-002**: 10 operações simultâneas sem credencial válida geram exatamente 1 emissão.
- **SC-003**: Após uma falha, a operação seguinte tenta emitir de novo em 100% dos casos.
- **SC-004**: Os apps consumidores adotam a nova versão sem alterar código nem configuração, apenas atualizando o pacote.
- **SC-005**: Os testes já existentes do pacote continuam passando sem alteração nas suas expectativas.

## Assumptions

- O reaproveitamento vale enquanto a instância estiver ativa. Em hospedagem serverless (Vercel), cada instância nova emite a própria credencial. Não há cache compartilhado entre instâncias.
- A margem de 5 minutos é fixa, não configurável.
- Não há operação manual para limpar a credencial guardada, nem nova tentativa automática quando uma chamada administrativa a recusa. Reiniciar ou publicar de novo o app descarta a credencial.
- Pelo código atual, a verificação de login do Admin pode pedir a credencial quando o JWT não traz os dados de setup, ou quando o e-mail verificado não é obtido por outro meio. A frequência real no ambiente publicado não foi medida.
- A versão é um incremento **PATCH** sobre a versão presente na `develop` no momento da implementação: `0.7.1` se a `014` (que prevê `0.7.0`) já tiver sido mergeada, senão `0.6.2`.

## Out of Scope

- Aplicação M2M própria no Auth0 e lista de scopes (PLT-02).
- Cache compartilhado ou persistente (banco, Redis etc.).
- Atualização do pacote vendorizado no Admin (change separada no repositório do Admin).
- Reaproveitar as chaves de verificação de JWT ou outros tokens.
