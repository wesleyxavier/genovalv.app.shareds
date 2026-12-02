export interface TableColumn {
  id: string;
  label: string;
  align?: 'start' | 'end';
  sortable?: boolean;
}

export type TableActionIcon = 'edit' | 'block' | 'enable' | 'delete' | 'lock' | 'chevron-right' | 'building-plus';

export interface TableRowAction {
  id: string;
  label: string;
  title?: string;
  icon: TableActionIcon;
  disabled?: boolean;
  hidden?: boolean;
  /** `danger` highlights a destructive action. */
  variant?: 'default' | 'danger';
}

export interface TableCellButton {
  id: string;
  label: string;
  variant?: 'primary' | 'secondary';
  icon?: TableActionIcon;
  disabled?: boolean;
}

export type TableBadgeVariant = 'success' | 'error' | 'warning' | 'neutral';

export type TableCellObject =
  | { type: 'text'; value: string; muted?: boolean }
  | { type: 'stacked'; primary: string; secondary?: string }
  | { type: 'mono'; value: string }
  | { type: 'badge'; label: string; variant: TableBadgeVariant }
  | { type: 'buttons'; buttons: TableCellButton[] };

export type TableCell = string | TableCellObject;

export interface TableRow {
  id: string;
  parentId?: string | null;
  label?: string;
  cells: Record<string, TableCell>;
  actions?: TableRowAction[];
}

export interface TableSort {
  columnId: string;
  direction: 'asc' | 'desc';
}

export type TableViewState = 'ready' | 'loading' | 'error';
