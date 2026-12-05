> **Aprovação:** seções 1–4 aprovadas pelo agente com base em decisões do usuário (brief de plataforma Genova, 2026-12-05, seção 2 "Contrato shell <-> remotes"). Ambiente 100% de testes (dados/certificados fictícios).

## Visão

**Problema:** o ERP passa a ser um **shell** que hospeda módulos (remotes) em frameworks diferentes — web components (Angular, React, Vue) e iframes (Next.js) — sob o mesmo domínio `erp` por path. Sem um contrato único, cada remote inventaria sua forma de receber tenant, idioma, tema e modo suporte e de avisar navegação, título, sessão expirada e prontidão, gerando acoplamento e riscos de segurança (token exposto ao JS, origem não validada).
**Solução:** definir no Shareds o **contrato shell ↔ remotes**: atributos de entrada, eventos de saída (`CustomEvent` para WC; `postMessage` só para UI em iframe, com validação de `origin`), regras de lazy load por rota e isolamento de falha; publicar os **tipos TS e constantes** no `@genovalv/core` e a **documentação** do contrato.
**Usuários-alvo:** devs do ERP shell e dos remotes (registration, finance, factoryfloor, sales, purchasinginventory, fiscal, transport, hr, dashboard, reports).

## Mapa Funcional

```mermaid
mindmap
  root((platform-remote-contract))
    Entrada shell para remote
      tenant-id empresa ativa
      locale
      theme
      support-mode
      base-path
    Saida remote para shell
      genova-navigate
      genova-title
      genova-session-expired
      genova-ready
    Transporte
      Web component CustomEvent bubbles composed
      iframe postMessage so UI com origin validado
      iframe mesmo dominio cookie HttpOnly
    Carregamento
      Lazy load por rota
      Falha isolada no slot
    Seguranca
      tenant-id nao confiavel
      BFF e API Go validam vinculo
      Nunca token em postMessage
    Entregaveis Shareds
      Tipos TS no core
      Constantes de nomes
      Type guards puros
      Doc do contrato
```

## Jornadas de Usuário

```mermaid
flowchart TD
    A([Ator: ERP shell]) --> B[Usuario abre rota /finance/...]
    B --> C[Shell resolve MenuItem kind e basePath]
    C --> D{kind}
    D -->|web-component| E[Lazy import do bundle do remote]
    D -->|iframe| F[Cria iframe same-origin no path]
    E --> G[Seta atributos tenant-id, locale, theme, support-mode, base-path]
    F --> H[Repasse de contexto conforme design]
    G --> I{Remote emite genova-ready?}
    H --> I
    I -->|Sim| J[Shell exibe remote e escuta eventos]
    I -->|Erro/timeout| K[Erro no slot; shell segue operando]
    J --> L([Fim])
    K --> L
```

```mermaid
flowchart TD
    A([Ator: Remote]) --> B[Le atributos do contrato]
    B --> C[Chama BFF/API com cookie HttpOnly]
    C --> D{Servidor valida vinculo usuario-tenant}
    D -->|Nao| E[Emite genova-session-expired ou exibe erro]
    D -->|Sim| F[Renderiza e emite genova-ready e genova-title]
    F --> G[Navegacao interna emite genova-navigate]
    G --> H([Fim])
    E --> H
```

## Arquitetura Macro

```mermaid
graph LR
    U([Usuario]) --> SHELL[ERP shell Next.js<br/>erp.dominio/]
    SHELL -->|atributos + CustomEvent| WC[Remotes WC<br/>/registration /finance /factoryfloor<br/>/sales /purchasinginventory /fiscal /transport /hr]
    SHELL -->|iframe same-origin + postMessage UI| IF[Remotes iframe<br/>/dashboard /reports]
    SHELL --> BFF[BFF ERP<br/>sessao + tenant ativo]
    WC -->|cookie HttpOnly| BFF
    IF -->|cookie HttpOnly| BFF
    BFF --> API[API Go ERP]
    CORE["@genovalv/core<br/>tipos + constantes do contrato"] -.-> SHELL
    CORE -.-> WC
    CORE -.-> IF
```

## Funcionalidades por Área

| Funcionalidade | Ator | Prioridade | Complexidade |
|---|---|---|---|
| Tipos/constantes de atributos do remote no core | Dev Shareds | Alta | P |
| Tipos/constantes dos eventos `genova-*` (detail tipado) | Dev Shareds | Alta | P |
| Tipo de mensagem `postMessage` UI-only + type guard + checagem de origin (puros) | Dev Shareds | Alta | P |
| Documento do contrato (`docs/remote-contract.md`) | Dev Shareds | Alta | M |
| Implementação no ERP shell e nos remotes | Devs ERP/remotes | Alta | G (fora deste repo) |

## Viabilidade

- [x] A solução resolve o problema declarado
- [x] Não duplica funcionalidade já existente no sistema
- [x] Stack tecnológica disponível ou definida
- [x] Escopo é delimitável (sem feature creep)
- [x] Estimativa de esforço é aceitável para o valor entregue

## Riscos Iniciais

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Remote confiar em `tenant-id` do atributo | Média | Alto | Contrato declara atributo não confiável; BFF e API Go validam vínculo usuário↔tenant em toda chamada |
| Token/JWT trafegar via `postMessage` | Baixa | Alto | Tipo de mensagem sem campo de credencial; doc proíbe; cookie HttpOnly same-origin |
| Falha de um remote derrubar o shell | Média | Médio | Isolamento no slot (erro local, shell segue) |
| Divergência de versão do contrato entre remotes | Média | Médio | Tipos versionados no `@genovalv/core` (semver) |

## Fora de Escopo

- Implementação do ERP shell (header, faixa vermelha de suporte, seletor de empresa — seção 6) e dos remotes.
- Token service-to-service EdDSA (seção 3) e sync de consolidado (seção 4) — apenas dependências de dashboard/reports/fiscal.
- Fluxo de acesso de suporte (seção 7) — consumidor do atributo `support-mode`.
- LGPD: a validar (não especificado aqui).
