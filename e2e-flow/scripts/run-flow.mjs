// Orquestra o E2E: gera chaves, sobe a stack (Docker), roda Playwright, salva logs e derruba a stack.
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';

const compose = ['compose', '--env-file', 'e2e-flow/.keys/e2e.env', '-f', 'docker-compose.e2e.yml'];
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32', ...opts });

// Args: --project=<nome> (onboarding|tour|selftest) e --visual (headed + slowMo 300; equivale a E2E_VISUAL=1).
const args = process.argv.slice(2);
const projectArgs = args.filter((a) => a.startsWith('--project='));
const visual = args.includes('--visual') || process.env.E2E_VISUAL === '1';

let status = run('node', ['e2e-flow/scripts/prepare-env.mjs']).status ?? 1;

// Estado limpo: o wizard /setup so roda uma vez, entao o volume do Postgres e recriado a cada execucao.
run('docker', [...compose, 'down']);
rmSync(`${process.env.E2E_DATA_DIR ?? 'C:/Docker-Volumes/genova/e2e'}/postgres`, { recursive: true, force: true });

if (status === 0) status = run('docker', [...compose, 'up', '-d', '--build', '--wait']).status ?? 1;
if (status === 0) status = run('npx', ['playwright', 'test', '-c', 'playwright.flow.config.ts', ...projectArgs], { env: { ...process.env, ...(visual ? { E2E_VISUAL: '1' } : {}) } }).status ?? 1;

mkdirSync('playwright-report', { recursive: true });
const logs = spawnSync('docker', [...compose, 'logs', '--no-color', '--tail', '400'], { encoding: 'utf8', shell: process.platform === 'win32' });
writeFileSync('playwright-report/flow-stack.log', `${logs.stdout}\n${logs.stderr}`);
if (!process.env.E2E_KEEP) run('docker', [...compose, 'down']); // E2E_KEEP=1 mantem a stack para depuracao
process.exit(status);
