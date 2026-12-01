# Data Model: 017

O Shared **não tem banco**. Estes são os tipos e contratos que ele define; a persistência é de cada app (Go no ERP, Postgres do Admin).

## `TokenSet` (core)

| Campo | Tipo | Regra |
| --- | --- | --- |
| `accessToken` | string | Repassado ao Go como `Authorization: Bearer` |
| `refreshToken` | string | Só no cookie criptografado |
| `accessExpiresAt` | number (epoch ms) | Calculado de `expires_in` do Auth0 |

Cookie: `genova_tokens` = JWE compacto de `TokenSet`; 1 a 3 cookies se passar de ~3,5 KB.

## Campos que cada app deve ter no usuário (contrato)

| Campo | Tipo | Regras |
| --- | --- | --- |
| `email_verified` | boolean | Espelho do Auth0; acertado no login |
| `email_verify_hash` | GUID v4, **único**, **NULL** quando usado | Nunca `''` |
| `email_verify_expires_at` | timestamptz, NULL | Preenchido ao **pedir** o e-mail; renovado no reenvio |

## Estados do código de verificação

```text
criado (hash, expires NULL) → e-mail pedido (expires = +24 h) → usado (hash NULL) 
                                      ↘ reenvio (novo hash, expires = +24 h)
                                      ↘ vencido (verificação recusada; pedir reenvio)
```

## Contagem de reenvio (`IResendCounter`)

Janela de 60 s e de 24 h por `userId`. Armazenamento definido por cada app.
