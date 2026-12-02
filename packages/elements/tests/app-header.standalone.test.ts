import { describe, expect, it } from 'vitest';
import { GenovaAppHeaderElement } from '../src/components/navigation/app-header/genova-app-header';
import { registerCustomElement } from '../src/register';

// Own file on purpose: the registry only has what the header itself brings.
describe('<genova-app-header> registered on its own', () => {
  it('registers genova-avatar for its user button', async () => {
    registerCustomElement('genova-app-header', GenovaAppHeaderElement);
    expect(customElements.get('genova-avatar')).toBeDefined();
    const el = document.createElement('genova-app-header') as GenovaAppHeaderElement;
    el.userName = 'Administrador';
    document.body.appendChild(el);
    await el.updateComplete;
    const avatar = el.shadowRoot?.querySelector('genova-avatar');
    expect(avatar?.shadowRoot?.querySelector('svg.default-avatar')).toBeTruthy();
  });
});
