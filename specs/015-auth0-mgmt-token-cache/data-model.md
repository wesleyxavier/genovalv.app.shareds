# Data Model: 015-auth0-mgmt-token-cache

Somente memória; nada persistido.

## Resultado da emissão (interno)

| Campo | Tipo | Observação |
| --- | --- | --- |
| `ok` | `boolean` | discriminante |
| `token` | `string` | quando `ok` |
| `expiresInSeconds` | `unknown` | `expires_in` bruto; o cache valida |
| `status`, `errorBody` | `number`, `string` | quando `ok: false` |

## Estado do `ManagementTokenCache`

| Campo | Tipo | Regra |
| --- | --- | --- |
| `cached` | `{ token: string; expiresAt: number }` opcional | só com `token` não vazio e `expiresInSeconds` finito e `> 0` |
| `pending` | `Promise` do resultado público, opcional | uma por vez; limpa ao terminar |

## Transições

| Situação | Ação |
| --- | --- |
| `cached` com restante `>= 300_000` ms | devolve `{ ok: true, token }` |
| sem `cached` utilizável e com `pending` | devolve `pending` |
| sem `cached` utilizável e sem `pending` | descarta `cached`, inicia emissão |
| emissão com sucesso e validade válida | grava `cached`, limpa `pending` |
| emissão com sucesso sem validade válida | não grava, limpa `pending` |
| recusa (`ok: false`) ou rejeição | não grava, limpa `pending`, propaga |
