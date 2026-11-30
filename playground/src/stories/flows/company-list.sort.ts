import { normalizeCell, type TableRow, type TableSort } from '@genovalv/core';
import { COMPANY_ROWS } from './company-list.data';

function sortValue(row: TableRow, columnId: string): string {
  const cell = normalizeCell(row.cells[columnId]);
  if (cell.type === 'stacked') return cell.primary;
  return cell.type === 'text' ? cell.value : '';
}

/** Plays the app role: the table only reports the sort, the app reorders the rows. */
export function sortCompanies(event: CustomEvent<TableSort>): void {
  const { columnId, direction } = event.detail;
  const factor = direction === 'asc' ? 1 : -1;
  const table = event.currentTarget as HTMLElement & { rows: TableRow[] };
  table.rows = [...COMPANY_ROWS].sort(
    (a, b) => factor * sortValue(a, columnId).localeCompare(sortValue(b, columnId), 'pt-BR'),
  );
}
