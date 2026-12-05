// Schema legado `erp.*` lido pelo front ERP (DB separado `erp_front`). Contorno do gap G7.
export const ERP_FRONT_DB = 'erp_front';

export const ERP_FRONT_DDL = `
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
