# Quickstart: validação da feature 016

Execute a partir de `worktrees/016-shared-profile-and-admin-data-ui`.

## 1. Preparar o worktree

O worktree começa sem `node_modules`.

```powershell
npm install
```

## 2. Baseline antes das mudanças

```powershell
npm run test:unit
```

Esperado: todos os testes passam na versão 0.7.0. Anotar o total, para comparar no fim.

## 3. Ciclo TDD por área

```powershell
npm run test --workspace=@genovalv/core
npm run test --workspace=@genovalv/elements -- tests/data-table.cells.test.ts
npm run test --workspace=@genovalv/elements -- tests/image-cropper.test.ts
```

Os testes são escritos antes da implementação. Cada um precisa falhar pelo motivo certo antes de passar.

## 4. Build e tipos

```powershell
npm run build
```

Esperado: ESM e `.d.ts` gerados para `core`, `tokens`, `elements` e `server`.

## 5. Playground: verificação visual e de teclado

```powershell
npm run preview
```

Abrir `http://localhost:4173` e conferir:

- **Grade**: ação bloqueada esmaecida, alcançável pelo Tab, sem evento ao acionar. Ação de perigo em vermelho.
- **Ícones**: `edit`, `block`, `enable`, `delete`, `lock` e `camera`, cada um com dica.
- **Recorte**: arrastar, ampliar e mover com setas. Salvar gera JPEG de 512×512 (conferir no evento).
- **Aviso**: título acima da mensagem. Botão de fechar com rótulo nos três idiomas.
- **Larguras**: 390 px e 1280 px.

## 6. E2E

```powershell
npm run test:e2e
```

Projetos `chromium-desktop` (1280×800) e `chromium-mobile` (390×844). Esperado: os casos anteriores continuam verdes, mais os novos.

## 7. Empacotamento para consumo pelos apps

```powershell
npm pack --workspace=@genovalv/core --pack-destination dist\pack
npm pack --workspace=@genovalv/tokens --pack-destination dist\pack
npm pack --workspace=@genovalv/elements --pack-destination dist\pack
npm pack --workspace=@genovalv/server --pack-destination dist\pack
```

Esperado: quatro arquivos `.tgz` na versão 0.8.0 em `dist\pack`. A pasta `dist` é ignorada pelo Git.

## 8. Checagens da constituição

- Nenhum arquivo tocado passa de 100 linhas.
- Nenhum `any` nos arquivos novos.
- Nenhum acesso a `window`, `document` ou `customElements` no escopo de módulo.
- Teste SSR do novo elemento passa em ambiente Node.
