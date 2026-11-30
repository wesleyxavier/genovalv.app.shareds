import { css } from 'lit';

export const tableStateStyles = css`
  th.select, td.select { width: 1%; padding-right: 0; }
  input[type='checkbox'] {
    width: 1rem; height: 1rem; margin: 0; cursor: pointer;
    accent-color: var(--gnv-primary, #715faf);
  }
  input[type='checkbox']:disabled { cursor: not-allowed; }
  tr[data-selected='true'] { background: var(--gnv-primary-container, #f1eefc); }
  .sort-btn {
    gap: 0.375rem; padding: 0; border: 0; background: transparent; color: inherit;
    font-size: inherit; font-weight: inherit; letter-spacing: inherit; text-transform: inherit;
  }
  th[aria-sort='ascending'], th[aria-sort='descending'] {
    color: var(--gnv-primary, #715faf);
  }
  .state-row td { text-align: center; }
  .state {
    display: flex; flex-direction: column; align-items: center; gap: 0.75rem;
    padding: 1.5rem 0; color: var(--gnv-text-muted, #64748b);
  }
  .state .error { color: var(--gnv-error, #bc3737); font-weight: 600; }
`;
