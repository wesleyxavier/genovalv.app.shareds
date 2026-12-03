# Plan 018: Shared ERP Menu & Routes Generator

## Architecture
- `packages/core/src/domain/constants/erp-module-routes.ts`: Defines `ErpModuleRouteDefinition` and `ERP_MODULE_ROUTES` for `REGISTRATIONS`, `FACTORY_FLOOR`, `PURCHASING_INVENTORY`, `SALES`, `FINANCE`, `DASHBOARDS`, `FISCAL`, `HR`, `TRANSPORT`.
- `packages/core/src/domain/helpers/build-erp-menu.ts`: Implements `buildErpMenuItems(effectiveModuleCodes, options)` returning `AppHeaderNavItem[]`.
- `packages/core/src/exports/application-and-ui.ts`: Re-exports `erp-module-routes` and `build-erp-menu`.
- `packages/core/tests/erp-menu.test.ts`: Unit tests covering fail-closed behavior, ordering, all 9 ERP modules, `basePath` prefixing, and `activePath` matching.
