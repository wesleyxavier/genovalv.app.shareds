// Credenciais exclusivas do ambiente E2E local (nada real).
export const ADMIN = { email: 'admin.e2e@genova.test', password: 'Admin#E2e12345', name: 'Admin E2E', cpf: '52998224725' };
export const MASTER = { email: 'master.e2e@genova.test', password: 'Master#E2e12345', name: 'Master E2E', cpf: '11144477735' };
// Empresa principal criada pelo wizard /setup (e-mail = e-mail do admin).
export const SETUP_COMPANY = { cnpj: '11222333000181', legalName: 'Matriz E2E Ltda', tradeName: 'Matriz E2E' };
// Segunda empresa cadastrada no passo 5 (CNPJ de raiz diferente).
export const COMPANY = { cnpj: '11444777000161', legalName: 'Lavanderia E2E Ltda' };
// Credenciais de setup do Admin (iguais a APP_SETUP_ID/SECRET do compose E2E).
export const SETUP = { id: process.env.E2E_SETUP_ID ?? 'e2e-setup-id', secret: process.env.E2E_SETUP_SECRET ?? 'e2e-setup-secret' };
const port = process.env.EDGE_HTTPS_PORT ?? '3110';
export const ADMIN_URL = `https://admin.genova.localhost:${port}`;
export const ERP_URL = `https://erp.genova.localhost:${port}`;
