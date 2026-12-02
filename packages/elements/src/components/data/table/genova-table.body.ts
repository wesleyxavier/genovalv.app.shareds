import type { TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { TableColumn, TableRow, createTranslator } from '@genovalv/core';
import { renderRow } from './genova-table.row';
import { renderSelectionBox, toggleRow } from './genova-table.selection';
import { renderStateRow, type TableStateRow } from './genova-table.states';

export interface TableBody extends Omit<TableStateRow, 'columnCount'> {
  rows: readonly TableRow[];
  columns: readonly TableColumn[];
  withActions: boolean;
  isTree?: boolean;
  selectable: boolean;
  selectedIds: readonly string[];
  onSelect: (selectedIds: string[]) => void;
  onAction: (rowId: string, actionId: string) => void;
}

type Translate = ReturnType<typeof createTranslator>;

/** `rows` are the visible ones: none while loading or after an error. */
export function renderBody(t: Translate, body: TableBody): TemplateResult | unknown {
  const { rows, columns, withActions, selectable, selectedIds } = body;
  if (rows.length === 0) {
    const columnCount = columns.length + Number(withActions) + Number(selectable);
    return renderStateRow(t, { ...body, columnCount });
  }
  return repeat(rows, (row) => row.id, (row) => {
    const selected = selectable && selectedIds.includes(row.id);
    return renderRow({
      row, columns, withActions, isTree: Boolean(body.isTree), selected, actionsLabel: t('table.actionsColumn'),
      unavailableLabel: t('table.unavailable'),
      onAction: (actionId) => body.onAction(row.id, actionId),
      selection: selectable ? renderSelectionBox({
        label: t('table.selectRow', { row: row.label ?? row.id }),
        state: selected ? 'all' : 'none',
        onToggle: () => body.onSelect(toggleRow(selectedIds, row.id)),
      }) : null,
    });
  });
}
