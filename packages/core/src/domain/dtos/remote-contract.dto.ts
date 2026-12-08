import type { MenuItemKind } from './menu.dto';
import type { SupportedLocale } from './supported-locale.dto';

/** Tipo de remote hospedado pelo shell (o `internal` do menu não é remote). */
export type GenovaRemoteKind = Exclude<MenuItemKind, 'internal'>;

export type GenovaRemoteTheme = 'light' | 'dark';

/** Contexto repassado pelo shell ao remote web component, via atributos HTML. */
export interface GenovaRemoteContext {
  /** Empresa ativa. Apenas contexto de UI, não confiável: BFF e API validam o vínculo usuário↔tenant. */
  readonly tenantId: string;
  readonly locale: SupportedLocale;
  readonly theme: GenovaRemoteTheme;
  /** Atributo booleano HTML: presente = true. */
  readonly supportMode: boolean;
  readonly basePath: string;
}

export interface GenovaRemoteEventDetailMap {
  'genova-navigate': { readonly path: string; readonly replace?: boolean };
  'genova-title': { readonly title: string };
  'genova-session-expired': Record<string, never>;
  'genova-ready': Record<string, never>;
}

export type GenovaRemoteEventName = keyof GenovaRemoteEventDetailMap;

/** Mensagem `postMessage` de iframe: mesmos eventos de UI do web component, sem credencial. */
export type GenovaRemoteMessage = {
  [K in GenovaRemoteEventName]: { readonly type: K; readonly detail: GenovaRemoteEventDetailMap[K] };
}[GenovaRemoteEventName];
