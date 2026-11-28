import type { TableBadgeVariant, TableColumn, TableRow, TableRowAction } from '@genovalv/core';

export const COMPANY_COLUMNS: TableColumn[] = [
  { id: 'company', label: 'Empresa' },
  { id: 'cnpj', label: 'CNPJ' },
  { id: 'segment', label: 'Segmento' },
  { id: 'status', label: 'Situação' },
  { id: 'support', label: 'Acesso de suporte' },
];

type Toggle = 'block' | 'block-disabled' | 'enable';

function actions(toggle: Toggle, canDelete: boolean): TableRowAction[] {
  const enable = toggle === 'enable';
  return [
    { id: 'edit', label: 'Editar', icon: 'edit' },
    {
      id: enable ? 'enable' : 'block', label: enable ? 'Habilitar' : 'Bloquear',
      icon: enable ? 'enable' : 'block', disabled: toggle === 'block-disabled',
    },
    { id: 'delete', label: 'Excluir', icon: 'delete', disabled: !canDelete },
  ];
}

const info = (value: string) => ({ type: 'text', value, muted: true }) as const;

function company(
  id: string, name: string, slug: string, cnpj: string, segment: string,
  status: [string, TableBadgeVariant], support: TableRow['cells'][string], rowActions: TableRowAction[],
): TableRow {
  return {
    id, label: name, actions: rowActions,
    cells: {
      company: { type: 'stacked', primary: name, secondary: slug },
      cnpj: { type: 'mono', value: cnpj },
      segment,
      status: { type: 'badge', label: status[0], variant: status[1] },
      support,
    },
  };
}

const WAITING = info('Disponível quando ativa');

export const COMPANY_ROWS: TableRow[] = [
  company('genova', 'Genova (exemplo)', 'empresa principal', '55.555.555/0001-55', 'A definir',
    ['Ativa', 'success'], info('Não se aplica'), actions('block-disabled', false)),
  company('a', 'Lavanderia Exemplo A', 'exemplo-a', '00.000.000/0001-00', 'Jeans',
    ['Ativa', 'success'], {
      type: 'buttons',
      buttons: [
        { id: 'access', label: 'Acessar como suporte', variant: 'primary', icon: 'chevron-right' },
        { id: 'support-off', label: 'Desabilitar suporte' },
      ],
    }, actions('block', false)),
  company('b', 'Lavanderia Exemplo B', 'exemplo-b', '11.111.111/0001-11', 'Hotelaria',
    ['Ativa', 'success'], {
      type: 'buttons',
      buttons: [{ id: 'support-allow', label: 'Permitir acesso de suporte', icon: 'lock' }],
    }, actions('block', false)),
  company('c', 'Lavanderia Exemplo C', 'exemplo-c', '22.222.222/0001-22', 'Hotelaria',
    ['Falhou', 'error'], WAITING, actions('block-disabled', true)),
  company('d', 'Lavanderia Exemplo D', 'exemplo-d', '33.333.333/0001-33', 'A definir',
    ['Pré-cadastro', 'warning'], WAITING, actions('block-disabled', true)),
  company('e', 'Lavanderia Exemplo E', 'exemplo-e', '44.444.444/0001-44', 'Jeans',
    ['Desabilitada', 'neutral'], WAITING, actions('enable', false)),
];
