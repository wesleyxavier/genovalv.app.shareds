import { LitElement, html, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import {
  createTranslator, headerSelectionState, nextSort, normalizeColumns, normalizeRows,
  pruneSelection, type TableColumn, type TableRow, type TableSort, type TableViewState,
} from '@genovalv/core';
import { etapa1BaseStyles } from '../../../styles/etapa1-base.css';
import { tableActionStyles } from './genova-table.actions.styles';
import { renderBody } from './genova-table.body';
import { tableCellStyles } from './genova-table.cells.styles';
import { renderHeader } from './genova-table.header';
import { renderSelectionBox, toggleAll } from './genova-table.selection';
import { tableStateStyles } from './genova-table.states.styles';
import { tableStyles } from './genova-table.styles';

export class GenovaTableElement extends LitElement {
  static override styles = [
    etapa1BaseStyles, tableStyles, tableCellStyles, tableActionStyles, tableStateStyles,
  ];

  @property({ type: Array }) columns: Array<string | TableColumn> = [];
  @property({ type: Array }) rows: Array<string[] | TableRow> = [];
  @property({ type: Boolean }) selectable = false;
  @property({ attribute: false }) selectedIds: string[] = [];
  @property({ attribute: false }) sort: TableSort | null = null;
  @property({ type: String }) state: TableViewState = 'ready';
  @property({ type: String, attribute: 'empty-message' }) emptyMessage = '';
  @property({ type: String, attribute: 'error-message' }) errorMessage = '';
  @property({ type: String }) locale = 'pt-BR';
  private pruned = false;

  private emit(type: string, detail: object): void {
    this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  }

  private select(selectedIds: string[]): void {
    this.selectedIds = selectedIds;
    this.emit('genova-selection-change', { selectedIds });
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has('rows')) return;
    // The first empty `rows` must not wipe a selection preset before the data arrives.
    const previous = changed.get('rows') as unknown[] | undefined;
    if (this.rows.length === 0 && !previous?.length) return;
    const ids = normalizeRows(this.rows, normalizeColumns(this.columns)).map((row) => row.id);
    const selectedIds = pruneSelection(ids, this.selectedIds);
    if (selectedIds.length === this.selectedIds.length) return;
    this.selectedIds = selectedIds;
    this.pruned = true;
  }

  protected override updated(): void {
    if (!this.pruned) return;
    this.pruned = false;
    this.emit('genova-selection-change', { selectedIds: this.selectedIds });
  }

  override render() {
    const t = createTranslator(this.locale);
    const columns = normalizeColumns(this.columns);
    const rows = normalizeRows(this.rows, columns);
    const visible = this.state === 'ready' ? rows : [];
    const ids = visible.map((row) => row.id);
    const withActions = rows.some((row) => (row.actions?.length ?? 0) > 0);
    const selectAll = this.selectable ? renderSelectionBox({
      label: t('table.selectAll'), disabled: ids.length === 0,
      state: headerSelectionState(ids, this.selectedIds),
      onToggle: () => this.select(toggleAll(ids, this.selectedIds)),
    }) : null;
    return html`
      <div class="card">
        <div class="scroll">
          <table aria-busy=${this.state === 'loading' ? 'true' : 'false'}>
            ${renderHeader(t, {
              columns, withActions, sort: this.sort, selection: selectAll,
              onSort: (columnId) => {
                this.sort = nextSort(this.sort, columnId);
                this.emit('genova-sort-change', { ...this.sort });
              },
            })}
            <tbody>
              ${renderBody(t, {
                rows: visible, columns, withActions,
                selectable: this.selectable, selectedIds: this.selectedIds,
                state: this.state, emptyMessage: this.emptyMessage, errorMessage: this.errorMessage,
                onRetry: () => this.emit('genova-retry', {}),
                onSelect: (selectedIds) => this.select(selectedIds),
                onAction: (rowId, actionId) => this.emit('genova-row-action', { rowId, actionId }),
              })}
            </tbody>
          </table>
        </div>
        <slot name="footer"></slot>
      </div>
    `;
  }
}
