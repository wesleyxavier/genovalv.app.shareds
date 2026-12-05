import { LitElement, html, type PropertyValues } from 'lit';
import { property } from 'lit/decorators.js';
import {
  createTranslator, headerSelectionState, nextSort, normalizeColumns, normalizeRows,
  type TableColumn, type TableRow, type TableSort, type TableViewState,
} from '@genovalv/core';
import { etapa1BaseStyles } from '../../../styles/etapa1-base.css';
import { tableActionStyles } from './genova-table.actions.styles';
import { renderBody } from './genova-table.body';
import { tableCellStyles } from './genova-table.cells.styles';
import { renderHeader, type TableHeader } from './genova-table.header';
import { renderMobileBar } from './genova-table.mobile-bar';
import { tableMobileStyles } from './genova-table.mobile.styles';
import { prunedOnRowsChange, renderSelectionBox, toggleAll } from './genova-table.selection';
import { tableStateStyles } from './genova-table.states.styles';
import { tableStyles } from './genova-table.styles';

export class GenovaTableElement extends LitElement {
  static override styles = [etapa1BaseStyles, tableStyles, tableCellStyles, tableActionStyles,
    tableStateStyles, tableMobileStyles];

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

  private sortBy(columnId: string): void {
    this.sort = nextSort(this.sort, columnId);
    this.emit('genova-sort-change', { ...this.sort });
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has('rows')) return;
    const previous = (changed.get('rows') as unknown[] | undefined)?.length ?? 0;
    const selectedIds = prunedOnRowsChange(this.rows, this.columns, previous, this.selectedIds);
    if (!selectedIds) return;
    this.selectedIds = selectedIds;
    this.pruned = true;
  }

  protected override updated(): void {
    if (!this.pruned) return;
    this.pruned = false;
    this.emit('genova-selection-change', { selectedIds: this.selectedIds });
  }

  private onTableKeyDown(event: KeyboardEvent): void {
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const rows = Array.from(this.renderRoot.querySelectorAll<HTMLTableRowElement>('tbody tr[data-row]'));
    if (rows.length === 0) return;
    const current = (event.target as HTMLElement | null)?.closest<HTMLTableRowElement>('tr[data-row]');
    const index = current ? rows.indexOf(current) : -1;
    let nextIndex = 0;
    if (event.key === 'ArrowDown') nextIndex = index < rows.length - 1 ? index + 1 : 0;
    else if (event.key === 'ArrowUp') nextIndex = index > 0 ? index - 1 : rows.length - 1;
    else if (event.key === 'End') nextIndex = rows.length - 1;
    event.preventDefault();
    rows[nextIndex]?.focus();
  }

  override render() {
    const t = createTranslator(this.locale);
    const columns = normalizeColumns(this.columns);
    const rows = normalizeRows(this.rows, columns);
    const visible = this.state === 'ready' ? rows : [];
    const isTree = visible.some((row) => Boolean(row.parentId));
    const ids = visible.map((row) => row.id);
    const withActions = rows.some((row) => (row.actions?.length ?? 0) > 0);
    const selectAll = this.selectable ? renderSelectionBox({
      label: t('table.selectAll'), disabled: ids.length === 0,
      state: headerSelectionState(ids, this.selectedIds),
      onToggle: () => this.select(toggleAll(ids, this.selectedIds)),
    }) : null;
    const header: TableHeader = {
      columns, withActions, sort: this.sort, selection: selectAll,
      onSort: (columnId) => this.sortBy(columnId),
    };
    return html`
      <div class="card">
        ${renderMobileBar(t, header)}
        <div class="scroll">
          <table role=${isTree ? 'treegrid' : 'table'} aria-busy=${this.state === 'loading' ? 'true' : 'false'}
            @keydown=${(e: KeyboardEvent) => this.onTableKeyDown(e)}>
            ${renderHeader(t, header)}
            <tbody role="rowgroup">
              ${renderBody(t, {
                rows: visible, columns, withActions, isTree,
                selectable: this.selectable, selectedIds: this.selectedIds,
                state: this.state, emptyMessage: this.emptyMessage, errorMessage: this.errorMessage,
                onRetry: () => this.emit('genova-retry', {}), onSelect: (ids) => this.select(ids),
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
