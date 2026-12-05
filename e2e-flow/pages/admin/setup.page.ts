import { expect, type Locator, type Page } from '@playwright/test';
import { expectAngularHydrated } from '../../support/hydration';

export interface SetupCompany {
  cnpj: string;
  legalName: string;
  tradeName: string;
  email: string;
}

export interface SetupAdmin {
  appId: string;
  appSecret: string;
  name: string;
  cpf: string;
  password: string;
}

// Web components genova-*: o `<input>` real fica dentro do host `#id`; `#id input` e a excecao documentada a
// getByRole/getByLabel (o host nao expoe role/label acessiveis ao Playwright).
export class SetupPage {
  readonly cnpj: Locator;
  readonly legalName: Locator;
  readonly tradeName: Locator;
  readonly companyEmail: Locator;
  readonly nextButton: Locator;
  readonly appId: Locator;
  readonly appSecret: Locator;
  readonly adminName: Locator;
  readonly adminCpf: Locator;
  readonly adminPassword: Locator;
  readonly adminPasswordConfirm: Locator;
  readonly submitButton: Locator;

  constructor(private readonly page: Page) {
    this.cnpj = page.locator('#comp-cnpj input');
    this.legalName = page.locator('#comp-legal input');
    this.tradeName = page.locator('#comp-trade input');
    this.companyEmail = page.locator('#comp-email input');
    this.nextButton = page.locator('#setup-next-user-btn');
    this.appId = page.locator('#app-id input');
    this.appSecret = page.locator('#app-secret input');
    this.adminName = page.locator('#admin-name input');
    this.adminCpf = page.locator('#admin-cpf input');
    this.adminPassword = page.locator('#admin-password input');
    this.adminPasswordConfirm = page.locator('#admin-password-confirm input');
    this.submitButton = page.locator('#setup-submit-btn');
  }

  async goto(): Promise<void> {
    await this.page.goto('/setup');
    await expectAngularHydrated(this.page);
    await expect(this.cnpj).toBeEditable();
  }

  /** Wizard /setup: empresa principal + administrador (nao existe tela publica de signup). */
  async register(company: SetupCompany, admin: SetupAdmin): Promise<void> {
    await this.cnpj.fill(company.cnpj);
    await this.legalName.fill(company.legalName);
    await this.tradeName.fill(company.tradeName);
    await this.companyEmail.fill(company.email);
    await this.nextButton.click();
    await this.appId.fill(admin.appId);
    await this.appSecret.fill(admin.appSecret);
    await this.adminName.fill(admin.name);
    await this.adminCpf.fill(admin.cpf);
    await this.adminPassword.fill(admin.password);
    await this.adminPasswordConfirm.fill(admin.password);
    await this.submitButton.click();
  }

  async expectRedirectedToLogin(): Promise<void> {
    await expect(this.page).toHaveURL(/\/login/, { timeout: 60_000 });
  }
}
