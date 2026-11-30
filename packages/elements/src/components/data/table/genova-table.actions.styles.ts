import { css } from 'lit';

export const tableActionStyles = css`
  .cell-buttons { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  button {
    font: inherit; display: inline-flex; align-items: center; justify-content: center;
    gap: 0.5rem; cursor: pointer;
  }
  .cell-btn {
    min-height: 2.25rem; padding: 0.375rem 0.875rem; font-weight: 600;
    border-radius: var(--gnv-radius-lg, 0.5rem); white-space: nowrap;
    border: 1px solid var(--gnv-primary-border, #cfc4f5);
    background: var(--gnv-surface-bright, #ffffff); color: var(--gnv-primary, #715faf);
  }
  .cell-btn[data-variant='primary'] {
    background: var(--gnv-primary, #715faf); border-color: var(--gnv-primary, #715faf);
    color: var(--gnv-on-primary, #ffffff);
  }
  .row-actions { display: inline-flex; gap: 0.5rem; justify-content: flex-end; }
  .icon-btn {
    width: 2.25rem; height: 2.25rem; padding: 0; border: 0; background: transparent;
    border-radius: var(--gnv-radius-lg, 0.5rem); color: var(--gnv-on-surface, #0f172a);
  }
  .icon-btn[data-variant='danger'] { color: var(--gnv-error, #bc3737); }
  .icon-btn:hover:not([aria-disabled='true']) { background: var(--gnv-surface-container, #eeebe4); }
  button:disabled, [aria-disabled='true'] { opacity: 0.35; cursor: not-allowed; }
`;
