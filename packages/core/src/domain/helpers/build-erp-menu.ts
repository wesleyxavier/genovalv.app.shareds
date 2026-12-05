import { BASE_MODULE_CATALOG } from '../constants/base-module-catalog';
import { ERP_MODULE_ROUTES, type ErpModuleCode } from '../constants/erp-module-routes';
import type { AppHeaderNavItem, AppHeaderNavSubItem } from '../dtos/app-header.dto';

export interface BuildErpMenuOptions {
  readonly activePath?: string | null;
  readonly basePath?: string | null;
}

function joinBasePath(basePath: string, href: string): string {
  const cleanBase = basePath.replace(/\/+$/, '');
  if (!cleanBase) return href;
  return `${cleanBase}${href.startsWith('/') ? href : `/${href}`}`;
}

function isPathActive(activePath: string, href: string): boolean {
  if (!activePath) return false;
  return activePath === href || activePath.startsWith(`${href}/`);
}

/**
 * Builds shared ERP navigation items for AppHeader from effective module codes.
 * Fail-closed: returns [] when effectiveModuleCodes is empty or nullish.
 */
export function buildErpMenuItems(
  effectiveModuleCodes: readonly string[] | null | undefined,
  options?: BuildErpMenuOptions,
): AppHeaderNavItem[] {
  if (!effectiveModuleCodes?.length) {
    return [];
  }

  const allowed = new Set(effectiveModuleCodes);
  const basePath = (options?.basePath ?? '').trim();
  const activePath = (options?.activePath ?? '').trim();

  const orderedCatalog = [...BASE_MODULE_CATALOG].sort((a, b) => a.sortOrder - b.sortOrder);
  const items: AppHeaderNavItem[] = [];

  for (const entry of orderedCatalog) {
    if (!allowed.has(entry.code)) continue;
    const def = ERP_MODULE_ROUTES[entry.code as ErpModuleCode];
    if (!def) continue;

    const moduleHref = joinBasePath(basePath, def.href);
    const subItems: AppHeaderNavSubItem[] = def.items.map((sub) => {
      const subHref = joinBasePath(basePath, sub.href);
      return {
        id: sub.id,
        label: sub.label,
        href: subHref,
        active: isPathActive(activePath, subHref),
      };
    });

    const anySubActive = subItems.some((s) => s.active);
    items.push({
      id: def.code.toLowerCase(),
      label: def.label,
      href: moduleHref,
      active: anySubActive || isPathActive(activePath, moduleHref),
      hasDropdownIndicator: subItems.length > 0,
      items: subItems,
    });
  }

  return items;
}
