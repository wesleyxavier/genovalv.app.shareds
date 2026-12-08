import { expect, type Locator, type Page } from '@playwright/test';

/** Slot do modulo no shell do ERP (web component ou iframe). Contrato: ERP `docs/module-contract.md`. */
export class ModuleHostPage {
  readonly slot: Locator;
  readonly error: Locator;
  readonly header: Locator;

  constructor(private readonly page: Page) {
    this.slot = page.getByTestId('module-slot');
    this.error = page.getByTestId('module-error');
    this.header = page.locator('genova-app-header');
  }

  /** Remote web component montado: `genova-ready` recebido (slot sem aria-busy) e custom element definido. */
  async expectMounted(remoteId: string): Promise<void> {
    const tag = `genova-${remoteId}-app`;
    await expect(this.slot, `slot de ${remoteId} sem genova-ready (modulo nao montou)`).toHaveAttribute('aria-busy', 'false', { timeout: 30_000 });
    await expect(this.page.locator(tag)).toHaveCount(1);
    expect(await this.page.evaluate((t) => Boolean(customElements.get(t)), tag), `${tag} nao definido (remote-entry.js nao registrou o elemento)`).toBe(true);
  }

  /** Remote iframe: elemento do `/_remotes/<id>/` presente, no mesmo origin do shell. */
  async expectIframeLoaded(remoteId: string): Promise<void> {
    const frame = this.page.locator(`iframe[src^="/_remotes/${remoteId}/"]`);
    await expect(frame, `iframe de ${remoteId} ausente`).toHaveCount(1);
    const src = await frame.getAttribute('src');
    expect(new URL(src ?? '', this.page.url()).origin).toBe(new URL(this.page.url()).origin);
  }

  async expectIsolatedError(): Promise<void> {
    await expect(this.error).toBeVisible({ timeout: 30_000 });
    await expect(this.header).toBeVisible();
  }
}
