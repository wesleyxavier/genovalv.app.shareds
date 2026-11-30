# Quickstart: validação da 014-table-avatar-evolution

Contratos em [contracts/elements-contract.md](contracts/elements-contract.md).

## Comandos (a partir de `New/Shareds/`, na worktree)

```powershell
npm install
```

```powershell
npm run build
```

```powershell
npm run test:coverage
```

```powershell
npm run test:e2e
```

Esperado: build sem erros, 100% de cobertura no core e suítes aprovadas em
`chromium-desktop` e `chromium-mobile`.

## Cenários no Storybook

```powershell
npm run preview
```

1. **Listagem de referência** (6 linhas): comparar com
   [a imagem](design/ref-listagem-empresas.webp); acionar botões e ações e conferir os eventos.
2. **Legado**: as stories atuais de tabela, paginação e avatar abrem sem alteração de código.
3. **Ordenação, seleção e estados**: alternar ordem, marcar todas e parte; ver carregando,
   vazio e erro com "Tentar novamente".
4. **390 px**: cartões, ordenação e seleção disponíveis, sem rolagem horizontal da página.
5. **Estados do avatar**: comparar os 11 estados e os 4 tamanhos com
   [a imagem](design/ref-foto-perfil-estados.webp).
6. **Troca de foto**: por clique, teclado e arraste; mover e ampliar; confirmar com envio
   simulado em sucesso e falha; cancelar com Esc e conferir o retorno do foco.
7. **Recusas**: GIF, arquivo de 5 MB + 1 byte, dois arquivos e imagem corrompida; arquivo de
   exatamente 5 MB é aceito.
8. **Foto com EXIF rotacionado**: o recorte aparece na orientação correta.
9. **Menu superior**: repouso, mouse em cima e menu aberto.
10. **Idiomas**: repetir 1, 3 e 6 com `en-US` e `es-ES`.
