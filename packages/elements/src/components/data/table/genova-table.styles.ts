import { css } from 'lit';

export const tableStyles = css`
  :host { display: block; }
  :host([hidden]) { display: none; }
  .card {
    background: var(--gnv-surface-bright, #ffffff); font-size: 0.875rem; overflow: hidden;
    border: 1px solid var(--gnv-outline-variant, #e7e2d8); border-radius: 1rem;
  }
  .scroll { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th, td {
    text-align: left; vertical-align: middle; padding: 0.75rem 1.25rem;
    border-bottom: 1px solid var(--gnv-outline-variant, #e7e2d8);
  }
  th {
    font-size: 0.75rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em;
    color: var(--gnv-text-muted, #64748b); white-space: nowrap;
  }
  td { overflow-wrap: break-word; }
  [data-align='end'] { text-align: right; }
  th.actions, td.actions { text-align: right; width: 1%; white-space: nowrap; }
  tbody tr:last-child td { border-bottom: 0; }
  slot[name='footer']::slotted(*) {
    display: block; border-top: 1px solid var(--gnv-outline-variant, #e7e2d8);
  }
`;
