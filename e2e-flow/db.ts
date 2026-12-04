import { execFileSync } from 'node:child_process';

export const COMPOSE = ['compose', '--env-file', 'e2e-flow/.keys/e2e.env', '-f', 'docker-compose.e2e.yml'];

// Consulta o Postgres do stack E2E (container postgres) e devolve a saida tabular sem cabecalho.
export function psql(sql: string, database = 'genova'): string {
  return execFileSync('docker', [...COMPOSE, 'exec', '-T', 'postgres', 'psql', '-U', 'genova', '-d', database, '-tA', '-c', sql], {
    encoding: 'utf8',
  }).trim();
}

export function erpApiLogs(): string {
  return execFileSync('docker', [...COMPOSE, 'logs', 'erp-api', '--no-color'], { encoding: 'utf8' });
}
