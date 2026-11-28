import { css } from 'lit';

export const tableCellStyles = css`
  .primary { display: block; font-weight: 700; }
  .secondary, .muted { color: var(--gnv-text-muted, #64748b); }
  .secondary { display: block; font-size: 0.8125rem; }
  .mono {
    font-family: var(--gnv-font-mono, ui-monospace, monospace); white-space: nowrap;
    color: var(--gnv-on-surface-variant, #475569);
  }
  .badge {
    display: inline-block; padding: 0.25rem 0.75rem; border: 1px solid transparent;
    border-radius: var(--gnv-radius-pill, 9999px); font-size: 0.8125rem; font-weight: 600;
    white-space: nowrap;
  }
  .badge[data-variant='success'] {
    background: var(--gnv-status-success-bg, #e6f5ee); color: var(--gnv-status-success-text, #1f5c4a);
    border-color: var(--gnv-status-success-border, #a8dfc6);
  }
  .badge[data-variant='error'] {
    background: var(--gnv-error-container, #fef2f2); color: var(--gnv-on-error-container, #bc3737);
    border-color: color-mix(in srgb, var(--gnv-error, #bc3737) 25%, transparent);
  }
  .badge[data-variant='warning'] {
    background: var(--gnv-status-warning-bg, #fef3c7); color: var(--gnv-status-warning, #92400e);
    border-color: color-mix(in srgb, var(--gnv-status-warning, #92400e) 20%, transparent);
  }
  .badge[data-variant='neutral'] {
    background: var(--gnv-surface-container, #eeebe4); color: var(--gnv-on-surface-variant, #475569);
    border-color: var(--gnv-surface-dim, #e7e2d8);
  }
`;
