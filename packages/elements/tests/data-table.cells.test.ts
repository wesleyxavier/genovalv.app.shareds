// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { TableColumn, TableRow } from '@genovalv/core';
import { registerGenovaElements } from '../src';

type TableEl = HTMLElement & {
  columns: Array<string | TableColumn>;
  rows: Array<string[] | TableRow>;
  locale: string;
  updateComplete: Promise<boolean>;
};

const columns: TableColumn[] = [
  { id: 'name', label: 'Empresa' },
  { id: 'doc', label: 'CNPJ' },
  { id: 'segment', label: 'Segmento' },
  { id: 'status', label: 'Situação' },
  { id: 'support', label: 'Acesso de suporte' },
];

const row: TableRow = {
  id: 'a',
  cells: {
    name: { type: 'stacked', primary: 'Lavanderia A', secondary: 'exemplo-a' },
    doc: { type: 'mono', value: '00.000.000/0001-00' },
    segment: 'Jeans',
    status: { type: 'badge', label: 'Ativa', variant: 'success' },
    support: {
      type: 'buttons',
      buttons: [
        { id: 'access', label: 'Acessar como suporte', variant: 'primary', icon: 'chevron-right' },
        { id: 'off', label: 'Desabilitar suporte', disabled: true },
      ],
    },
  },
  actions: [
    { id: 'edit', label: 'Editar', icon: 'edit' },
    { id: 'delete', label: 'Excluir', icon: 'delete', disabled: true },
  ],
};

async function mount(props: Partial<TableEl>): Promise<TableEl> {
  const el = document.createElement('genova-table') as TableEl;
  Object.assign(el, props);
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

const find = (el: TableEl, selector: string) => el.shadowRoot?.querySelector<HTMLElement>(selector);
const findAll = (el: TableEl, selector: string) =>
  Array.from(el.shadowRoot?.querySelectorAll<HTMLElement>(selector) ?? []);
const text = (node: Element | null | undefined) => node?.textContent?.trim();

describe('genova-table rich cells', () => {
  beforeAll(() => registerGenovaElements());
  afterEach(() => { document.body.innerHTML = ''; });

  it('renders text, stacked, mono, badge and button cells', async () => {
    const el = await mount({ columns, rows: [row] });
    expect(text(find(el, 'td[data-column="name"] .primary'))).toBe('Lavanderia A');
    expect(text(find(el, 'td[data-column="name"] .secondary'))).toBe('exemplo-a');
    expect(text(find(el, 'td[data-column="doc"] .mono'))).toBe('00.000.000/0001-00');
    expect(text(find(el, 'td[data-column="segment"]'))).toBe('Jeans');
    expect(find(el, '.badge')?.dataset.variant).toBe('success');
    expect(findAll(el, 'button.cell-btn').map((b) => b.dataset.variant)).toEqual(['primary', 'secondary']);
    expect(find(el, 'button.cell-btn svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('marks muted text, aligns end columns and leaves absent cells empty', async () => {
    const el = await mount({
      columns: [{ id: 'a', label: 'A', align: 'end' }, { id: 'b', label: 'B' }],
      rows: [{ id: '1', cells: { a: { type: 'text', value: 'Não se aplica', muted: true } } }],
    });
    expect(text(find(el, 'td[data-column="a"] .muted'))).toBe('Não se aplica');
    expect(find(el, 'td[data-column="a"]')?.dataset.align).toBe('end');
    expect(find(el, 'th')?.dataset.align).toBe('end');
    expect(text(find(el, 'td[data-column="b"]'))).toBe('');
  });

  it('shows the translated actions column only when a row defines actions', async () => {
    const without = await mount({ columns, rows: [{ ...row, actions: undefined }] });
    expect(find(without, 'th.actions')).toBeNull();
    const withActions = await mount({ columns, rows: [row, { id: 'b', cells: {} }], locale: 'en-US' });
    expect(text(find(withActions, 'th.actions'))).toBe('Actions');
    expect(findAll(withActions, 'td.actions')).toHaveLength(2);
  });

  it('gives icon actions an accessible name', async () => {
    const el = await mount({ columns, rows: [row] });
    expect(findAll(el, 'button.icon-btn').map((b) => b.getAttribute('aria-label')))
      .toEqual(['Editar', 'Excluir (indisponível)']);
  });

  it('emits genova-row-action from icons and cell buttons, never from disabled ones', async () => {
    const el = await mount({ columns, rows: [row] });
    const events: unknown[] = [];
    document.body.addEventListener('genova-row-action', (e) => events.push((e as CustomEvent).detail));
    findAll(el, 'button.icon-btn').forEach((b) => b.click());
    findAll(el, 'button.cell-btn').forEach((b) => b.click());
    expect(events).toEqual([{ rowId: 'a', actionId: 'edit' }, { rowId: 'a', actionId: 'access' }]);
  });

  it('exposes a footer slot inside the card', async () => {
    const el = await mount({ columns, rows: [row] });
    expect(find(el, '.card slot[name="footer"]')).toBeTruthy();
  });

  it('keeps the legacy string[] / string[][] format', async () => {
    const el = await mount({ columns: ['Cliente', 'CNPJ'], rows: [['Hotel', '12'], ['Resort', '45']] });
    expect(findAll(el, 'th').map(text)).toEqual(['Cliente', 'CNPJ']);
    expect(findAll(el, 'tbody td').map(text)).toEqual(['Hotel', '12', 'Resort', '45']);
  });

  it('never interprets cell text as HTML', async () => {
    const el = await mount({ columns: ['A'], rows: [['<img src=x onerror=alert(1)>']] });
    expect(find(el, 'img')).toBeNull();
    expect(text(find(el, 'tbody td'))).toBe('<img src=x onerror=alert(1)>');
  });
});
