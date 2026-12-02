import { html, nothing, type TemplateResult } from 'lit';
import type { TableColumn, TableRow } from '@genovalv/core';
import { renderRowActions } from './genova-table.actions';
import { renderCell } from './genova-table.cells';

export interface TableBodyRow {
  row: TableRow;
  columns: readonly TableColumn[];
  withActions: boolean;
  isTree?: boolean;
  selection: TemplateResult | null;
  selected: boolean;
  actionsLabel: string;
  unavailableLabel: string;
  onAction: (actionId: string) => void;
}

export function renderRow(data: TableBodyRow): TemplateResult {
  const { row, onAction } = data;
  const isTree = Boolean(data.isTree);
  const level = row.parentId ? 2 : 1;
  return html`<tr role="row" data-row=${row.id} data-selected=${data.selected}
    aria-level=${isTree ? String(level) : nothing}
    data-level=${isTree ? String(level) : nothing}
    data-parent-id=${row.parentId ?? nothing}
    tabindex=${isTree ? '0' : nothing}>
    ${data.selection ? html`<td class="select" role="cell">${data.selection}</td>` : nothing}
    ${data.columns.map((column, index) => html`
      <td role="cell" data-column=${column.id} data-label=${column.label}
        data-align=${column.align ?? 'start'}>
        ${isTree && level === 2 && index === 0 ? html`<span class="tree-connector" aria-hidden="true"></span>` : nothing}
        ${renderCell(row.cells[column.id], onAction)}
      </td>`)}
    ${data.withActions
      ? html`<td role="cell" class="actions" data-label=${data.actionsLabel}>${renderRowActions(row.actions ?? [], data.unavailableLabel, onAction)}</td>`
      : nothing}
  </tr>`;
}
