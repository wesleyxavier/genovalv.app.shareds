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
