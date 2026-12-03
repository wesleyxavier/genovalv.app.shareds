# Spec 018: Shared ERP Menu & Routes Generator

## Overview
Provide a shared, framework-agnostic menu generator in `@genovalv/core` that maps effective ERP module codes to `AppHeaderNavItem[]` with direct routes (no iframe) for all ERP modules:
- `REGISTRATIONS`
- `FACTORY_FLOOR`
- `PURCHASING_INVENTORY`
- `SALES`
- `FINANCE`
- `DASHBOARDS`
- `FISCAL`
- `HR`
- `TRANSPORT`

## Functional Requirements
1. **Route Registry (`ERP_MODULE_ROUTES`)**:
   - Maps each ERP module code to a deterministic base `href`, `label`, and `items` (sub-routes) without any iframe wrapper.
2. **Menu Builder (`buildErpMenuItems`)**:
   - Accepts `effectiveModuleCodes: readonly string[] | null | undefined` and optional `BuildErpMenuOptions` (`activePath?: string`, `basePath?: string`).
   - Fail-closed: returns `[]` when `effectiveModuleCodes` is null, undefined, or empty.
   - Preserves `BASE_MODULE_CATALOG` `sortOrder` ordering.
   - Marks `active: true` on matching `AppHeaderNavItem` / `AppHeaderNavSubItem` when `activePath` matches `href` (exact or prefix).
