// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { TableRow } from '@genovalv/core';
import { GenovaTableElement, registerGenovaElements } from '../src';

const rows: TableRow[] = [{
  id: 'a',
  cells: { name: 'A' },
  actions: [
    { id: 'edit', label: 'Editar', icon: 'edit' },
    { id: 'enable', label: 'Habilitar', icon: 'enable', disabled: true },
    { id: 'delete', label: 'Excluir', icon: 'delete', variant: 'danger' },
  ],
}];

async function mount(): Promise<GenovaTableElement> {
  const el = document.createElement('genova-table') as GenovaTableElement;
  Object.assign(el, { columns: [{ id: 'name', label: 'Empresa' }], rows });
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

const action = (el: Element, id: string) =>
  el.shadowRoot!.querySelector<HTMLButtonElement>(`button[data-action="${id}"]`)!;

describe('genova-table row actions', () => {
  beforeAll(() => registerGenovaElements());
  afterEach(() => { document.body.innerHTML = ''; });

  it('keeps an unavailable action focusable and announces it', async () => {
    const el = await mount();
    const blocked = action(el, 'enable');
    expect(blocked.getAttribute('aria-disabled')).toBe('true');
    expect(blocked.hasAttribute('disabled')).toBe(false);
    expect(blocked.getAttribute('aria-label')).toBe('Habilitar (indisponível)');
    expect(blocked.getAttribute('title')).toBe('Habilitar');
    blocked.focus();
    expect(el.shadowRoot!.activeElement).toBe(blocked);
  });

  it('does not mark available actions as unavailable', async () => {
    const el = await mount();
    expect(action(el, 'edit').hasAttribute('aria-disabled')).toBe(false);
    expect(action(el, 'edit').getAttribute('aria-label')).toBe('Editar');
  });

  it('emits nothing from an unavailable action, by click or Enter', async () => {
    const el = await mount();
    const events: unknown[] = [];
    el.addEventListener('genova-row-action', (e) => events.push((e as CustomEvent).detail));
    const blocked = action(el, 'enable');
    blocked.click();
    blocked.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(events).toEqual([]);
  });

  it('flags only actions that declare a variant', async () => {
    const el = await mount();
    expect(action(el, 'delete').dataset.variant).toBe('danger');
    expect(action(el, 'edit').hasAttribute('data-variant')).toBe(false);
  });
});
