import { execFileSync } from 'node:child_process';

export const COMPOSE = ['compose', '--env-file', 'e2e-flow/.keys/e2e.env', '-f', 'docker-compose.e2e.yml'];

/** Acesso ao Postgres do stack E2E (container `postgres`); saida tabular sem cabecalho. */
export class Db {
  query(sql: string, database = 'genova'): string {
    const args = [...COMPOSE, 'exec', '-T', 'postgres', 'psql', '-U', 'genova', '-d', database, '-tA', '-c', sql];
    return execFileSync('docker', args, { encoding: 'utf8' }).trim();
  }

  count(table: string, where: string): number {
    return Number(this.query(`select count(*) from ${table} where ${where}`));
  }
}
