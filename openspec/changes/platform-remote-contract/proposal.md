## Why

O ERP vira shell que hospeda remotes em vários frameworks (web components e iframes sob o domínio `erp`, por path). Sem contrato comum, cada remote resolve tenant, idioma, tema, modo suporte e eventos de forma própria, e abre brechas (JWT exposto ao JS, `postMessage` sem validação de origem, confiança no `tenant-id` do cliente). O contrato precisa existir antes de os remotes serem construídos.

## What Changes

- Adicionar ao `@genovalv/core` (TS puro) os **tipos e constantes do contrato**:
  - Atributos de entrada do remote: `tenant-id`, `locale`, `theme`, `support-mode`, `base-path`.
  - Eventos de saída (`CustomEvent` com `{ bubbles: true, composed: true }`): `genova-navigate`, `genova-title`, `genova-session-expired`, `genova-ready`, com `detail` tipado.
  - Mensagem `postMessage` para iframes **somente de UI** (mesmos 4 eventos), sem campo de credencial, com type guard puro e checagem de `origin` contra lista permitida.
  - Tipo `GenovaRemoteKind` derivado de `MenuItemKind` (sem `internal`); não existe mais `sandbox`.
- Adicionar o documento `docs/remote-contract.md` (contrato normativo: atributos, eventos, iframe same-origin + cookie HttpOnly, regra do atributo `sandbox` com `allow-same-origin allow-scripts`, lazy load por rota, isolamento de falha, `tenant-id` não confiável, admin da plataforma entrando no ERP com tenant da matriz).
- **Reconciliação com o contrato do shell** (`genovalv.app.erp/docs/module-contract.md`): o core também exporta a convenção de entrada (`GENOVA_REMOTES_PREFIX`, `GENOVA_REMOTE_ENTRY_FILE`, `GENOVA_REMOTE_READY_TIMEOUT_MS = 15 s`), os helpers `genovaRemoteTagName(id)`/`genovaRemoteEntryUrl(id)` e o guard `isSafeRemotePath` (path de `genova-navigate` relativo, iniciado por `/`, nunca `//` nem `\`). Ids de remote seguem o repo: `registrations`, `dashboards` (plural) e `reports`.
- Bump **minor** de `@genovalv/*` (aditivo): `0.12.0`.

## Capabilities

### New Capabilities
- `remote-contract`: contrato shell ↔ remotes (atributos, eventos, mensagens de iframe, carregamento e isolamento de falha, regras de segurança) com tipos/constantes no `@genovalv/core` e documentação normativa.

### Modified Capabilities
<!-- Nenhuma. Depende de `menu-contract` (change remove-menu-data) para MenuItemKind. -->

## Impact

- **Código (Shareds):** novos `packages/core/src/domain/dtos/remote-contract.dto.ts`, `packages/core/src/domain/constants/remote-contract.constants.ts`, `packages/core/src/domain/helpers/remote-message.helpers.ts`, testes em `packages/core/tests/`, re-export em `exports/application-and-ui.ts`; novo `docs/remote-contract.md`; README.
- **Dependência:** change `remove-menu-data` (tipo `MenuItemKind`) deve ser aplicada antes.
- **Consumidores:** ERP shell (seção 6 — faixa vermelha com `support-mode`, carregamento de remotes, seletor de empresa), remotes WC (registration, finance, factoryfloor, sales, purchasinginventory, fiscal, transport, hr) e iframes (dashboard, reports); acesso de suporte (seção 7) usa `support-mode`; S2S EdDSA (seção 3) e sync de consolidado (seção 4) são dependências de backend dos remotes, fora deste contrato.
- **Servidores:** BFF e API Go devem validar vínculo usuário↔tenant em toda chamada (requisito declarado no contrato; implementação nos respectivos repos).
- **E2E (`e2e-flow/` deste repo):** novo passo "admin da plataforma entra no ERP com tenant da matriz" (o admin é vinculado à empresa matriz criada no `/setup`). Depende do ERP shell/BFF suportarem o fluxo; até lá o passo fica marcado como pendente (`test.fixme`).
