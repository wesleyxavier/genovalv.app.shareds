import { css } from 'lit';

export const imageCropperStyles = css`
  :host {
    display: block; max-width: 22.5rem; text-align: center; font-size: 0.875rem;
    color: var(--gnv-on-surface, #0f172a);
  }
  :host([hidden]) { display: none; }
  /* The selected area is the whole square stage: no round avatar mask. */
  .mask { display: none; }
  .error { margin: 0 0 0.75rem; color: var(--gnv-error, #bc3737); font-weight: 600; }
  .footer { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1.25rem; }
  button {
    min-height: 2.25rem; padding: 0 1rem; border-radius: var(--gnv-radius-lg, 0.5rem);
    font: inherit; font-weight: 600; cursor: pointer;
    border: 1px solid var(--gnv-primary-border, #cfc4f5);
    background: var(--gnv-surface-bright, #ffffff); color: var(--gnv-primary, #715faf);
  }
  .confirm {
    background: var(--gnv-primary, #715faf); color: var(--gnv-on-primary, #ffffff);
  }
  button:focus-visible, input:focus-visible {
    outline: 2px solid var(--gnv-primary-focus, #8e7cd8); outline-offset: 2px;
  }
  button:disabled { opacity: 0.45; cursor: not-allowed; }
`;
