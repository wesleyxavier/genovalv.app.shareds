import { css } from 'lit';
import { cropStageStyles } from '../../media/crop/crop-stage.styles';

export const cropDialogStyles = [cropStageStyles, css`
  :host { display: contents; }
  dialog {
    width: min(22.5rem, calc(100vw - 2rem)); padding: 1.25rem; border: 0; border-radius: 1rem;
    background: var(--gnv-surface-bright, #ffffff); color: var(--gnv-on-surface, #0f172a);
    font-size: 0.875rem; text-align: center; cursor: default;
  }
  dialog::backdrop { background: rgba(15, 23, 42, 0.5); }
  h2 { margin: 0 0 1rem; font-size: 1.0625rem; }
  .dialog-error { margin: 0 0 0.75rem; color: var(--gnv-error, #bc3737); font-weight: 600; }
  .picker {
    display: flex; flex-direction: column; gap: 0.5rem; padding: 1.5rem 1rem; cursor: pointer;
    border: 2px dashed var(--gnv-primary-border, #cfc4f5); border-radius: 0.75rem;
  }
  .picker input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .picker:focus-within { outline: 2px solid var(--gnv-primary-focus, #8e7cd8); }
  .choose { font-weight: 700; color: var(--gnv-primary, #715faf); }
  .formats { font-size: 0.75rem; color: var(--gnv-text-muted, #64748b); }
  .footer { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1.25rem; }
  .footer button {
    min-height: 2.25rem; padding: 0 1rem; border-radius: 0.5rem; font: inherit; font-weight: 600;
    cursor: pointer; border: 1px solid var(--gnv-primary-border, #cfc4f5);
    background: var(--gnv-surface-bright, #ffffff); color: var(--gnv-primary, #715faf);
  }
  .footer .confirm {
    background: var(--gnv-primary, #715faf); color: var(--gnv-on-primary, #ffffff);
  }
  .footer button:disabled { opacity: 0.45; cursor: not-allowed; }
`];
