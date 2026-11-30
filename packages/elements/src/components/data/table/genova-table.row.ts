import { html, nothing, type TemplateResult } from 'lit';
import type { TableColumn, TableRow } from '@genovalv/core';
import { renderRowActions } from './genova-table.actions';
import { renderCell } from './genova-table.cells';

export interface TableBodyRow {
  row: TableRow;
  columns: readonly TableColumn[];
  withActions: boolean;
  selection: TemplateResult | null;
  selected: boolean;
  onAction: (actionId: string) => void;
}

export function renderRow(data: TableBodyRow): TemplateResult {
  const { row, onAction } = data;
  return html`<tr data-row=${row.id} data-selected=${data.selected}>
    ${data.selection ? html`<td class="select">${data.selection}</td>` : nothing}
    ${data.columns.map((column) => html`
      <td data-column=${column.id} data-align=${column.align ?? 'start'}>
        ${renderCell(row.cells[column.id], onAction)}
      </td>`)}
    ${data.withActions
      ? html`<td class="actions">${renderRowActions(row.actions ?? [], onAction)}</td>`
      : nothing}
  </tr>`;
}
