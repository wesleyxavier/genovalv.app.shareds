> **Aprovação:** use cases e cenários aprovados pelo agente com base em decisões do usuário (brief de plataforma, seção 2). Este repo entrega tipos, helpers puros, doc e passo E2E; a execução real do contrato acontece no ERP shell e nos remotes. "Frontend Unit" = Vitest (`@genovalv/core`, ambiente `node`); "Frontend E2E" = `e2e-flow/` (Playwright). Blocos Backend omitidos (validação de vínculo usuário↔tenant é implementada no BFF/API Go, fora deste repo).

## UC-01: Shell monta remote web component com contexto

**Ator:** ERP shell
**Tipo:** `Frontend only`
**Pré-condição:** usuário autenticado; sessão do BFF com empresa ativa; `MenuItem` com `kind: 'web-component'` e `basePath`.

### Fluxo Principal
1. Usuário abre rota sob `basePath` do remote.
2. Shell faz lazy import do bundle do remote.
3. Shell cria o elemento e seta `tenant-id`, `locale`, `theme`, `base-path` e, se em suporte, `support-mode` (nomes de `GENOVA_REMOTE_ATTRIBUTES`).
4. Remote emite `genova-ready` e `genova-title`.
5. Shell remove loading e atualiza título.

### Fluxos Alternativos
- **2a.** Bundle falha → erro no slot, shell segue (isolamento).
- **4a.** Remote não emite `genova-ready` em tempo hábil → slot em erro com "tentar novamente" (timeout: Open Question).
- **4b.** Remote emite `genova-session-expired` → shell inicia fluxo de reautenticação.

### Cenários de Teste — Frontend Unit
- **Given** `GENOVA_REMOTE_ATTRIBUTES`
  **When** inspecionado
  **Then** é `['tenant-id','locale','theme','support-mode','base-path']` (readonly)
- **Given** `GenovaRemoteContext`
  **When** tipado com `locale: 'fr-FR'`
  **Then** `// @ts-expect-error` é satisfeito

### Cenários de Teste — Frontend E2E
- **Given** admin da plataforma autenticado no Admin, vinculado à matriz do `/setup`
  **When** entra no ERP
  **Then** o ERP abre com o tenant da matriz (`test.fixme` até ERP shell/BFF suportarem)

---

## UC-02: Remote comunica shell via CustomEvent

**Ator:** Remote web component
**Tipo:** `Frontend only`
**Pré-condição:** remote montado no slot do shell.

### Fluxo Principal
1. Remote navega internamente e dispara `genova-navigate` `{ path }` com `bubbles` e `composed`.
2. Shell atualiza a URL sem recarregar.
3. Remote dispara `genova-title` `{ title }`; shell atualiza o título.

### Fluxos Alternativos
- **1a.** `path` fora do `basePath` do remote → shell trata como navegação para outro módulo (lazy load do outro remote).

### Cenários de Teste — Frontend Unit
- **Given** `GENOVA_REMOTE_EVENTS`
  **When** inspecionado
  **Then** contém exatamente `genova-navigate`, `genova-title`, `genova-session-expired`, `genova-ready`
- **Given** `GenovaRemoteEventDetailMap`
  **When** acessa `['genova-navigate']`
  **Then** o tipo é `{ path: string; replace?: boolean }`

### Cenários de Teste — Frontend E2E
- N/A neste repo (coberto no ERP shell).

---

## UC-03: Remote iframe envia evento de UI por postMessage

**Ator:** Remote iframe (dashboard/reports)
**Tipo:** `Frontend only`
**Pré-condição:** iframe servido no mesmo domínio `erp` por path; cookie `HttpOnly` da sessão.

### Fluxo Principal
1. Remote chama o BFF com cookie (sem token no JS).
2. Remote envia `parent.postMessage({ type: 'genova-ready', detail: {} }, origemDoShell)`.
3. Shell valida `isAllowedRemoteOrigin(event.origin, allowed)` e `isGenovaRemoteMessage(event.data)`.
4. Shell processa o evento.

### Fluxos Alternativos
- **3a.** Origem não permitida → descarta.
- **3b.** Payload fora do contrato ou com campo extra (ex.: `token`) → descarta.
- **1a.** iframe com atributo `sandbox` sem `allow-same-origin allow-scripts` → cookie/JS não funcionam; regra documentada exige ambos.

### Cenários de Teste — Frontend Unit
- **Given** `allowed = ['https://erp.exemplo.test']`
  **When** `isAllowedRemoteOrigin('https://erp.exemplo.test', allowed)` / `('https://evil.test', allowed)`
  **Then** `true` / `false`
- **Given** payloads `{type:'genova-title',detail:{title:'X'}}`, `{type:'genova-token',detail:{}}`, `null`, `'str'`, `{type:'genova-ready',detail:{},token:'x'}`, `{type:'genova-navigate',detail:{}}`
  **When** `isGenovaRemoteMessage(payload)`
  **Then** só o primeiro retorna `true`

### Cenários de Teste — Frontend E2E
- N/A neste repo (coberto no ERP shell).

---

## UC-04: Dev de remote consulta o contrato

**Ator:** Dev de remote
**Tipo:** `Frontend only`
**Pré-condição:** Shareds publicado com a versão do contrato.

### Fluxo Principal
1. Abre `docs/remote-contract.md` (link no README).
2. Importa tipos/constantes do `@genovalv/core`.

### Cenários de Teste — Frontend Unit
- **Given** o build do core
  **When** `dist/index.d.ts` é inspecionado
  **Then** contém `GenovaRemoteContext`, `GenovaRemoteKind`, `GenovaRemoteEventDetailMap`, `GenovaRemoteMessage`, `GENOVA_REMOTE_ATTRIBUTES`, `GENOVA_REMOTE_EVENTS`, `isGenovaRemoteMessage`, `isAllowedRemoteOrigin`
