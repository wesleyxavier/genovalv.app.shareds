## Context

- `@genovalv/core` 0.10.0 exporta dados de menu do Admin (`ADMIN_MENU_ROUTES` + `buildAdminMenuItems`) e do ERP (`ERP_MODULE_ROUTES` + `buildErpMenuItems`, spec Spec Kit 018).
- Nova topologia: domínios `admin` e `erp`; o ERP vira **shell** com menu próprio e hospeda remotes por path (web components: registration, finance, factoryfloor, sales, purchasinginventory, fiscal, transport, hr; iframes: dashboard, reports).
- Decisão do usuário: Shareds mantém só UI/tokens + contrato tipado; Admin e ERP montam seus dados de menu; bump minor; apps re-vendoram o `.tgz` gerado (`npm pack`), nunca tgz antigo.
- Estado dos consumidores: Admin e ERP front vendoram `@genovalv/*` 0.9.0; Shareds está em 0.10.0. ERP front PR #6 com build quebrado (tipos JSX de web components; `openapi.types.ts` sem `/v1/me`) — fora deste repo.

## Goals / Non-Goals

**Goals:**
- Exportar `MenuItem`/`MenuItemKind` (TS puro) no `@genovalv/core`.
- Remover dados/builders de menu de apps do core sem quebrar o gate de 100% de cobertura.
- Publicar 0.11.0 com guia de migração no README.

**Non-Goals:**
- Implementar o menu no Admin/ERP (changes nos repos dos apps).
- Alterar `<genova-app-header>` ou `AppHeaderNavItem`.
- Contrato shell ↔ remotes (change `platform-remote-contract`).
- Mexer em `BASE_MODULE_CATALOG`/`resolveEffectiveModules`.

## Decisions

1. **Arquivo do contrato:** `packages/core/src/domain/dtos/menu.dto.ts`, re-exportado em `exports/application-and-ui.ts`. Segue o padrão `domain/dtos/*.dto.ts` (ex.: `app-header.dto.ts`). Alternativa: `domain/contracts/` (nova pasta) — rejeitada por criar convenção nova sem necessidade.
2. **Formato exato do tipo** (do brief):
   ```ts
   export type MenuItemKind = 'internal' | 'web-component' | 'iframe';
   export interface MenuItem {
     readonly id: string;
     readonly labelKey: string;
     readonly route: string;
     readonly icon?: string;
     readonly children?: readonly MenuItem[];
     readonly kind: MenuItemKind;
     readonly basePath?: string;
   }
   ```
   `readonly` segue o padrão dos DTOs de domínio do core. `icon` como `string` livre (cada app decide seu set de ícones). Não existe `kind: 'sandbox'`.
3. **Sem mapper genérico `MenuItem → AppHeaderNavItem` no core:** o brief limita o Shareds a contrato tipado; cada app mapeia com seu tradutor e regras de permissão. Alternativa (helper puro no core) registrada em Open Questions.
4. **Remoção total (sem deprecação):** em 0.x, minor pode quebrar; os apps já estão em 0.9.0 e vão migrar de qualquer forma. Alternativa (manter exports `@deprecated` por uma versão) rejeitada por prolongar o acoplamento que a mudança quer eliminar.
5. **Versão:** todos os pacotes `@genovalv/*` 0.10.0 → **0.11.0** (gitflow + semver; skill `devops-security-agent-skills-semantic-versioning`), dependências internas e peer de `@genovalv/server` → `^0.11.0`.

## Risks / Trade-offs

- [Apps quebram ao atualizar] → README com tabela "símbolo removido → onde fica agora (app)"; apps migram em changes próprias antes de re-vendorar.
- [Re-vendor de tgz antigo] → task explícita de `npm pack` e nota no README.
- [Labels i18n de menu duplicados nos apps vs. regra "não duplicar dicionários fora do core"] → `labelKey` é resolvido pelo tradutor do app; decisão final em Open Questions.
- [Perda do teste de regra fail-closed do ERP (`buildErpMenuItems([]) → []`)] → regra passa a ser responsabilidade do shell ERP; registrar na change do ERP.

## Migration Plan

1. Merge desta change em `develop` do Shareds → release 0.11.0 → `npm pack`.
2. Admin: criar dados de menu locais (`MenuItem[]`), mapear para `AppHeaderNavItem[]`, re-vendorar tgz 0.11.0.
3. ERP shell: idem, com `kind`/`basePath` para remotes.
4. Rollback: apps permanecem no tgz anterior até concluírem a migração; Shareds pode reverter o merge em `develop`.

## Open Questions

- Onde vivem os textos das `labelKey` de menu: dicionário do próprio app ou `LOGIN_TRANSLATIONS` do core (regra do AGENTS.md "não duplicar dicionários i18n fora do core")? Decisão mínima adotada: app resolve via seu tradutor.
- Vale oferecer um helper puro `toAppHeaderNavItems(items, { translate, activePath })` no core para evitar duplicação entre Admin e ERP? Não incluído (fora do brief).
- `basePath` deve ser obrigatório quando `kind !== 'internal'`? Tipo mantém opcional (conforme brief); validação fica no shell ERP.
- `ErpModuleCode` (união de códigos de módulo) deveria sobreviver como tipo do catálogo? Hoje só é usado pelo builder removido; removido junto.
