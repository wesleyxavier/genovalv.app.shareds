import { css } from 'lit';

export const avatarEditStyles = css`
  .avatar-button {
    position: relative; display: inline-flex; padding: 0; border: 0; background: transparent;
    border-radius: 9999px; cursor: pointer; font: inherit;
  }
  .avatar-button[aria-disabled='true'] { cursor: default; }
  .avatar-button:focus-visible {
    outline: 3px solid var(--gnv-primary-focus, #8e7cd8); outline-offset: 4px;
  }
  .overlay {
    position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
    border-radius: 9999px; background: rgba(15, 23, 42, 0.55); color: #ffffff; opacity: 0;
    pointer-events: none;
  }
  .overlay svg { width: 36%; height: 36%; }
  .overlay.drop { display: none; }
  .root[data-upload='idle'] .avatar-button:hover .overlay.hover { opacity: 1; }
  .root[data-upload='idle'] .avatar-button:hover .camera-badge { visibility: hidden; }
  .root[data-drag='true'] .overlay.hover { display: none; }
  .root[data-drag='true'] .overlay.drop { display: flex; opacity: 1; }
  .root[data-drag='true'] .camera-badge { visibility: hidden; }
  .root[data-drag='true'] .avatar-button {
    outline: 2px dashed var(--gnv-primary, #715faf); outline-offset: 4px;
  }
  /* Overlay icons and the percentage replace the initials instead of covering them. */
  .root[data-drag='true'] .initials, .root[data-upload='uploading'] .initials,
  .root[data-upload='idle'] .avatar-button:hover .initials { visibility: hidden; }
  .hint {
    position: absolute; bottom: calc(100% + 8px); left: 50%; transform: translateX(-50%);
    padding: 0.25rem 0.625rem; border-radius: 0.375rem; white-space: nowrap;
    font-size: 0.75rem; font-weight: 600; background: var(--gnv-on-surface, #0f172a);
    color: #ffffff; visibility: hidden; pointer-events: none;
  }
  .root[data-upload='idle'] .avatar-button:hover + .hint { visibility: visible; }
`;
