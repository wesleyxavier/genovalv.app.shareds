# Contrato shell ↔ remotes

Contrato normativo entre o **shell** (ERP, `genovalv.app.erp`) e os **remotes** (módulos). Tipos, constantes e guards vivem em `@genovalv/core` (0.12.0). Reconciliado com o contrato operacional do shell (`genovalv.app.erp/docs/module-contract.md`), que detalha o carregamento e o fallback.

> Ambiente 100% de testes. Alertas de segurança marcados **⚠️ perigo apenas para dados reais** devem ser reavaliados antes de produção.

## Remotes e transporte

| Remote (`id`) | Transporte | `base-path` |
| --- | --- | --- |
| `registrations`, `finance`, `factoryfloor`, `sales`, `purchasinginventory`, `fiscal`, `transport`, `hr` | **web component** `genova-<id>-app` | `/<id>` |
| `dashboards`, `reports` | **iframe** same-origin | `/<id>` |

- O Shareds **não** define rotas nem menu (só o tipo `MenuItem`); cada app monta o seu. Paths em inglês, iguais aos repos dos módulos.
- Entrada do web component: `/_remotes/<id>/remote-entry.js` (`GENOVA_REMOTES_PREFIX`, `GENOVA_REMOTE_ENTRY_FILE`, `genovaRemoteEntryUrl(id)`). O bundle MUST registrar `genova-<id>-app` (`genovaRemoteTagName(id)`) e usar Shadow DOM.
- Tipo do remote: `GenovaRemoteKind = 'web-component' | 'iframe'` (derivado de `MenuItemKind`, sem `internal`). Não existe `sandbox` como modo.

## Atributos de entrada (web component)

`GENOVA_REMOTE_ATTRIBUTES` / `GenovaRemoteContext`:

| Atributo | Tipo | Descrição |
| --- | --- | --- |
| `tenant-id` | string | Empresa ativa da sessão do BFF. **Apenas contexto de UI, não confiável.** |
| `locale` | `pt-BR` \| `en-US` \| `es-ES` | `SupportedLocale`; atualizado sem remontar o elemento. |
| `theme` | `light` \| `dark` | `GenovaRemoteTheme`. |
| `support-mode` | booleano HTML | Presente = sessão de suporte; ausente = normal. |
| `base-path` | string | `/<id>`; o módulo lê o subcaminho de `location.pathname`. |

Nenhum token ou credencial é passado ao remote (o cookie `HttpOnly` fica no BFF).

### `tenant-id` não é confiável

O atributo pode ser alterado no DOM. **BFF e API Go MUST validar o vínculo usuário↔tenant em toda chamada**; o remote nunca obtém dados de outra empresa só por mudar o atributo. O admin da plataforma é vinculado à empresa **matriz** criada no `/setup` e entra no ERP com o `tenant-id` da matriz.

## Eventos de saída

`GENOVA_REMOTE_EVENTS` / `GenovaRemoteEventDetailMap`. Web component: `CustomEvent` com `{ bubbles: true, composed: true }`. Iframe: `postMessage({ type, detail })` (`GenovaRemoteMessage`). Mesmo vocabulário nos dois.

| Evento | `detail` | Efeito no shell |
| --- | --- | --- |
| `genova-ready` | `{}` | sai do estado de carregamento; obrigatório em até `GENOVA_REMOTE_READY_TIMEOUT_MS` (15 s) |
| `genova-title` | `{ title: string }` | atualiza `document.title` |
| `genova-navigate` | `{ path: string; replace?: boolean }` | navega no shell; `path` relativo iniciado por `/`, nunca `//` nem `\` (`isSafeRemotePath`) |
| `genova-session-expired` | `{}` | limpa a sessão local e vai para o login com `returnTo` |

## iframe: same-origin, cookie HttpOnly, postMessage

- Servido no mesmo domínio `erp` (por path): o cookie `HttpOnly` flui ao BFF sem expor JWT ao JavaScript.
- Se usar `sandbox`, MUST incluir `allow-same-origin allow-scripts`; sem eles cookie e JS não funcionam. **⚠️ perigo apenas para dados reais:** `allow-same-origin` + `allow-scripts` no mesmo origin anula o isolamento do sandbox; aceito porque os remotes são first-party. Reavaliar antes de produção com dados reais.
- iframe não recebe atributos: obtém tenant/locale/support-mode do próprio BFF (sessão same-origin). Não há mensagem shell→iframe de contexto.
- `postMessage` só carrega os 4 eventos de UI, **nunca token ou credencial**. O receptor MUST validar `event.origin` com `isAllowedRemoteOrigin(origin, allowedOrigins)` (comparação exata, sem curinga nem subdomínio) **e** o payload com `isGenovaRemoteMessage(data)` (whitelist estrita: só `type` + `detail`; qualquer chave extra, como `token`, invalida).

```ts
window.addEventListener('message', (event) => {
  if (!isAllowedRemoteOrigin(event.origin, ALLOWED_ORIGINS)) return;
  if (!isGenovaRemoteMessage(event.data)) return;
  // event.data.type / event.data.detail tipados
});
```

## Carregamento e falha

- **Lazy load por rota:** o shell importa o bundle (ou cria o iframe) só quando a rota sob o `base-path` abre; nenhum outro remote é baixado.
- **Isolamento de falha:** falha de import, custom element não registrado ou `genova-ready` fora do prazo fica contida no slot (erro com "tentar novamente"); header, menu e navegação seguem funcionais.
- Troca de empresa: o shell recria o remote com o novo `tenant-id`.

## Fora deste contrato

Slot/loader no shell, faixa vermelha de suporte e seletor de empresa (ERP shell); token S2S EdDSA, sync de consolidado e provisioning (backend); LGPD (a validar).
