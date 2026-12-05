> **Aprovação:** seções 1–4 aprovadas pelo agente com base em decisões do usuário (brief "esqueleto de módulos + contexto básico + E2E com todos os módulos", 2026-12-05). Ambiente 100% de testes (dados/certificados fictícios). Somente specs; nenhum código nesta etapa.

## Visão

**Problema:** com 10 módulos (8 web components e 2 iframes) montados por um shell, não há garantia automatizada de que cada módulo é servido, recebe o contexto correto (`tenant-id`, `locale`, `theme`, `support-mode`, `base-path`), navega entre suas rotas, é omitido quando desativado no plano e falha de forma isolada.
**Solução:** um E2E Playwright de "fumaça" em `e2e-flow/`, no padrão POM + fixtures da skill `playwright-best-practices`, reutilizando pages/fixtures do onboarding, com 5 passos: master loga no ERP; percorre todos os módulos (rota 1 → confere contexto → rota 2 → confere título); módulo desativado no plano some do menu e a rota direta dá 404; remote quebrado isola o erro no slot; logout.
**Usuários-alvo:** devs de módulos e do shell, CI. Depende de `remotes-edge-routing` (stack) e do `platform-remote-contract`.

## Mapa Funcional

```mermaid
mindmap
  root((all-modules-smoke))
    Passo 1 Login
      Master no ERP
    Passo 2 Modulos
      registrations
      finance
      factoryfloor
      sales
      purchasinginventory
      fiscal
      transport
      hr
      dashboards iframe
      reports iframe
      Por modulo
        rota 1 e contexto ctx-tenant-id
        navega para rota 2
        confere titulo
    Passo 3 Plano
      Modulo desativado fora do menu
      Rota direta 404
    Passo 4 Falha isolada
      Remote quebrado
      Shell segue
    Passo 5 Logout
    Suporte
      POM por modulo
      Fixtures reutilizadas do onboarding
      Dados de rotas tipados em data.ts
```

## Jornadas de Usuário

```mermaid
flowchart TD
    A([Master do ERP]) --> B[Login no ERP]
    B --> C[Para cada modulo: abre rota 1]
    C --> D{ctx-tenant-id correto?}
    D -->|Sim| E[Navega para rota 2 via link do modulo]
    D -->|Nao| X([Falha])
    E --> F{Titulo da rota 2 correto?}
    F -->|Sim| G{Ha proximo modulo?}
    F -->|Nao| X
    G -->|Sim| C
    G -->|Nao| H[Desativa modulo no plano e recarrega]
    H --> I[Menu sem o modulo e rota direta 404]
    I --> J[Quebra um remote]
    J --> K[Erro no slot, header/menu seguem]
    K --> L[Logout]
    L --> M([Fim])
```

## Arquitetura Macro

```mermaid
graph LR
    PW[Playwright e2e-flow] --> EDGE[edge-proxy erp.genova.localhost]
    EDGE --> SHELL[erp-front shell]
    EDGE --> REM[10 remotes /_remotes/id/]
    SHELL --> API[erp-api Go /api/v1/tenant-menu]
    PW --> SIM[auth0-simulator]
    PW --> DB[(postgres)]
    PW -. fixtures .-> ONB[pages/support do onboarding]
```

## Funcionalidades por Área

| Funcionalidade | Ator | Prioridade | Complexidade |
|---|---|---|---|
| POM `ModuleHostPage` (menu, slot, contexto, título) | Dev E2E | Alta | M |
| Dados tipados dos 10 módulos e rotas (`modules.data.ts`) | Dev E2E | Alta | P |
| Spec `all-modules.spec.ts` (5 passos) | CI | Alta | M |
| Passo 3: desativar módulo no plano (fixture via API/DB) | Dev E2E | Alta | M |
| Passo 4: quebrar remote (parar serviço ou interceptar rota) | Dev E2E | Média | M |
| Reuso de login master e logout do onboarding | Dev E2E | Alta | P |

## Viabilidade

- [x] A solução resolve o problema declarado
- [x] Não duplica funcionalidade existente (onboarding cobre admin→master, não módulos)
- [x] Stack tecnológica definida (Playwright, POM, fixtures)
- [x] Escopo é delimitável (5 passos)
- [ ] Depende de ERP shell/BFF entregues: passos pendentes ficam `test.fixme` (Open Questions)

## Riscos Iniciais

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Shell/menu ainda não existem na `develop` | Alta | Alto | `test.fixme` por passo referenciando a change; esqueleto do spec já versionado |
| Teste lento (10 módulos, serial) | Média | Médio | `test.step` por módulo, dados dirigidos (loop), sem `waitForTimeout`; tempo máximo definido |
| Seletores frágeis | Média | Médio | `data-testid` estáveis `ctx-*` e `getByRole` |
| Passo 3/4 alteram estado compartilhado | Média | Alto | fixtures com teardown que restauram plano e remote |

## Fora de Escopo

- Testes de regras de negócio de cada módulo.
- Código dos remotes/shell e do edge (changes próprias).
- Testes visuais e de performance.
