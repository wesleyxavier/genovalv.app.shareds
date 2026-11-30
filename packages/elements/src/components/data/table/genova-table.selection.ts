import { html, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import { headerSelectionState, type HeaderSelectionState } from '@genovalv/core';

export const toggleRow = (selectedIds: readonly string[], rowId: string): string[] =>
  selectedIds.includes(rowId)
    ? selectedIds.filter((id) => id !== rowId)
    : [...selectedIds, rowId];

export function toggleAll(
  visibleIds: readonly string[],
  selectedIds: readonly string[],
): string[] {
  return headerSelectionState(visibleIds, selectedIds) === 'all' ? [] : [...visibleIds];
}

export interface SelectionBox {
  label: string;
  state: HeaderSelectionState;
  disabled?: boolean;
  onToggle: () => void;
}

/** `input` is composed: it must not leak from the table to the app. */
export function renderSelectionBox(box: SelectionBox): TemplateResult {
  return html`<input type="checkbox" aria-label=${box.label} ?disabled=${box.disabled ?? false}
    .checked=${live(box.state === 'all')} .indeterminate=${live(box.state === 'some')}
    @input=${(e: Event) => e.stopPropagation()} @change=${box.onToggle} />`;
}
