# Research: 015-auth0-mgmt-token-cache

## Onde guardar

- **Decision**: campo privado por instância de `Auth0Gateway`.
- **Rationale**: o Admin cria o gateway uma vez no container memoizado
  (`src/server/di/server-container.ts`), então a instância vive enquanto o processo viver. Evita
  misturar credenciais de configurações diferentes e estado global entre testes.
- **Alternatives**: variável de módulo (precisaria de chave por tenant/client); Redis ou banco
  (infra nova, persistiria token).

## Cálculo da validade

- **Decision**: `expiresAt = início do pedido + expires_in * 1000`; reaproveitar se
  `expiresAt - Date.now() >= 300_000`.
- **Rationale**: contar do início é conservador em relação à latência. `Date.now()` é controlável
  com fake timers, sem mudar o construtor.
- **Alternatives**: ler `exp` do JWT (decodificação desnecessária); validade fixa (proibida pela
  spec); relógio injetado (parâmetro novo sem outro uso).

## Single-flight

- **Decision**: guardar a `Promise` em andamento e limpá-la em `finally`.
- **Rationale**: todos recebem o mesmo resultado ou a mesma rejeição; nada de erro fica retido.
- **Alternatives**: biblioteca de memoização (dependência nova para poucas linhas).

## Separação em módulos

- **Decision**: `request-management-token.ts` (HTTP) e `management-token-cache.ts` (política).
- **Rationale**: gateway já passa de 100 linhas; a política fica testável sozinha.

## Resposta de sucesso fora do esperado

- **Decision**: sem `access_token` string não vazia, o resultado é devolvido como hoje e não é
  guardado. Sem `expires_in` numérico finito e positivo, idem.
- **Rationale**: mantém o comportamento atual (FR-007) sem reter dado inválido.

## Revogação e mudança de scopes

- **Decision**: não invalidar em 401/403 das chamadas administrativas.
- **Rationale**: fora do pedido; exigiria nova tentativa em cada chamada. Limitação registrada na
  spec: reiniciar ou republicar o app descarta o token.
