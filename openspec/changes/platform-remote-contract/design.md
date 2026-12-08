## Context

- Topologia: domínios `admin` e `erp` (local e produção). O ERP vira shell com menu próprio e hospeda remotes por path no domínio `erp`:
  - **iframe:** `dashboards` (Next.js+TS+ECharts), `reports` (Next.js+TS+Blazor WASM via JS root components) — ambos com DB próprio, consolidando dados da API Go.
  - **web components:** `registrations` (Angular), `finance` (React), `factoryfloor` (React; Recebimento e Conferência/F01), `sales` (Vue), `purchasinginventory` (Vue), `fiscal` (Vue WC + API .NET 10), `transport` (Angular), `hr` (React).
- API ERP = Go. Ambiente 100% de testes (dados/certificados fictícios).
- `@genovalv/core` é TS puro (sem DOM/Node/framework), gate de 100% de cobertura; `@genovalv/elements` já usa `{ bubbles: true, composed: true }` nos eventos.
- Depende da change `remove-menu-data` (`MenuItemKind`).

## Goals / Non-Goals

**Goals:**
- Tipos, constantes e helpers puros do contrato no `@genovalv/core`.
- Documento normativo `docs/remote-contract.md`.
- Passo E2E "admin entra no ERP com tenant da matriz" registrado em `e2e-flow/`.

**Non-Goals:**
- Implementar o slot/loader no ERP shell, header, faixa vermelha, seletor de empresa (seção 6).
- Implementar remotes.
- Token S2S EdDSA (seção 3), sync de consolidado (seção 4), provisioning (seção 5), acesso de suporte (seção 7).
- Um web component "remote-host" genérico em `@genovalv/elements` (ver Open Questions).
- LGPD: a validar.

## Decisions

1. **Arquivos no core** (padrão existente `domain/{dtos,constants,helpers}`):
   - `domain/dtos/remote-contract.dto.ts`: `GenovaRemoteKind = Exclude<MenuItemKind, 'internal'>`, `GenovaRemoteTheme = 'light' | 'dark'`, `GenovaRemoteContext`, `GenovaRemoteEventName`, `GenovaRemoteEventDetailMap`, `GenovaRemoteMessage` (união discriminada por `type`).
   - `domain/constants/remote-contract.constants.ts`: `GENOVA_REMOTE_ATTRIBUTES` e `GENOVA_REMOTE_EVENTS` (`as const`).
   - `domain/helpers/remote-message.helpers.ts`: `isGenovaRemoteMessage(data: unknown): data is GenovaRemoteMessage` e `isAllowedRemoteOrigin(origin: string, allowed: readonly string[]): boolean` (comparação exata, sem curinga).
   Alternativa: colocar em `@genovalv/elements` — rejeitada, pois os remotes React/Vue/Angular/Next precisam dos tipos sem carregar Lit; core é neutro.
2. **Eventos idênticos para WC e iframe:** mesmos nomes; no WC via `CustomEvent<detail>` (`bubbles`, `composed`), no iframe via `postMessage({ type, detail })`. Um só vocabulário reduz mapeamentos.
3. **Type guard estrito (whitelist):** objeto com exatamente as chaves `type` e `detail`; `type` ∈ `GENOVA_REMOTE_EVENTS`; `detail` validado por tipo (`path` string em navigate, `title` string em title, objeto vazio nos demais). Qualquer chave extra (ex.: `token`) invalida → impede canal de credencial.
4. **Sessão em iframe por cookie `HttpOnly` same-origin:** nenhum JWT no JS; `postMessage` nunca carrega token. Se `sandbox` for usado, obrigatório `allow-same-origin allow-scripts` (sem eles o cookie/JS não funcionam).
5. **Contexto de iframe:** iframe não recebe atributos HTML; o remote obtém tenant/locale/support-mode do próprio BFF (mesma sessão same-origin). Decisão mínima: não há mensagem shell→iframe de contexto (o brief restringe `postMessage` a eventos de UI). Ver Open Questions.
6. **`support-mode` como atributo booleano HTML** (presença = true), coerente com convenção de custom elements.
7. **`tenant-id` não confiável:** documentado no contrato; validação de vínculo usuário↔tenant em toda chamada no BFF e na API Go (requisito para os repos de backend).
8. **Versão:** bump **minor** de todos os `@genovalv/*` (aditivo). Se aplicada após `remove-menu-data` (0.11.0) → **0.12.0**; número final definido no momento da release (gitflow + skill `devops-security-agent-skills-semantic-versioning`).
9. **E2E:** passo novo em `e2e-flow/` após onboarding da matriz, `test.fixme` até ERP shell/BFF suportarem.

## Risks / Trade-offs

- [Remote confiar no `tenant-id`] → doc normativo + validação no servidor (BFF/API Go).
- [Token via `postMessage`] → type guard rejeita chaves extras; doc proíbe.
- [Origem com curinga/subdomínio] → comparação exata; lista explícita de origens por ambiente.
- [Iframe com `sandbox` mal configurado quebra sessão] → regra documentada `allow-same-origin allow-scripts`.
- [`allow-same-origin` + `allow-scripts` no mesmo origin anula isolamento do sandbox] → aceito: remotes são first-party; ⚠️ perigo apenas para dados reais — reavaliar antes de produção com dados reais.
- [Divergência de versão do contrato entre remotes] → tipos versionados via semver; doc indica versão mínima.
- [Timeout de `genova-ready` mal dimensionado] → valor fica no shell (Open Question).

## Migration Plan

1. Aplicar `remove-menu-data` → aplicar esta change → release minor → `npm pack`.
2. ERP shell (seção 6) implementa slot/loader usando tipos e helpers; remotes adotam atributos/eventos.
3. BFF/API Go garantem validação de vínculo usuário↔tenant.
4. Remover `test.fixme` do passo E2E quando o fluxo existir.
5. Rollback: contrato é aditivo; consumidores permanecem na versão anterior.

## Open Questions

- Valores de `theme`: decisão mínima `'light' | 'dark'` (não há tipo de tema no Shareds hoje). Confirmar.
- Contexto do iframe: confirmar que dashboard/reports leem tenant/locale/support-mode do BFF (same-origin) em vez de query string/mensagem shell→iframe.
- ~~Timeout de `genova-ready`~~ Adotado 15 s (`GENOVA_REMOTE_READY_TIMEOUT_MS`), igual ao shell do ERP; retry remonta o remote.
- Criar um `<genova-remote-host>` em `@genovalv/elements` (lazy load + isolamento + escuta de eventos) para reduzir duplicação no shell? Fora do brief; não incluído.
- Lista de origens permitidas por ambiente (local/produção) — configuração do ERP shell.
- `genova-session-expired`: shell redireciona para login ou abre modal? Definir na change do ERP shell.
- Precisa de evento adicional para trocar tenant (seletor de empresa, seção 6) recarregando os remotes? Decisão mínima: shell recria o remote com novo `tenant-id`.
