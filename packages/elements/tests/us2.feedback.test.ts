import { afterEach, describe, expect, it } from 'vitest';
import { registerGenovaElements } from '../src/index';

describe('US2 Action Button & Alert Banner', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('blocks genova-action event while state is validating or disabled', async () => {
    const btn = document.createElement('genova-action-button') as HTMLElement & {
      state: 'idle' | 'validating' | 'success' | 'error';
      disabled: boolean;
      updateComplete: Promise<boolean>;
    };
    document.body.appendChild(btn);
    await btn.updateComplete;

    let clicks = 0;
    btn.addEventListener('genova-action', () => {
      clicks += 1;
    });

    const nativeBtn = () => btn.shadowRoot?.querySelector('button') as HTMLButtonElement;
    nativeBtn().click();
    expect(clicks).toBe(1);

    btn.state = 'validating';
    await btn.updateComplete;
    expect(nativeBtn().disabled).toBe(true);
    nativeBtn().click();
    expect(clicks).toBe(1);

    btn.state = 'idle';
    btn.disabled = true;
    await btn.updateComplete;
    nativeBtn().click();
    expect(clicks).toBe(1);
  });

  it('renders genova-alert-banner only when visible and exposes role=alert for error', async () => {
    const alert = document.createElement('genova-alert-banner') as HTMLElement & {
      variant: 'error' | 'success' | 'warning' | 'info';
      message: string;
      visible: boolean;
      updateComplete: Promise<boolean>;
    };
    alert.variant = 'error';
    alert.message = 'Credenciais inválidas';
    alert.visible = false;
    document.body.appendChild(alert);
    await alert.updateComplete;

    expect(alert.shadowRoot?.querySelector('[role="alert"]')).toBeNull();

    alert.visible = true;
    await alert.updateComplete;
    const banner = alert.shadowRoot?.querySelector('[role="alert"]');
    expect(banner?.textContent).toContain('Credenciais inválidas');
  });
});

describe('US4 Toast with title', () => {
  registerGenovaElements();
  afterEach(() => { document.body.innerHTML = ''; });

  type Toast = HTMLElement & { title: string; message: string; locale: string; updateComplete: Promise<boolean> };

  async function toast(props: Partial<Toast> = {}): Promise<Toast> {
    const el = document.createElement('genova-toast') as Toast;
    Object.assign(el, { message: 'Use a nova senha no próximo acesso.', ...props });
    document.body.appendChild(el);
    await el.updateComplete;
    return el;
  }

  const find = (el: Toast, selector: string) => el.shadowRoot?.querySelector<HTMLElement>(selector) ?? null;

  it('shows the title before the message only when there is one', async () => {
    const titled = await toast({ title: 'Senha alterada' });
    expect(find(titled, 'strong.title')?.textContent).toBe('Senha alterada');
    expect(find(titled, '[role="status"]')?.textContent?.indexOf('Senha alterada'))
      .toBeLessThan(find(titled, '[role="status"]')!.textContent!.indexOf('Use a nova'));
    expect(find(await toast(), 'strong')).toBeNull();
  });

  it.each([['pt-BR', 'Fechar'], ['en-US', 'Close']])('labels the close button in %s', async (locale, label) => {
    const el = await toast({ locale });
    expect(find(el, 'button')?.getAttribute('aria-label')).toBe(label);
  });

  it('keeps emitting genova-close', async () => {
    const el = await toast({ title: 'Senha alterada' });
    let closed = 0;
    el.addEventListener('genova-close', () => { closed += 1; });
    find(el, 'button')?.click();
    expect(closed).toBe(1);
  });
});
