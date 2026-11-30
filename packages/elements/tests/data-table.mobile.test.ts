// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { TableColumn, TableRow } from '@genovalv/core';
import { GenovaTableElement, registerGenovaElements } from '../src';

const columns: TableColumn[] = [
  { id: 'name', label: 'Empresa', sortable: true },
  { id: 'segment', label: 'Segmento' },
];
const rows: TableRow[] = [
  { id: 'a', cells: { name: 'A', segment: 'Jeans' }, actions: [{ id: 'edit', label: 'Editar', icon: 'edit' }] },
  { id: 'b', cells: { name: 'B', segment: 'Hotelaria' } },
];

async function mount(props: Partial<GenovaTableElement> = {}): Promise<GenovaTableElement> {
  const el = document.createElement('genova-table') as GenovaTableElement;
  Object.assign(el, { columns, rows, ...props });
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

const find = (el: Element, selector: string) => el.shadowRoot?.querySelector<HTMLElement>(selector) ?? null;
const findAll = (el: Element, selector: string) =>
  Array.from(el.shadowRoot?.querySelectorAll<HTMLElement>(selector) ?? []);
const roles = (el: Element, selector: string) => findAll(el, selector).map((n) => n.getAttribute('role'));
const css = () => (GenovaTableElement.styles as Array<{ cssText: string }>).map((s) => s.cssText).join('\n');

describe('genova-table narrow layout', () => {
  beforeAll(() => registerGenovaElements());
  afterEach(() => { document.body.innerHTML = ''; });

  it('declares explicit ARIA roles for table, rows, headers and cells', async () => {
    const el = await mount({ selectable: true });
    expect(find(el, 'table')?.getAttribute('role')).toBe('table');
    expect(new Set(roles(el, 'thead, tbody'))).toEqual(new Set(['rowgroup']));
    expect(new Set(roles(el, 'tr'))).toEqual(new Set(['row']));
    expect(new Set(roles(el, 'th'))).toEqual(new Set(['columnheader']));
    expect(new Set(roles(el, 'td'))).toEqual(new Set(['cell']));
  });

  it('keeps the roles in the state row', async () => {
    const el = await mount({ rows: [] });
    expect(find(el, '.state-row')?.getAttribute('role')).toBe('row');
    expect(find(el, '.state-row td')?.getAttribute('role')).toBe('cell');
  });

  it('labels every data cell and the actions cell', async () => {
    const el = await mount({ selectable: true });
    expect(findAll(el, 'tbody tr:first-child td:not(.select)').map((td) => td.dataset.label))
      .toEqual(['Empresa', 'Segmento', 'Ações']);
  });

  it('keeps row actions, including unavailable ones, in the card layout', async () => {
    const el = await mount({
      rows: [{ id: 'a', cells: {}, actions: [{ id: 'enable', label: 'Habilitar', icon: 'enable', disabled: true }] }],
    });
    const button = find(el, 'td.actions button[data-action="enable"]');
    expect(button?.getAttribute('aria-label')).toBe('Habilitar (indisponível)');
    expect(button?.getAttribute('aria-disabled')).toBe('true');
  });

  it('offers a card bar only when there is something to sort or select', async () => {
    const plain = await mount({ columns: [{ id: 'name', label: 'Empresa' }] });
    expect(find(plain, '.mobile-bar')).toBeNull();
    const sortable = await mount();
    expect(findAll(sortable, '.mobile-bar button').map((b) => b.textContent?.replace(/\s+/g, ' ').trim()))
      .toEqual(['Empresa ↕']);
    expect(find(sortable, '.mobile-bar input')).toBeNull();
  });

  it('emits the same sort and selection events from the card bar', async () => {
    const el = await mount({ selectable: true });
    const events: Array<[string, unknown]> = [];
    for (const type of ['genova-sort-change', 'genova-selection-change']) {
      el.addEventListener(type, (e) => events.push([type, (e as CustomEvent).detail]));
    }
    expect(find(el, '.mobile-bar label')?.textContent?.trim()).toBe('Selecionar todas as linhas');
    find(el, '.mobile-bar button')?.click();
    await el.updateComplete;
    find(el, '.mobile-bar input')?.click();
    await el.updateComplete;
    expect(events).toEqual([
      ['genova-sort-change', { columnId: 'name', direction: 'asc' }],
      ['genova-selection-change', { selectedIds: ['a', 'b'] }],
    ]);
  });

  it('switches to labelled cards below 768 px', () => {
    expect(css()).toContain('max-width: 767.98px');
    expect(css()).toContain('content: attr(data-label)');
  });
});
