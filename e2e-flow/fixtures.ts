import { test as base, expect } from '@playwright/test';
import { ERP_URL } from './data';
import { CompaniesPage } from './pages/admin/companies.page';
import { CompanyFormPage } from './pages/admin/company-form.page';
import { AdminLoginPage } from './pages/admin/login.page';
import { SetupPage } from './pages/admin/setup.page';
import { AdminShell } from './pages/admin/shell.page';
import { VerifyEmailPage } from './pages/admin/verify-email.page';
import { ErpHomePage } from './pages/erp/home.page';
import { ErpLoginPage } from './pages/erp/login.page';
import { ModuleHostPage } from './pages/erp/module-host.page';
import { ApiClient } from './support/api-client';
import { Auth0Simulator } from './support/auth0-simulator';
import { Db } from './support/db';
import { EmailVerification } from './support/email-verification';
import { MasterSeed } from './support/master-seed';
import { RouteProbe } from './support/route-probe';

interface Fixtures {
  db: Db;
  auth0: Auth0Simulator;
  apiClient: ApiClient;
  emailVerification: EmailVerification;
  masterSeed: MasterSeed;
  setupPage: SetupPage;
  verifyEmailPage: VerifyEmailPage;
  adminLogin: AdminLoginPage;
  adminShell: AdminShell;
  companies: CompaniesPage;
  companyForm: CompanyFormPage;
  erpLogin: ErpLoginPage;
  erpHome: ErpHomePage;
  moduleHost: ModuleHostPage;
  routeProbe: RouteProbe;
}

export const test = base.extend<Fixtures>({
  db: async ({}, use) => use(new Db()),
  auth0: async ({ request }, use) => use(new Auth0Simulator(request)),
  apiClient: async ({ page }, use) => use(new ApiClient(page)),
  emailVerification: async ({ db, auth0 }, use) => use(new EmailVerification(db, auth0)),
  masterSeed: async ({ db, auth0 }, use) => {
    const seed = new MasterSeed(db, auth0);
    await use(seed);
    seed.teardown(); // remove o DB `erp_front` criado pelo contorno G7
  },
  setupPage: async ({ page }, use) => use(new SetupPage(page)),
  verifyEmailPage: async ({ page }, use) => use(new VerifyEmailPage(page)),
  adminLogin: async ({ page }, use) => use(new AdminLoginPage(page)),
  adminShell: async ({ page }, use) => use(new AdminShell(page)),
  companies: async ({ page }, use) => use(new CompaniesPage(page)),
  companyForm: async ({ page }, use) => use(new CompanyFormPage(page)),
  erpLogin: async ({ page }, use) => use(new ErpLoginPage(page, ERP_URL)),
  erpHome: async ({ page, apiClient }, use) => use(new ErpHomePage(page, apiClient, ERP_URL)),
  moduleHost: async ({ page }, use) => use(new ModuleHostPage(page)),
  routeProbe: async ({ page }, use) => use(new RouteProbe(page)),
});

export { expect };
