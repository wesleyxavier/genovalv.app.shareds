import type { Auth0Simulator } from './auth0-simulator';
import type { Db } from './db';
import { ERP_FRONT_DB, ERP_FRONT_DDL } from './erp-front-schema';
import { newGuid } from './helpers';

export interface MasterUser {
  email: string;
  password: string;
  name: string;
  cpf: string;
}

/**
 * CONTORNO (gap G7): o Admin nao cria o master no Auth0 (provisioner nao ligado no DI), a ERP API de develop nao
 * tem `/internal/v1/provisioning` e o front ERP le o schema legado `erp.*`. Este fixture faz o que o provisioning
 * faria (usuario no simulator + DB `erp_front`) e desfaz tudo no teardown.
 */
export class MasterSeed {
  constructor(
    private readonly db: Db,
    private readonly simulator: Auth0Simulator,
  ) {}

  async provision(master: MasterUser, cnpj: string, legalName: string): Promise<void> {
    await this.simulator.createUser(master);
    this.db.query(`DROP DATABASE IF EXISTS ${ERP_FRONT_DB} WITH (FORCE)`, 'postgres');
    this.db.query(`CREATE DATABASE ${ERP_FRONT_DB}`, 'postgres');
    this.db.query(ERP_FRONT_DDL, ERP_FRONT_DB);
    const [userId, companyId] = [newGuid(), newGuid()];
    const tenant = this.db.query(`select tenant_id from admin.companies where cnpj = '${cnpj}'`);
    this.db.query(
      `INSERT INTO erp.users (id, email, email_verified, full_name, document_type, document_number)
         VALUES ('${userId}', '${master.email}', true, '${master.name}', 'CPF', '${master.cpf}');
       INSERT INTO erp.companies (id, tenant_id, cnpj, legal_name) VALUES ('${companyId}', '${tenant}', '${cnpj}', '${legalName}');
       INSERT INTO erp.user_company_bindings (id, user_id, company_id, profile_id, branch_type)
         VALUES ('${newGuid()}', '${userId}', '${companyId}', '${newGuid()}', 'headquarters');`,
      ERP_FRONT_DB,
    );
  }

  teardown(): void {
    this.db.query(`DROP DATABASE IF EXISTS ${ERP_FRONT_DB} WITH (FORCE)`, 'postgres');
  }
}
