import { describe, expect, it } from 'vitest';
import * as core from '../src/exports/application-and-ui';
import type { MenuItem, MenuItemKind } from '../src/exports/application-and-ui';

describe('menu contract', () => {
  it('types internal, web-component and iframe items with children and basePath', () => {
    const kinds: MenuItemKind[] = ['internal', 'web-component', 'iframe'];
    const item: MenuItem = {
      id: 'finance', labelKey: 'nav.finance', route: '/finance', kind: 'web-component', basePath: '/finance/', icon: 'wallet',
      children: [{ id: 'payable', labelKey: 'nav.payable', route: '/finance/payable', kind: 'internal' }],
    };
    expect(kinds).toContain(item.kind);
    expect(item.children?.[0].id).toBe('payable');
  });

  it('rejects unknown kind at compile time', () => {
    // @ts-expect-error 'sandbox' nao e MenuItemKind
    const bad: MenuItem = { id: 'x', labelKey: 'x', route: '/x', kind: 'sandbox' };
    expect(bad.id).toBe('x');
  });

  it('core does not export app menu data or builders', () => {
    const removed = ['ADMIN_MENU_ROUTES', 'ERP_MODULE_ROUTES', 'buildAdminMenuItems', 'buildErpMenuItems'];
    for (const name of removed) expect(name in core).toBe(false);
  });

  it('keeps module catalog helpers', () => {
    expect(core.BASE_MODULE_CATALOG).toBeDefined();
    expect(typeof core.resolveEffectiveModules).toBe('function');
  });
});
