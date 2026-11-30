import { html, type TemplateResult } from 'lit';
import type { TableViewState, createTranslator } from '@genovalv/core';

export interface TableStateRow {
  state: TableViewState;
  columnCount: number;
  emptyMessage: string;
  errorMessage: string;
  onRetry: () => void;
}

type Translate = ReturnType<typeof createTranslator>;

function renderContent(t: Translate, row: TableStateRow): TemplateResult {
  if (row.state === 'loading') {
    return html`<span role="status">${t('table.loading')}</span>`;
  }
  if (row.state === 'error') {
    return html`<span class="error" role="alert">${row.errorMessage || t('table.error')}</span>
      <button type="button" class="cell-btn retry" @click=${row.onRetry}>${t('table.retry')}</button>`;
  }
  return html`<span role="status">${row.emptyMessage || t('table.empty')}</span>`;
}

/** One row spanning the table: loading, error, or ready without rows. */
export function renderStateRow(t: Translate, row: TableStateRow): TemplateResult {
  return html`<tr class="state-row" role="row" data-state=${row.state}>
    <td role="cell" colspan=${row.columnCount}><div class="state">${renderContent(t, row)}</div></td>
  </tr>`;
}
