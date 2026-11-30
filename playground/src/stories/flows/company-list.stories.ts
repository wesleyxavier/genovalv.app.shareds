import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import { COMPANY_COLUMNS, COMPANY_ROWS } from './company-list.data';
import { sortCompanies } from './company-list.sort';

const filter = (id: string, label: string, all: string) =>
  ({ id, label, value: 'all', options: [{ value: 'all', label: all }] });

const FILTERS = [
  filter('status', 'Situação', 'Situação: todas'),
  filter('segment', 'Segmento', 'Segmento: todos'),
  filter('plan', 'Plano', 'Plano: todos'),
];

const meta: Meta = {
  title: 'Flows/Company List',
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj;

export const EmpresasClientes: Story = {
  render: () => html`
    <div style="background:#faf7f0;padding:1.5rem;">
      <h1 style="margin:0 0 1rem;font-size:1.5rem;">Empresas clientes</h1>
      <genova-list-toolbar search-placeholder="Nome ou CNPJ" .filters=${FILTERS}>
        <genova-button slot="actions" variant="primary">+ Nova empresa</genova-button>
      </genova-list-toolbar>
      <genova-table .columns=${COMPANY_COLUMNS} .rows=${COMPANY_ROWS}>
        <genova-pagination slot="footer" variant="compact" page="1" page-size="10" total-items="6">
        </genova-pagination>
      </genova-table>
    </div>
  `,
};

const sortable = COMPANY_COLUMNS.map((column) =>
  ({ ...column, sortable: ['company', 'segment'].includes(column.id) }));

export const SortingAndSelection: Story = {
  render: () => html`
    <div style="background:#faf7f0;padding:1.5rem;">
      <genova-table selectable .columns=${sortable} .rows=${COMPANY_ROWS}
        @genova-sort-change=${sortCompanies}></genova-table>
    </div>
  `,
};

const stateTable = (state: string) => html`
  <genova-table selectable state=${state} .columns=${COMPANY_COLUMNS} .rows=${[]}
    @genova-retry=${(e: Event) => (e.currentTarget as HTMLElement).setAttribute('state', 'loading')}>
  </genova-table>`;

export const States: Story = {
  render: () => html`
    <div style="background:#faf7f0;padding:1.5rem;display:grid;gap:1.5rem;">
      ${['loading', 'ready', 'error'].map(stateTable)}
    </div>
  `,
};
