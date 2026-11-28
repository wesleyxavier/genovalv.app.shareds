import { LitElement, html, nothing } from 'lit';
import { property } from 'lit/decorators.js';
import { repeat } from 'lit/directives/repeat.js';
import {
  createTranslator, normalizeColumns, normalizeRows, type TableColumn, type TableRow,
} from '@genovalv/core';
import { etapa1BaseStyles } from '../../../styles/etapa1-base.css';
import { renderRowActions } from './genova-table.actions';
import { tableActionStyles } from './genova-table.actions.styles';
import { renderCell } from './genova-table.cells';
import { tableCellStyles } from './genova-table.cells.styles';
import { tableStyles } from './genova-table.styles';

export class GenovaTableElement extends LitElement {
  static override styles = [etapa1BaseStyles, tableStyles, tableCellStyles, tableActionStyles];

  @property({ type: Array }) columns: Array<string | TableColumn> = [];
  @property({ type: Array }) rows: Array<string[] | TableRow> = [];
  @property({ type: String }) locale = 'pt-BR';

  private emitRowAction(rowId: string, actionId: string): void {
    this.dispatchEvent(new CustomEvent('genova-row-action', {
      detail: { rowId, actionId }, bubbles: true, composed: true,
    }));
  }

  private renderRow(row: TableRow, columns: TableColumn[], withActions: boolean) {
    const onAction = (actionId: string) => this.emitRowAction(row.id, actionId);
    return html`<tr data-row=${row.id}>
      ${columns.map((column) => html`
        <td data-column=${column.id} data-align=${column.align ?? 'start'}>
          ${renderCell(row.cells[column.id], onAction)}
        </td>`)}
      ${withActions
        ? html`<td class="actions">${renderRowActions(row.actions ?? [], onAction)}</td>`
        : nothing}
    </tr>`;
  }

  override render() {
    const columns = normalizeColumns(this.columns);
    const rows = normalizeRows(this.rows, columns);
    const withActions = rows.some((row) => (row.actions?.length ?? 0) > 0);
    const t = createTranslator(this.locale);
    return html`
      <div class="card">
        <div class="scroll">
          <table>
            <thead><tr>
              ${columns.map((c) => html`<th data-align=${c.align ?? 'start'} scope="col">${c.label}</th>`)}
              ${withActions
                ? html`<th scope="col" class="actions">${t('table.actionsColumn')}</th>`
                : nothing}
            </tr></thead>
            <tbody>
              ${repeat(rows, (row) => row.id, (row) => this.renderRow(row, columns, withActions))}
            </tbody>
          </table>
        </div>
        <slot name="footer"></slot>
      </div>
    `;
  }
}
