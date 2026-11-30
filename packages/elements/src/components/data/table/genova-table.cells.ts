import { html, nothing, type TemplateResult } from 'lit';
import { normalizeCell, type TableCell, type TableCellButton } from '@genovalv/core';
import { renderTableIcon } from './genova-table.icons';

export type RowActionHandler = (actionId: string) => void;

function renderButton(button: TableCellButton, onAction: RowActionHandler): TemplateResult {
  return html`
    <button type="button" class="cell-btn" data-action=${button.id}
      data-variant=${button.variant ?? 'secondary'} ?disabled=${button.disabled ?? false}
      @click=${() => { if (!button.disabled) onAction(button.id); }}>
      ${button.icon ? renderTableIcon(button.icon) : nothing}<span>${button.label}</span>
    </button>
  `;
}

export function renderCell(cell: TableCell | undefined, onAction: RowActionHandler): TemplateResult {
  const data = normalizeCell(cell);
  switch (data.type) {
    case 'stacked':
      return html`<span class="primary">${data.primary}</span>${data.secondary
        ? html`<span class="secondary">${data.secondary}</span>`
        : nothing}`;
    case 'mono':
      return html`<span class="mono">${data.value}</span>`;
    case 'badge':
      return html`<span class="badge" data-variant=${data.variant}>${data.label}</span>`;
    case 'buttons':
      return html`<span class="cell-buttons">
        ${data.buttons.map((button) => renderButton(button, onAction))}
      </span>`;
    default:
      return html`<span class=${data.muted ? 'muted' : 'text'}>${data.value}</span>`;
  }
}
