import { ADMIN, COMPANY, MASTER, SETUP, SETUP_COMPANY } from './data';
import { expect, test } from './fixtures';

// Spec sem seletores, fetch ou SQL: so os 9 passos de negocio (pages + fixtures). Ver README (E2E) e spec 019.
test('onboarding: admin -> empresa -> master no ERP', async ({
  setupPage, emailVerification, verifyEmailPage, auth0, adminLogin, adminShell, companies, companyForm, apiClient, db, masterSeed, erpLogin, erpHome,
}) => {
  await test.step('1. cadastro do admin (wizard /setup)', async () => {
    await setupPage.goto();
    await setupPage.register(
      { ...SETUP_COMPANY, email: ADMIN.email },
      { appId: SETUP.id, appSecret: SETUP.secret, name: ADMIN.name, cpf: ADMIN.cpf, password: ADMIN.password },
    );
    await setupPage.expectRedirectedToLogin();
  });

  await test.step('2. confirmacao de e-mail: link do e-mail simulado abre a tela de confirmacao do Admin', async () => {
    const email = await emailVerification.requestFor(ADMIN.email);
    expect(email.link).toContain('/auth/verify-email?h=');
    await verifyEmailPage.openLinkAndExpectConfirmed(email.link);
    expect(emailVerification.isVerifiedInAdminDb(ADMIN.email)).toBe(true);
    await auth0.openTicket(email.ticketUrl); // pagina de confirmacao do Auth0 (A1)
    expect(await auth0.isEmailVerified(email.auth0Id)).toBe(true);
  });

  await test.step('3. login admin', async () => {
    await adminLogin.goto();
    await adminLogin.login(ADMIN.email, ADMIN.password);
  });

  await test.step('4. Meu perfil e lista de empresas (so a empresa principal do /setup)', async () => {
    await adminShell.openProfile();
    await companies.goto();
    await companies.expectListed(SETUP_COMPANY.legalName);
    await companies.expectNotListed(COMPANY.legalName);
  });

  await test.step('5. nova empresa + master: POST /api/admin/companies', async () => {
    const planId = await apiClient.firstPlanId();
    const segmentId = await apiClient.firstSegmentId();
    await companyForm.goto();
    const created = await companyForm.create({ ...COMPANY, email: MASTER.email, planId, segmentId }, MASTER);
    expect(created.status()).toBeLessThan(300);
    expect(db.count('admin.companies', `cnpj = '${COMPANY.cnpj}'`)).toBe(1);
  });

  await test.step('5b. fixture: provisioning do master (gap G7, ver support/master-seed.ts)', async () => {
    await masterSeed.provision(MASTER, COMPANY.cnpj, COMPANY.legalName);
  });

  await test.step('6. logout admin', () => adminShell.logout());

  await test.step('7. login master', async () => {
    await erpLogin.goto();
    await erpLogin.login(MASTER.email, MASTER.password);
  });

  await test.step('8. ERP frontend acessivel com sessao do master', async () => {
    await erpHome.goto();
    await erpHome.expectSessionActive();
  });

  await test.step('9. logout master', () => erpHome.logout());
});
