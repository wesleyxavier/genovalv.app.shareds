// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { TableColumn, TableRow, TableSort, TableViewState } from '@genovalv/core';
import { registerGenovaElements } from '../src';

type TableEl = HTMLElement & {
  columns: TableColumn[];
  rows: TableRow[];
  selectable: boolean;
  selectedIds: string[];
  sort: TableSort | null;
  state: TableViewState;
  locale: string;
  updateComplete: Promise<boolean>;
};

const columns: TableColumn[] = [
  { id: 'name', label: 'Empresa', sortable: true },
  { id: 'segment', label: 'Segmento' },
];
const rows: TableRow[] = [
  { id: 'a', label: 'Lavanderia A', cells: { name: 'Lavanderia A', segment: 'Jeans' } },
  { id: 'b', cells: { name: 'Lavanderia B', segment: 'Hotelaria' } },
];

const events: Array<[string, unknown]> = [];
const record = (e: Event) => events.push([e.type, (e as CustomEvent).detail]);
const WATCHED = ['genova-sort-change', 'genova-selection-change', 'genova-retry', 'input', 'change'];

async function mount(props: Partial<TableEl>): Promise<TableEl> {
  const el = document.createElement('genova-table') as TableEl;
  Object.assign(el, { columns, rows, ...props });
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

const find = <T extends HTMLElement = HTMLElement>(el: TableEl, selector: string) =>
  el.shadowRoot?.querySelector(selector) as T | null;
const findAll = <T extends HTMLElement = HTMLElement>(el: TableEl, selector: string) =>
  Array.from(el.shadowRoot?.querySelectorAll(selector) ?? []) as T[];
const rowBoxes = (el: TableEl) => findAll<HTMLInputElement>(el, 'tbody input[type="checkbox"]');
const allBox = (el: TableEl) => find<HTMLInputElement>(el, 'thead input[type="checkbox"]') as HTMLInputElement;
const names = (el: TableEl) => findAll(el, 'td[data-column="name"]').map((n) => n.textContent?.trim());

describe('genova-table sorting, selection and states', () => {
  beforeAll(() => registerGenovaElements());
  afterEach(() => {
    document.body.innerHTML = '';
    events.length = 0;
    WATCHED.forEach((type) => document.body.removeEventListener(type, record));
  });
  const watch = () => WATCHED.forEach((type) => document.body.addEventListener(type, record));

  it('renders sortable headers as buttons with aria-sort, others as plain text', async () => {
    const el = await mount({ sort: { columnId: 'name', direction: 'desc' } });
    const [first, second] = findAll(el, 'thead th');
    expect(first?.getAttribute('aria-sort')).toBe('descending');
    expect(first?.querySelector('button')?.title).toBe('Ordenar por Empresa (decrescente)');
    expect(second?.hasAttribute('aria-sort')).toBe(false);
    expect(second?.querySelector('button')).toBeNull();
  });

  it('toggles the sort, emits genova-sort-change and never reorders rows', async () => {
    const el = await mount({});
    watch();
    const button = () => find(el, 'thead th button') as HTMLButtonElement;
    expect(find(el, 'thead th')?.getAttribute('aria-sort')).toBe('none');
    for (let i = 0; i < 2; i += 1) {
      button().click();
      await el.updateComplete;
    }
    expect(events).toEqual([
      ['genova-sort-change', { columnId: 'name', direction: 'asc' }],
      ['genova-sort-change', { columnId: 'name', direction: 'desc' }],
    ]);
    expect(el.sort).toEqual({ columnId: 'name', direction: 'desc' });
    expect(names(el)).toEqual(['Lavanderia A', 'Lavanderia B']);
  });

  it('has no checkboxes unless selectable', async () => {
    const el = await mount({});
    expect(el.selectable).toBe(false);
    expect(find(el, 'input[type="checkbox"]')).toBeNull();
  });

  it('names each checkbox with the row label or id', async () => {
    const el = await mount({ selectable: true });
    expect(allBox(el).getAttribute('aria-label')).toBe('Selecionar todas as linhas');
    expect(rowBoxes(el).map((b) => b.getAttribute('aria-label')))
      .toEqual(['Selecionar Lavanderia A', 'Selecionar b']);
  });

  it('shows the partial state and selects or clears all visible rows', async () => {
    const el = await mount({ selectable: true });
    watch();
    rowBoxes(el)[1]?.click();
    await el.updateComplete;
    expect([allBox(el).checked, allBox(el).indeterminate]).toEqual([false, true]);
    allBox(el).click();
    await el.updateComplete;
    expect([allBox(el).checked, allBox(el).indeterminate]).toEqual([true, false]);
    allBox(el).click();
    await el.updateComplete;
    expect(rowBoxes(el).some((b) => b.checked)).toBe(false);
    expect(events.map(([, d]) => (d as { selectedIds: string[] }).selectedIds))
      .toEqual([['b'], ['a', 'b'], []]);
    expect(events.every(([type]) => type === 'genova-selection-change')).toBe(true);
  });

  it('keeps a selection preset before the rows arrive', async () => {
    const el = await mount({ selectable: true, rows: [], selectedIds: ['b'] });
    watch();
    el.rows = rows;
    await el.updateComplete;
    expect(el.selectedIds).toEqual(['b']);
    expect(events).toEqual([]);
  });

  it('prunes the selection when rows change and tells the app', async () => {
    const el = await mount({ selectable: true, selectedIds: ['a', 'b'] });
    watch();
    el.rows = [rows[1] as TableRow];
    await el.updateComplete;
    el.rows = [];
    await el.updateComplete;
    expect(events).toEqual([
      ['genova-selection-change', { selectedIds: ['b'] }],
      ['genova-selection-change', { selectedIds: [] }],
    ]);
  });

  it('shows loading over the rows, with select all disabled', async () => {
    const el = await mount({ selectable: true, state: 'loading' });
    expect(find(el, '.state-row [role="status"]')?.textContent?.trim()).toBe('Carregando…');
    expect(find(el, 'table')?.getAttribute('aria-busy')).toBe('true');
    expect(names(el)).toEqual([]);
    expect(allBox(el).disabled).toBe(true);
  });

  it('shows the error over the rows and emits genova-retry', async () => {
    const el = await mount({ state: 'error' });
    watch();
    expect(find(el, '.state-row [role="alert"]')?.textContent?.trim())
      .toBe('Não foi possível carregar a lista.');
    expect(names(el)).toEqual([]);
    find(el, '.retry')?.click();
    expect(events).toEqual([['genova-retry', {}]]);
  });

  it('shows the empty state when ready without rows, spanning every column', async () => {
    const el = await mount({ rows: [], selectable: true });
    expect(find(el, '.state-row')?.textContent?.trim()).toBe('Nenhum registro encontrado.');
    expect(find(el, '.state-row td')?.getAttribute('colspan')).toBe('3');
    expect(allBox(el).disabled).toBe(true);
  });

  it('accepts empty-message and error-message, and translates the defaults', async () => {
    document.body.innerHTML = '<genova-table empty-message="Sem empresas" error-message="Falhou"></genova-table>';
    const el = document.body.firstElementChild as TableEl;
    await el.updateComplete;
    expect(find(el, '.state-row')?.textContent?.trim()).toBe('Sem empresas');
    el.state = 'error';
    await el.updateComplete;
    expect(find(el, '.state-row [role="alert"]')?.textContent?.trim()).toBe('Falhou');
    const english = await mount({ state: 'error', locale: 'en-US' });
    expect(find(english, '.retry')?.textContent?.trim()).toBe('Try again');
  });
});
