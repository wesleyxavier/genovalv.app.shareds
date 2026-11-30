import { html, nothing, type TemplateResult } from 'lit';
import type { TableColumn, TableSort, createTranslator } from '@genovalv/core';

export interface TableHeader {
  columns: readonly TableColumn[];
  sort: TableSort | null;
  withActions: boolean;
  selection: TemplateResult | null;
  onSort: (columnId: string) => void;
}

type Translate = ReturnType<typeof createTranslator>;

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;
const ARROWS = { asc: '↑', desc: '↓', none: '↕' } as const;

const sortDirection = (header: TableHeader, columnId: string) =>
  header.sort?.columnId === columnId ? header.sort.direction : null;

/** Shared by the column headers and the card bar of the narrow layout. */
export function renderSortButton(
  t: Translate, column: TableColumn, header: TableHeader,
): TemplateResult {
  const direction = sortDirection(header, column.id);
  const base = t('table.sortBy', { column: column.label });
  const title = direction ? `${base} (${t(`table.${ARIA_SORT[direction]}`)})` : base;
  return html`<button type="button" class="sort-btn" title=${title} @click=${() => header.onSort(column.id)}>
      <span>${column.label}</span>
      <span class="sort-mark" aria-hidden="true">${ARROWS[direction ?? 'none']}</span>
    </button>`;
}

function renderColumn(t: Translate, column: TableColumn, header: TableHeader): TemplateResult {
  const align = column.align ?? 'start';
  if (!column.sortable) {
    return html`<th data-align=${align} scope="col" role="columnheader">${column.label}</th>`;
  }
  const direction = sortDirection(header, column.id);
  return html`<th data-align=${align} aria-sort=${direction ? ARIA_SORT[direction] : 'none'}
    scope="col" role="columnheader">${renderSortButton(t, column, header)}</th>`;
}

export function renderHeader(t: Translate, header: TableHeader): TemplateResult {
  return html`<thead role="rowgroup"><tr role="row">
    ${header.selection
      ? html`<th class="select" scope="col" role="columnheader">${header.selection}</th>`
      : nothing}
    ${header.columns.map((column) => renderColumn(t, column, header))}
    ${header.withActions
      ? html`<th scope="col" class="actions" role="columnheader">${t('table.actionsColumn')}</th>`
      : nothing}
  </tr></thead>`;
}
