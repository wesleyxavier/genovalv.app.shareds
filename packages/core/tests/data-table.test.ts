import { describe, expect, it } from 'vitest';
import {
  headerSelectionState, nextSort, normalizeCell, normalizeColumns, normalizeRows, pruneSelection,
  type TableRow,
} from '../src';

describe('data table normalization', () => {
  it('turns string columns into { id: index, label }', () => {
    expect(normalizeColumns(['Cliente', 'CNPJ'])).toEqual([
      { id: '0', label: 'Cliente' },
      { id: '1', label: 'CNPJ' },
    ]);
  });

  it('keeps object columns unchanged', () => {
    const column = { id: 'name', label: 'Empresa', sortable: true };
    expect(normalizeColumns([column])[0]).toBe(column);
  });

  it('turns string[] rows into rows with index ids and cells keyed by column id', () => {
    const columns = normalizeColumns(['Cliente', 'CNPJ']);
    expect(normalizeRows([['Hotel', '12'], ['Resort']], columns)).toEqual([
      { id: '0', cells: { '0': 'Hotel', '1': '12' } },
      { id: '1', cells: { '0': 'Resort' } },
    ]);
  });

  it('maps legacy cells by position onto custom column ids', () => {
    const rows = normalizeRows([['Hotel']], [{ id: 'name', label: 'Empresa' }]);
    expect(rows[0]?.cells).toEqual({ name: 'Hotel' });
  });

  it('keeps object rows unchanged', () => {
    const row: TableRow = { id: 'a', cells: { name: { type: 'mono', value: '1' } } };
    expect(normalizeRows([row], [])[0]).toBe(row);
  });

  it('treats a string cell as text and an absent cell as empty text', () => {
    expect(normalizeCell('Jeans')).toEqual({ type: 'text', value: 'Jeans' });
    expect(normalizeCell(undefined)).toEqual({ type: 'text', value: '' });
  });

  it('keeps object cells unchanged', () => {
    const cell = { type: 'badge', label: 'Ativa', variant: 'success' } as const;
    expect(normalizeCell(cell)).toBe(cell);
  });
});

describe('data table sorting and selection', () => {
  it('starts another column ascending and toggles the same column', () => {
    expect(nextSort(null, 'name')).toEqual({ columnId: 'name', direction: 'asc' });
    expect(nextSort({ columnId: 'name', direction: 'asc' }, 'name').direction).toBe('desc');
    expect(nextSort({ columnId: 'name', direction: 'desc' }, 'name').direction).toBe('asc');
    expect(nextSort({ columnId: 'name', direction: 'desc' }, 'doc'))
      .toEqual({ columnId: 'doc', direction: 'asc' });
  });

  it('reports none, some or all for the header, and none for an empty list', () => {
    expect(headerSelectionState(['a', 'b'], [])).toBe('none');
    expect(headerSelectionState(['a', 'b'], ['b'])).toBe('some');
    expect(headerSelectionState(['a', 'b'], ['b', 'a'])).toBe('all');
    expect(headerSelectionState(['a'], ['z'])).toBe('none');
    expect(headerSelectionState([], ['a'])).toBe('none');
  });

  it('removes ids that are no longer visible', () => {
    expect(pruneSelection(['a', 'c'], ['c', 'b', 'a'])).toEqual(['c', 'a']);
    expect(pruneSelection([], ['a'])).toEqual([]);
  });
});
