# Contrato: `IAuth0Gateway.obtainManagementToken`

Assinatura inalterada
(`packages/core/src/domain/server-auth/iauth0-gateway.ts`):

```ts
obtainManagementToken(): Promise<
  { ok: true; token: string } | { ok: false; status: number; errorBody: string }
>;
```

| Garantia | Antes | Depois |
| --- | --- | --- |
| Chaves do resultado de sucesso | `ok`, `token` | iguais (a validade não é exposta) |
| Recusa HTTP | `ok: false`, `status`, `errorBody` | igual |
| Falha de rede / JSON ilegível | `Promise` rejeitada | igual |
| Requisição ao provedor | uma por chamada | só quando não há token utilizável nem pedido em andamento |
| Corpo da requisição (`client_credentials`, fallback de client, `audience`) | atual | igual |

Sem export novo em `@genovalv/server` e sem mudança no construtor de `Auth0Gateway`.
