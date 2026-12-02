import { html, nothing, type TemplateResult } from 'lit';
import type { TableRowAction } from '@genovalv/core';
import type { RowActionHandler } from './genova-table.cells';
import { renderTableIcon } from './genova-table.icons';

export function renderRowActions(
  actions: readonly TableRowAction[],
  unavailableLabel: string,
  onAction: RowActionHandler,
): TemplateResult {
  return html`<span class="row-actions">
    ${actions.filter((action) => !action.hidden).map((action) => html`
      <button type="button" class="icon-btn" data-action=${action.id} title=${action.title ?? action.label}
        aria-label=${action.disabled ? `${action.label} (${unavailableLabel})` : action.label}
        aria-disabled=${action.disabled ? 'true' : nothing}
        data-variant=${action.variant ?? nothing}
        @click=${() => { if (!action.disabled) onAction(action.id); }}>
        ${renderTableIcon(action.icon)}
      </button>
    `)}
  </span>`;
}
