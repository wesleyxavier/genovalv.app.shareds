import { html, nothing, type TemplateResult } from 'lit';
import type { createTranslator } from '@genovalv/core';
import { renderSortButton, type TableHeader } from './genova-table.header';

type Translate = ReturnType<typeof createTranslator>;

/** The card layout hides the header, so sorting and "select all" move here. */
export function renderMobileBar(
  t: Translate, header: TableHeader,
): TemplateResult | typeof nothing {
  const sortable = header.columns.filter((column) => column.sortable);
  if (!header.selection && sortable.length === 0) return nothing;
  return html`<div class="mobile-bar">
    ${header.selection
      ? html`<label>${header.selection}<span>${t('table.selectAll')}</span></label>`
      : nothing}
    ${sortable.map((column) => renderSortButton(t, column, header))}
  </div>`;
}
