import { ADMIN_MENU_ROUTES } from '../constants/admin-menu-routes';
import type { AppHeaderNavItem, AppHeaderNavSubItem } from '../dtos/app-header.dto';

export interface BuildAdminMenuOptions {
  readonly activePath?: string | null;
  readonly isPrimaryAdmin?: boolean;
  readonly permissions?: readonly string[];
  readonly translate?: (key: string) => string;
}

function isPathActive(activePath: string, href: string): boolean {
  if (!activePath) return false;
  return activePath === href || activePath.startsWith(`${href}/`);
}

/**
 * Builds shared Admin navigation items for AppHeader from ADMIN_MENU_ROUTES.
 */
export function buildAdminMenuItems(options?: BuildAdminMenuOptions): AppHeaderNavItem[] {
  const activePath = ((options?.activePath ?? '').split('?')[0] ?? '').trim() || '/';
  const isPrimary = options?.isPrimaryAdmin === true;
  const permissions = options?.permissions ?? [];
  const t = options?.translate;
  const items: AppHeaderNavItem[] = [];

  for (const def of ADMIN_MENU_ROUTES) {
    if (def.primaryOnly && !isPrimary) continue;

    if (def.items && def.items.length > 0) {
      const subItems: AppHeaderNavSubItem[] = def.items
        .filter((sub) => {
          if (sub.primaryOnly && !isPrimary) return false;
          if (!sub.permissionCode) return true;
          return isPrimary || permissions.includes(sub.permissionCode);
        })
        .map((sub) => ({
          id: sub.id,
          label: t ? t(sub.labelKey) : sub.defaultLabel,
          href: sub.href,
          active: isPathActive(activePath, sub.href),
          disabled: false,
        }));

      if (subItems.length === 0) continue;

      items.push({
        id: def.id,
        label: t ? t(def.labelKey) : def.defaultLabel,
        hasDropdownIndicator: true,
        disabled: false,
        active: subItems.some((s) => s.active),
        items: subItems,
      });
      continue;
    }

    if (def.href) {
      items.push({
        id: def.id,
        label: t ? t(def.labelKey) : def.defaultLabel,
        href: def.href,
        active: isPathActive(activePath, def.href),
        disabled: false,
      });
    }
  }

  return items;
}
