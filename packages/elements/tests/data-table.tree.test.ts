import { describe, expect, it } from 'vitest';
import { registerGenovaElements } from '../src/index';
import type { GenovaTableElement } from '../src/components/data/table/genova-table';

registerGenovaElements();

describe('GenovaTableElement treegrid', () => {
  it('renders treegrid with two-level hierarchy, connectors, hidden/title actions, and building-plus icon', async () => {
    const el = document.createElement('genova-table') as GenovaTableElement;
    el.columns = [
      { id: 'name', label: 'Empresa' },
      { id: 'cnpj', label: 'CNPJ' },
    ];
    el.rows = [
      {
        id: 'hq-1',
        cells: { name: { type: 'stacked', primary: 'Matriz SA', secondary: 'Matriz' }, cnpj: { type: 'mono', value: '12.345.678/0001-90' } },
        actions: [
          { id: 'add-branch', label: 'Nova filial', title: 'Adicionar filial', icon: 'building-plus' },
          { id: 'secret', label: 'Oculta', icon: 'edit', hidden: true },
        ],
      },
      {
        id: 'br-1',
        parentId: 'hq-1',
        cells: { name: { type: 'stacked', primary: 'Filial SP', secondary: 'Filial' }, cnpj: { type: 'mono', value: '12.345.678/0002-71' } },
      },
    ];
    document.body.appendChild(el);
    await el.updateComplete;

    const table = el.renderRoot.querySelector('table');
    expect(table?.getAttribute('role')).toBe('treegrid');

    const hqRow = el.renderRoot.querySelector('tr[data-row="hq-1"]') as HTMLTableRowElement;
    const brRow = el.renderRoot.querySelector('tr[data-row="br-1"]') as HTMLTableRowElement;
    expect(hqRow.getAttribute('aria-level')).toBe('1');
    expect(brRow.getAttribute('aria-level')).toBe('2');
    expect(brRow.getAttribute('data-parent-id')).toBe('hq-1');
    expect(brRow.querySelector('.tree-connector')).not.toBeNull();

    const addBranchBtn = hqRow.querySelector('button[data-action="add-branch"]');
    expect(addBranchBtn?.getAttribute('title')).toBe('Adicionar filial');
    expect(addBranchBtn?.querySelector('svg')).not.toBeNull();
    expect(hqRow.querySelector('button[data-action="secret"]')).toBeNull();

    hqRow.focus();
    hqRow.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(el.renderRoot.activeElement).toBe(brRow);

    el.remove();
  });
});
