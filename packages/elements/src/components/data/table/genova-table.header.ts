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

function renderColumn(t: Translate, column: TableColumn, header: TableHeader): TemplateResult {
  const align = column.align ?? 'start';
  if (!column.sortable) {
    return html`<th data-align=${align} scope="col">${column.label}</th>`;
  }
  const direction = header.sort?.columnId === column.id ? header.sort.direction : null;
  const base = t('table.sortBy', { column: column.label });
  const title = direction ? `${base} (${t(`table.${ARIA_SORT[direction]}`)})` : base;
  return html`<th data-align=${align} aria-sort=${direction ? ARIA_SORT[direction] : 'none'}
    scope="col">
    <button type="button" class="sort-btn" title=${title} @click=${() => header.onSort(column.id)}>
      <span>${column.label}</span>
      <span class="sort-mark" aria-hidden="true">${ARROWS[direction ?? 'none']}</span>
    </button>
  </th>`;
}

export function renderHeader(t: Translate, header: TableHeader): TemplateResult {
  return html`<thead><tr>
    ${header.selection ? html`<th class="select" scope="col">${header.selection}</th>` : nothing}
    ${header.columns.map((column) => renderColumn(t, column, header))}
    ${header.withActions
      ? html`<th scope="col" class="actions">${t('table.actionsColumn')}</th>`
      : nothing}
  </tr></thead>`;
}
