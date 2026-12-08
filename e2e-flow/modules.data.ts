// Dados do tour de rotas. Espelha o catalogo do ERP (`genovalv.app.erp/src/app/domain/menu/erp-menu.catalog.ts`) e a
// tabela "Rotas dos modulos" de `New/AGENTS.md` (paths em ingles). Cada modulo tem no minimo 1 rota; modulos sem subitens
// definidos nos repos expoem so a raiz.
export type ModuleKind = 'web-component' | 'iframe';

export interface ModuleDef {
  readonly id: string;
  readonly code: string;
  readonly kind: ModuleKind;
  readonly routes: readonly string[];
  /** Motivo de a rota ainda nao poder passar (vira `test.fixme`). Ausente = a rota DEVE passar. */
  readonly pending?: string;
}

const NO_IFRAME_HOST = 'aguardando host de iframe no shell do ERP (change futura do ERP)';

export const MODULES: readonly ModuleDef[] = [
  { id: 'dashboards', code: 'DASHBOARDS', kind: 'iframe', routes: ['/dashboards/overview', '/dashboards/production'], pending: NO_IFRAME_HOST },
  { id: 'reports', code: 'REPORTS', kind: 'iframe', routes: ['/reports/catalog', '/reports/viewer/sample-report'], pending: NO_IFRAME_HOST },
  { id: 'registrations', code: 'REGISTRATIONS', kind: 'web-component', routes: ['/registrations/customers', '/registrations/suppliers', '/registrations/products'] },
  { id: 'finance', code: 'FINANCE', kind: 'web-component', routes: ['/finance/payables', '/finance/receivables', '/finance/cash-flow'] },
  { id: 'factoryfloor', code: 'FACTORY_FLOOR', kind: 'web-component', routes: ['/factoryfloor'] },
  { id: 'sales', code: 'SALES', kind: 'web-component', routes: ['/sales'] },
  { id: 'purchasinginventory', code: 'PURCHASING_INVENTORY', kind: 'web-component', routes: ['/purchasinginventory'] },
  { id: 'fiscal', code: 'FISCAL', kind: 'web-component', routes: ['/fiscal'] },
  { id: 'transport', code: 'TRANSPORT', kind: 'web-component', routes: ['/transport/pickups', '/transport/manifests'] },
  { id: 'hr', code: 'HR', kind: 'web-component', routes: ['/hr'] },
];

/** Paginas do proprio shell do ERP (sem remote). */
export const ERP_SHELL_ROUTES: readonly string[] = ['/', '/profile'];

/** Rotas do Admin (menu em `genovalv.app.admin/src/app/components/shared/admin-shell/admin-menu.ts`). */
export const ADMIN_ROUTES: readonly string[] = ['/companies', '/plans', '/segments', '/modules', '/permissions', '/users'];

/** Remote usado no teste de isolamento de falha e o modulo que deve seguir abrindo. */
export const BROKEN_REMOTE = { id: 'finance', route: '/finance/payables', stillOpens: '/sales' } as const;
