import type { Page, TestInfo } from '@playwright/test';

export interface RouteFindings {
  consoleErrors: string[];
  pageErrors: string[];
  badResponses: string[];
  failedRequests: string[];
}

// Em-pagina: percorre o DOM, shadow roots abertos incluidos, e lista genova-* sem definicao ou ainda nao atualizados.
function notUpgradedInDocument(): string[] {
  const bad: string[] = [];
  const walk = (root: Document | ShadowRoot): void => {
    for (const el of Array.from(root.querySelectorAll('*'))) {
      if (el.localName.startsWith('genova-') && (!customElements.get(el.localName) || !el.matches(':defined'))) {
        bad.push(el.localName);
      }
      if (el.shadowRoot) walk(el.shadowRoot);
    }
  };
  walk(document);
  return bad;
}

/** Coleta erros de console/pagina/rede por rota e verifica upgrade dos `genova-*` (shadow DOM e iframes inclusos). */
export class RouteProbe {
  private findings: RouteFindings = { consoleErrors: [], pageErrors: [], badResponses: [], failedRequests: [] };

  constructor(private readonly page: Page) {
    page.on('console', (m) => {
      if (m.type() === 'error') this.findings.consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => this.findings.pageErrors.push(e.message));
    page.on('response', (r) => {
      if (r.status() >= 400) this.findings.badResponses.push(`${r.status()} ${r.url()}`);
    });
    page.on('requestfailed', (r) => {
      const failure = r.failure()?.errorText ?? 'failed';
      if (!failure.includes('ERR_ABORTED')) this.findings.failedRequests.push(`${failure} ${r.url()}`); // aborto = navegacao/prefetch cancelado
    });
  }

  /** Zera os achados antes de visitar a proxima rota. */
  reset(): void {
    this.findings = { consoleErrors: [], pageErrors: [], badResponses: [], failedRequests: [] };
  }

  /** Lista de problemas da rota atual (vazia = limpa). Cada item nomeia a categoria. */
  problems(): string[] {
    const f = this.findings;
    return [
      ...f.consoleErrors.map((m) => `console.error: ${m}`),
      ...f.pageErrors.map((m) => `pageerror: ${m}`),
      ...f.badResponses.map((m) => `http: ${m}`),
      ...f.failedRequests.map((m) => `request: ${m}`),
    ];
  }

  /** `genova-*` nao atualizados em todos os frames (inclui iframes, mesmo origin ou nao). */
  async notUpgraded(): Promise<string[]> {
    const perFrame = await Promise.all(this.page.frames().map((frame) => frame.evaluate(notUpgradedInDocument).catch(() => [])));
    return perFrame.flat();
  }

  async screenshot(name: string, testInfo: TestInfo): Promise<void> {
    const file = `playwright-report/tour/${name.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'root'}.png`;
    await this.page.screenshot({ path: file, fullPage: true });
    await testInfo.attach(name, { path: file, contentType: 'image/png' });
  }
}
