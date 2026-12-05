import { expect, type Locator, type Page, type Response } from '@playwright/test';

export interface NewCompany {
  cnpj: string;
  legalName: string;
  email: string;
  planId: string;
  segmentId: string;
}

export interface NewMaster {
  name: string;
  cpf: string;
  password: string;
}

export class CompanyFormPage {
  readonly cnpj: Locator;
  readonly legalName: Locator;
  readonly email: Locator;
  readonly plan: Locator;
  readonly segment: Locator;
  readonly next: Locator;
  readonly userStep: Locator;
  readonly masterName: Locator;
  readonly masterCpf: Locator;
  readonly masterPassword: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.cnpj = page.getByTestId('company-cnpj');
    this.legalName = page.getByTestId('company-legal-name');
    this.email = page.getByTestId('company-email');
    this.plan = page.getByTestId('company-plan');
    this.segment = page.getByTestId('company-segment');
    this.next = page.getByTestId('btn-next');
    this.userStep = page.getByTestId('step-user');
    this.masterName = page.getByTestId('master-full-name');
    this.masterCpf = page.getByTestId('master-cpf');
    this.masterPassword = page.getByTestId('master-password');
    this.submit = page.getByTestId('btn-submit');
  }

  async goto(): Promise<void> {
    await this.page.goto('/companies/new');
    await expect(this.cnpj).toBeEditable();
  }

  /** Preenche empresa + master e envia; devolve a resposta de `POST /api/admin/companies`. */
  async create(company: NewCompany, master: NewMaster): Promise<Response> {
    await this.cnpj.fill(company.cnpj);
    await this.legalName.fill(company.legalName);
    await this.email.fill(company.email);
    await this.plan.fill(company.planId);
    await this.segment.fill(company.segmentId);
    await this.next.click();
    await expect(this.userStep).toBeVisible();
    await this.masterName.fill(master.name);
    await this.masterCpf.fill(master.cpf);
    await this.masterPassword.fill(master.password);
    const created = this.page.waitForResponse((r) => new URL(r.url()).pathname === '/api/admin/companies' && r.request().method() === 'POST');
    await this.submit.click();
    return created;
  }
}
