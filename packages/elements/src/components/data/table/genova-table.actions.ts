import { html, type TemplateResult } from 'lit';
import type { TableRowAction } from '@genovalv/core';
import type { RowActionHandler } from './genova-table.cells';
import { renderTableIcon } from './genova-table.icons';

export function renderRowActions(
  actions: readonly TableRowAction[],
  onAction: RowActionHandler,
): TemplateResult {
  return html`<span class="row-actions">
    ${actions.map((action) => html`
      <button type="button" class="icon-btn" data-action=${action.id} aria-label=${action.label}
        title=${action.label} ?disabled=${action.disabled ?? false}
        @click=${() => { if (!action.disabled) onAction(action.id); }}>
        ${renderTableIcon(action.icon)}
      </button>
    `)}
  </span>`;
}
