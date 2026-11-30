import { css } from 'lit';

export const cropStageStyles = css`
  .move-hint { font-size: 0.75rem; color: var(--gnv-text-muted, #64748b); }
  .stage {
    position: relative; width: 16rem; max-width: 100%; aspect-ratio: 1; margin: 0 auto;
    overflow: hidden; touch-action: none; cursor: grab; border-radius: 0.5rem;
  }
  .stage:focus-visible { outline: 2px solid var(--gnv-primary-focus, #8e7cd8); }
  canvas { display: block; width: 100%; height: 100%; }
  .mask {
    position: absolute; inset: 0; border-radius: 50%; pointer-events: none;
    box-shadow: 0 0 0 100vmax rgba(15, 23, 42, 0.5);
  }
  .zoom { display: flex; align-items: center; gap: 0.75rem; }
  .zoom input { flex: 1; accent-color: var(--gnv-primary, #715faf); }
`;
