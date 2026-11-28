import type { TableCell, TableCellObject, TableColumn, TableRow } from '../dtos/data-table.dto';

/** Accepts the legacy `string` column, using its index as id. */
export function normalizeColumns(columns: readonly (string | TableColumn)[]): TableColumn[] {
  return columns.map((column, index) =>
    typeof column === 'string' ? { id: String(index), label: column } : column,
  );
}

function fromLegacyRow(
  values: readonly string[],
  index: number,
  columns: readonly TableColumn[],
): TableRow {
  const cells: Record<string, TableCell> = {};
  columns.forEach((column, position) => {
    const value = values[position];
    if (value !== undefined) {
      cells[column.id] = value;
    }
  });
  return { id: String(index), cells };
}

/** Accepts the legacy `string[]` row, using its index as id. */
export function normalizeRows(
  rows: readonly (readonly string[] | TableRow)[],
  columns: readonly TableColumn[],
): TableRow[] {
  return rows.map((row, index) => ('cells' in row ? row : fromLegacyRow(row, index, columns)));
}

/** A `string` cell is text; an absent cell is empty text. */
export function normalizeCell(cell: TableCell | undefined): TableCellObject {
  if (typeof cell === 'object') {
    return cell;
  }
  return { type: 'text', value: cell ?? '' };
}
