export type ErpModuleCode =
  | 'REGISTRATIONS'
  | 'FACTORY_FLOOR'
  | 'PURCHASING_INVENTORY'
  | 'SALES'
  | 'FINANCE'
  | 'DASHBOARDS'
  | 'FISCAL'
  | 'HR'
  | 'TRANSPORT';

export interface ErpModuleSubRoute {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

export interface ErpModuleRouteDefinition {
  readonly code: ErpModuleCode;
  readonly label: string;
  readonly href: string;
  readonly items: readonly ErpModuleSubRoute[];
}

export const ERP_MODULE_ROUTES: Readonly<Record<ErpModuleCode, ErpModuleRouteDefinition>> = {
  REGISTRATIONS: {
    code: 'REGISTRATIONS',
    label: 'Cadastros',
    href: '/cadastros',
    items: [
      { id: 'registrations-customers', label: 'Clientes', href: '/cadastros/clientes' },
      { id: 'registrations-suppliers', label: 'Fornecedores', href: '/cadastros/fornecedores' },
      { id: 'registrations-products', label: 'Produtos e Peças', href: '/cadastros/produtos' },
    ],
  },
  FACTORY_FLOOR: {
    code: 'FACTORY_FLOOR',
    label: 'Chão de fábrica',
    href: '/chao-de-fabrica',
    items: [
      { id: 'factory-floor-entries', label: 'Apontamentos', href: '/chao-de-fabrica/apontamentos' },
      { id: 'factory-floor-machines', label: 'Máquinas e IoT', href: '/chao-de-fabrica/maquinas' },
    ],
  },
  PURCHASING_INVENTORY: {
    code: 'PURCHASING_INVENTORY',
    label: 'Compras e estoque',
    href: '/compras-estoque',
    items: [
      { id: 'purchasing-orders', label: 'Pedidos de Compra', href: '/compras-estoque/pedidos' },
      { id: 'inventory-stock', label: 'Almoxarifado', href: '/compras-estoque/estoque' },
    ],
  },
  SALES: {
    code: 'SALES',
    label: 'Vendas',
    href: '/vendas',
    items: [
      { id: 'sales-quotes', label: 'Orçamentos', href: '/vendas/orcamentos' },
      { id: 'sales-orders', label: 'Pedidos', href: '/vendas/pedidos' },
    ],
  },
  FINANCE: {
    code: 'FINANCE',
    label: 'Financeiro',
    href: '/financeiro',
    items: [
      { id: 'finance-payable', label: 'Contas a Pagar', href: '/financeiro/pagar' },
      { id: 'finance-receivable', label: 'Contas a Receber', href: '/financeiro/receber' },
      { id: 'finance-cashflow', label: 'Fluxo de Caixa', href: '/financeiro/fluxo-caixa' },
    ],
  },
  HR: {
    code: 'HR',
    label: 'RH',
    href: '/rh',
    items: [
      { id: 'hr-employees', label: 'Colaboradores', href: '/rh/colaboradores' },
      { id: 'hr-shifts', label: 'Turnos', href: '/rh/turnos' },
    ],
  },
  TRANSPORT: {
    code: 'TRANSPORT',
    label: 'Transporte',
    href: '/transporte',
    items: [
      { id: 'transport-deliveries', label: 'Coletas e Entregas', href: '/transporte/entregas' },
      { id: 'transport-manifests', label: 'Romaneios', href: '/transporte/romaneios' },
    ],
  },
  DASHBOARDS: {
    code: 'DASHBOARDS',
    label: 'Painéis',
    href: '/paineis',
    items: [
      { id: 'dashboards-overview', label: 'Indicadores Gerenciais', href: '/paineis/indicadores' },
      { id: 'dashboards-reports', label: 'Relatórios', href: '/paineis/relatorios' },
    ],
  },
  FISCAL: {
    code: 'FISCAL',
    label: 'Fiscal',
    href: '/fiscal',
    items: [
      { id: 'fiscal-nfe', label: 'NF-e', href: '/fiscal/nfe' },
      { id: 'fiscal-nfse', label: 'NFS-e', href: '/fiscal/nfse' },
    ],
  },
};
