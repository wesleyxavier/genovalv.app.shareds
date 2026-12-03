import { describe, expect, it } from 'vitest';
import { buildErpMenuItems, ERP_MODULE_ROUTES, type ErpModuleCode } from '../src';

const ALL_ERP_MODULES: ErpModuleCode[] = [
  'REGISTRATIONS',
  'FACTORY_FLOOR',
  'PURCHASING_INVENTORY',
  'SALES',
  'FINANCE',
  'DASHBOARDS',
  'FISCAL',
  'HR',
  'TRANSPORT',
];

describe('buildErpMenuItems', () => {
  it('returns empty array when effectiveModuleCodes is null, undefined, or empty (fail-closed)', () => {
    expect(buildErpMenuItems(null)).toEqual([]);
    expect(buildErpMenuItems(undefined)).toEqual([]);
    expect(buildErpMenuItems([])).toEqual([]);
  });

  it('builds menu items for all 9 ERP modules in catalog sortOrder without iframe', () => {
    const items = buildErpMenuItems(ALL_ERP_MODULES);
    expect(items.map((i) => i.id)).toEqual([
      'registrations',
      'factory_floor',
      'purchasing_inventory',
      'sales',
      'finance',
      'hr',
      'transport',
      'dashboards',
      'fiscal',
    ]);
    for (const item of items) {
      expect(item.href).toMatch(/^\//);
      expect(item.items?.length).toBeGreaterThan(0);
    }
    expect(Object.keys(ERP_MODULE_ROUTES)).toHaveLength(9);
  });

  it('prefixes basePath and marks active item and sub-item from activePath', () => {
    const items = buildErpMenuItems(['FINANCE', 'SALES'], {
      basePath: '/erp/',
      activePath: '/erp/financeiro/fluxo-caixa',
    });

    expect(items).toHaveLength(2);
    const finance = items.find((i) => i.id === 'finance');
    expect(finance?.href).toBe('/erp/financeiro');
    expect(finance?.active).toBe(true);
    expect(finance?.items?.find((s) => s.id === 'finance-cashflow')?.active).toBe(true);
    expect(finance?.items?.find((s) => s.id === 'finance-payable')?.active).toBe(false);

    const sales = items.find((i) => i.id === 'sales');
    expect(sales?.active).toBe(false);
  });
});
