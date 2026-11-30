# Quickstart: validação da 015

Pré-requisito: `npm install` na raiz da worktree. Nenhum tenant Auth0 é necessário; os testes
usam `fetch` simulado.

```powershell
npm run build
```

```powershell
npm run test --workspace=@genovalv/server
```

Cenários 1 a 3, 10 e 11 em `management-token-cache.test.ts`; 4 a 9 em
`management-token-failures.test.ts`.

| # | Cenário | Esperado |
| --- | --- | --- |
| 1 | 100 chamadas sequenciais com `expires_in: 86400` | 1 `fetch` |
| 2 | Restante de exatamente 300 s | reaproveita |
| 3 | Restante de 299 s | nova emissão e token novo |
| 4 | 10 chamadas simultâneas | 1 `fetch`, mesmo resultado |
| 5 | Recusa 401 compartilhada e depois sucesso | todos recebem a recusa; depois novo `fetch` |
| 6 | Rejeição de rede e depois sucesso | rejeição propagada; depois novo `fetch` |
| 7 | `expires_in` ausente, `0`, negativo, texto | token devolvido; sem reaproveitamento |
| 8 | `expires_in` menor que 300 | chamada seguinte emite de novo |
| 9 | Falha na renovação | devolve a falha, não o token anterior |
| 10 | `getUserMetadata` e `getUserEmailVerified` na mesma instância | 1 emissão |
| 11 | Duas instâncias | uma emissão por instância |

Os testes existentes de `packages/server/tests/` devem passar sem mudar expectativas (SC-005).
