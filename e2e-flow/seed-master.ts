import { execFileSync } from 'node:child_process';
import { COMPOSE, psql } from './db';
import { MASTER } from './data';

// FIXTURE (gap G7): o Admin nao cria o master no Auth0 (provisioner nao ligado no DI) e a ERP API de develop
// nao tem /internal/v1/provisioning, nem o front ERP tem DB proprio provisionado. Para exercitar os passos 7-9
// (login do master no front ERP), o teste semeia o que o provisioning faria: usuario no simulator Auth0 e o
// schema legado `erp.*` lido pelo front, em um DB separado (erp_front) para nao colidir com o da ERP API.
const SIM_SEED = `
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
fetch('https://localhost:4400/api/v2/users', { method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email: process.argv[1], password: process.argv[2], name: process.argv[3], email_verified: true }) })
  .then((r) => { if (!r.ok) throw new Error('seed master: ' + r.status); });
`;

const DDL = `
CREATE SCHEMA IF NOT EXISTS erp;
CREATE TABLE erp.users (id uuid PRIMARY KEY, auth0_id text, email text NOT NULL, email_verified boolean NOT NULL DEFAULT false,
  full_name text NOT NULL, document_type text NOT NULL, document_number text NOT NULL, active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE erp.companies (id uuid PRIMARY KEY, tenant_id uuid NOT NULL, cnpj text NOT NULL, company_group uuid,
  legal_name text NOT NULL, sandbox boolean NOT NULL DEFAULT false, active boolean NOT NULL DEFAULT true);
CREATE TABLE erp.user_company_bindings (id uuid PRIMARY KEY, user_id uuid NOT NULL, company_id uuid NOT NULL,
  profile_id uuid NOT NULL, branch_type text NOT NULL, sandbox boolean NOT NULL DEFAULT false, active boolean NOT NULL DEFAULT true);
CREATE TABLE erp.audit_logs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), level text NOT NULL, action text NOT NULL, actor_email text,
  actor_user_id text, tenant_id text, error_message text, metadata_json text, created_at timestamptz NOT NULL DEFAULT now());
`;

export function seedMaster(cnpj: string, legalName: string): void {
  execFileSync('docker', [...COMPOSE, 'exec', '-T', 'auth0-simulator', 'node', '-e', SIM_SEED, MASTER.email, MASTER.password, MASTER.name]);
  psql('CREATE DATABASE erp_front', 'postgres');
  psql(DDL, 'erp_front');
  const tenant = psql(`select tenant_id from admin.companies where cnpj = '${cnpj}'`);
  psql(
    `INSERT INTO erp.users (id, email, email_verified, full_name, document_type, document_number)
       VALUES ('00000000-0000-4000-8000-000000000001', '${MASTER.email}', true, '${MASTER.name}', 'CPF', '${MASTER.cpf}');
     INSERT INTO erp.companies (id, tenant_id, cnpj, legal_name) VALUES ('00000000-0000-4000-8000-000000000002', '${tenant}', '${cnpj}', '${legalName}');
     INSERT INTO erp.user_company_bindings (id, user_id, company_id, profile_id, branch_type)
       VALUES ('00000000-0000-4000-8000-000000000003', '00000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000004', 'headquarters');`,
    'erp_front',
  );
}
