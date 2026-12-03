export interface AdminMenuSubRoute {
  readonly id: string;
  readonly labelKey: string;
  readonly defaultLabel: string;
  readonly href: string;
  readonly permissionCode?: string;
  readonly primaryOnly?: boolean;
}

export interface AdminMenuRouteDef {
  readonly id: string;
  readonly labelKey: string;
  readonly defaultLabel: string;
  readonly href?: string;
  readonly primaryOnly?: boolean;
  readonly items?: readonly AdminMenuSubRoute[];
}

export const ADMIN_MENU_ROUTES: readonly AdminMenuRouteDef[] = [
  {
    id: 'companies',
    labelKey: 'nav.companies',
    defaultLabel: 'Empresas',
    href: '/companies',
  },
  {
    id: 'plans',
    labelKey: 'nav.plans',
    defaultLabel: 'Planos',
    items: [
      { id: 'plans-list', labelKey: 'nav.plans', defaultLabel: 'Planos', href: '/plans', permissionCode: 'ADMIN.PLANS.VIEW' },
      { id: 'segments-list', labelKey: 'nav.segments', defaultLabel: 'Segmentos', href: '/segments', permissionCode: 'ADMIN.SEGMENTS.VIEW' },
      { id: 'modules-list', labelKey: 'nav.modules', defaultLabel: 'Módulos', href: '/modules', permissionCode: 'ADMIN.MODULES.VIEW' },
      { id: 'permissions-list', labelKey: 'nav.permissions', defaultLabel: 'Permissões', href: '/permissions', permissionCode: 'ADMIN.PERMISSIONS_CATALOG.VIEW' },
    ],
  },
  {
    id: 'access',
    labelKey: 'nav.access',
    defaultLabel: 'Acessos',
    primaryOnly: true,
    items: [
      { id: 'users', labelKey: 'nav.usersAdm', defaultLabel: 'Usuários Adm', href: '/users', primaryOnly: true },
    ],
  },
] as const;
