# Report run 3: suite verde com @genovalv/* 0.9.0 real (sem remendo)

Run 1-2 invalidos quanto a versoes: Admin usava server/tokens 0.8.0 + `overrides` forcando core 0.9.0.

## Fonte dos pacotes
- Build de `develop` do Shareds (Docker node:24: `npm ci`, `npm run build`, `npm pack`). A tag `v0.9.0` NAO contem `buildAdminMenuItems` (vem de commits 018 posteriores, ainda versao 0.9.0); develop contem.
- tgz 0.9.0 ja versionados em `Shareds/packages/*` (core) estao defasados: core sem `buildAdminMenuItems`. Nao usar. Elements/server/tokens tem conteudo igual ao novo build.
- tgz do Admin (core/elements "refeitos") tinham conteudo igual ao novo build, mas o lock mantinha integrity antiga do elements.

## Versoes efetivas (verificado com `npm ls` + package.json dentro dos containers)
| App | core | elements | server | tokens |
|---|---|---|---|---|
| Admin (container) | 0.9.0 | 0.9.0 | 0.9.0 | 0.9.0 |
| ERP front (container) | 0.9.0 | 0.9.0 | 0.9.0 | 0.9.0 |
| FactoryFloor (nao alterado) | 0.9.0 STALE (sem buildAdminMenuItems) | 0.9.0 | 0.9.0 | 0.9.0 |
| Demais apps FrontEnd | sem package.json (repos vazios) | | | |
`buildAdminMenuItems` presente no core dos dois containers. `overrides` de core removido do Admin (resta vite/vitest). Obs: server 0.9.0 declara core como `peerDependencies ^0.9.0` (nao dependency).

## Sintoma vs bug real
- Sintoma (revertido): `overrides` de core (Admin); tgz 0.8.0; core/elements/server/tokens desalinhados; ERP front em 0.1.0 (agora 0.9.0; `next build` ok).
- Bug real (mantido, spec 026): `provision.post.ts` importava `getServerControllers`, que nao existe no container; queries `users` sem schema (`admin.users`). Sao codigo do app, independentes da versao da lib (nao revertidos para reteste isolado).
- Bug novo achado: lock do Admin com integrity antiga do elements (`EINTEGRITY` no `npm install` do Docker) porque `--package-lock-only` preserva entradas com mesmo nome/versao. Corrigido (recalculado do tgz).

## Resultado
`npm run test:flow` (estado limpo, `down -v` + volume postgres recriado): 1 passed (9.3s). Stack derrubada ao final.

## "Link invalido" do verify-email
NAO sumiu e nao era sintoma de versao: `/auth/verify-email` exige token real; sem token mostra "Link invalido" por design. O helper `confirmEmailSimulated` so garante status < 500. Nao ha assert sobre o conteudo.

## Ressalvas
- ERP API (Backend/genovalv.services.erp) usada no checkout local `release/0.3.0`, nao develop.
- Gap G7 (master nao chega ao ERP; fixture) permanece como no run 2.
- ERP front vitest: 1 falha Testcontainers (sem docker-in-docker), pre-existente.
