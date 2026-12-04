// Gera par ES256 de TESTE (efemero) para o Admin assinar tokens internos (G4). Nunca versionado.
import { generateKeyPairSync } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';

const dir = new URL('../.keys/', import.meta.url);
mkdirSync(dir, { recursive: true });
const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const pem = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString().trim();
writeFileSync(new URL('e2e.env', dir), `E2E_ADMIN_PRIVATE_KEY="${pem.replaceAll('\n', '\n')}"\n`);
console.log('[e2e] chave ES256 de teste gerada em e2e-flow/.keys/e2e.env');
