import { test } from './fixtures';

// Contrato shell <-> remotes (change `platform-remote-contract`): o admin da plataforma e vinculado a empresa
// matriz criada no /setup e entra no ERP com o tenant da matriz. Fica `fixme` ate ERP shell/BFF suportarem o fluxo.
test.fixme('admin da plataforma entra no ERP com tenant da matriz', async () => {
  // passos previstos: onboarding (setup + admin) -> login no ERP com o admin -> shell repassa o tenant-id da matriz
  // ao remote -> remote carrega dados da matriz (BFF valida o vinculo usuario<->tenant).
});
