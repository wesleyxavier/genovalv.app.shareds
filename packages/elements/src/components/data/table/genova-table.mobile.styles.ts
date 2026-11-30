import { css } from 'lit';

export const tableMobileStyles = css`
  .mobile-bar { display: none; }
  @media (max-width: 767.98px) {
    .mobile-bar {
      display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem 1rem;
      padding: 0.75rem 1rem; border-bottom: 1px solid var(--gnv-outline-variant, #e7e2d8);
    }
    .mobile-bar label { display: flex; align-items: center; gap: 0.5rem; }
    table, tbody, tr, td { display: block; }
    thead { display: none; }
    tbody tr { padding: 0.75rem 0; border-bottom: 1px solid var(--gnv-outline-variant, #e7e2d8); }
    tbody tr:last-child { border-bottom: 0; }
    td {
      display: grid; grid-template-columns: minmax(0, 35%) minmax(0, 1fr); gap: 0 0.75rem;
      justify-items: start; padding: 0.375rem 1rem; border-bottom: 0; overflow-wrap: anywhere;
    }
    td::before {
      content: attr(data-label); grid-column: 1; grid-row: 1 / span 2;
      font-size: 0.75rem; font-weight: 600; text-transform: uppercase;
      color: var(--gnv-text-muted, #64748b);
    }
    td > * { grid-column: 2; min-width: 0; }
    td[data-align='end'] { text-align: left; }
    td.actions { width: auto; white-space: normal; text-align: left; }
    td.select, .state-row td { display: block; width: auto; padding: 0.375rem 1rem; }
    td.select::before, .state-row td::before { content: none; }
    .state-row td { text-align: center; }
    .cell-btn { white-space: normal; text-align: left; }
  }
`;
