# Contrato: verificação de e-mail e reenvio

Fonte de verdade para **Shared (017)**, **Go (`000100`)**, **Admin (`022`)** e **Next (`000150`)**. Origem: `decisoes-erp-meu-perfil-e-auth0.md` §5.3 e §5.3.1.

## Criação do usuário (feita pelo app dono do usuário)

1. Gravar no banco: `email_verified = false`, `email_verify_hash = <GUID v4>`, `email_verify_expires_at = NULL`.
2. Criar no Auth0: `email_verified: false`, `verify_email: false`, `user_metadata { app_url_callback, email_verify_hash }` (+ `genova_admin` para admins).
3. Pedir o e-mail: `POST /api/v2/jobs/verification-email` com `user_id` e **`client_id` do app**. Se aceito, gravar `email_verify_expires_at = agora + 24 h`.

## Link do e-mail (modelo "Verification Email (Link)")

```text
{{ user.user_metadata.app_url_callback }}?h={{ user.user_metadata.email_verify_hash }}&u={{ url | url_encode }}
```

## Tela do app (GET)

Mostra "Confirmando…", **não altera estado**, e repassa `h` e `u` por POST ao BFF.

## Verificação (POST)

`POST <bff>/auth/verify-email` com corpo `{ "h": "<guid>", "u": "<url>" }`.

| Passo | Regra |
| --- | --- |
| 1 | `u` deve ser HTTPS, do domínio exato do Auth0 do ambiente e do caminho esperado; senão recusa |
| 2 | Achar usuário por `email_verify_hash = h`; ausente → recusa |
| 3 | `email_verify_expires_at >= agora`; senão recusa |
| 4 | Atomicamente: `email_verified = true`, `email_verify_hash = NULL`, `email_verify_expires_at = NULL` |
| 5 | Responder `200 { "redirectUrl": "<u>" }`; a tela redireciona |

Recusa: `400 { "code": "verify_failed" }`, **idêntica** para todos os motivos. Cabeçalhos em toda resposta: `Cache-Control: no-store`, `Referrer-Policy: no-referrer`. `u` nunca vai para log.

## Reenvio

`POST <bff>/auth/resend-verification` com `{ "email": "<e-mail>" }`.

- Limite por usuário: 1/min e 5/dia (`IResendCounter`).
- Se usuário existe, não confirmado e dentro do limite: novo `email_verify_hash` (GUID v4), `email_verify_expires_at = agora + 24 h`, atualizar `user_metadata.email_verify_hash` no Auth0, pedir o e-mail com o `client_id` do app.
- Resposta **sempre** `202 { "message": "resend_requested" }`.

## Erro de login

`403 { "message": "email_not_verified" }` quando a senha confere e o e-mail não foi confirmado; `401 Invalid credentials` nos demais casos.

## Interfaces (em `@genovalv/core`)

```ts
interface IEmailVerificationRepository {
  findByHash(hash: string): Promise<{ userId: string; expiresAt: Date | null } | null>;
  markVerified(userId: string, hash: string): Promise<boolean>; // false se outro venceu
  issueNewHash(userId: string, hash: string, expiresAt: Date): Promise<void>;
}
interface IResendCounter {
  tryConsume(userId: string, now: Date): Promise<boolean>; // 1/min e 5/dia
}
```
