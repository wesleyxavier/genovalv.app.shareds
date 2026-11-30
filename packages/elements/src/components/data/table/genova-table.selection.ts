import { html, type TemplateResult } from 'lit';
import { live } from 'lit/directives/live.js';
import {
  headerSelectionState, normalizeColumns, normalizeRows, pruneSelection,
  type HeaderSelectionState, type TableColumn, type TableRow,
} from '@genovalv/core';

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

/** The pruned selection after a rows change, or `null` when it stays the same. */
export function prunedOnRowsChange(
  rows: Array<string[] | TableRow>,
  columns: Array<string | TableColumn>,
  previousCount: number,
  selectedIds: readonly string[],
): string[] | null {
  // The first empty `rows` must not wipe a selection preset before the data arrives.
  if (rows.length === 0 && previousCount === 0) return null;
  const ids = normalizeRows(rows, normalizeColumns(columns)).map((row) => row.id);
  const pruned = pruneSelection(ids, selectedIds);
  return pruned.length === selectedIds.length ? null : pruned;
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
