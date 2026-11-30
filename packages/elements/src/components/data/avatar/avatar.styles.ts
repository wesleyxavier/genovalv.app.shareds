import { css } from 'lit';

export const avatarStyles = css`
  :host { display: inline-flex; }
  :host([hidden]) { display: none; }
  .root { position: relative; display: inline-flex; border-radius: 9999px; }
  .avatar {
    display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
    border-radius: 9999px; overflow: hidden; font-weight: 700;
    font-size: max(0.5625rem, calc(var(--gnv-avatar-size, 40px) * 0.35));
    background: var(--gnv-primary, #715faf); color: var(--gnv-on-primary, #ffffff);
  }
  .skeleton { background: var(--gnv-surface-container, #eeebe4); }
  img { width: 100%; height: 100%; object-fit: cover; }
  svg { width: 100%; height: 100%; }
  .progress {
    position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
    border-radius: 9999px; background: rgba(15, 23, 42, 0.5); color: #ffffff; pointer-events: none;
    font-weight: 700; font-size: max(0.5625rem, calc(var(--gnv-avatar-size, 40px) * 0.22));
  }
  .ring { position: absolute; inset: -5px; width: calc(100% + 10px); height: calc(100% + 10px); }
  .ring circle { fill: none; stroke-width: 5; transform: rotate(-90deg); transform-origin: center; }
  .track { stroke: var(--gnv-surface-container, #eeebe4); }
  .bar { stroke: var(--gnv-primary, #715faf); }
  .root[data-upload='success'] .avatar, .root[data-upload='error'] .avatar {
    outline: 3px solid var(--gnv-status-success, #3fa37c); outline-offset: 3px;
  }
  .root[data-upload='error'] .avatar { outline-color: var(--gnv-error, #bc3737); }
  .status-badge, .camera-badge {
    position: absolute; right: -2px; bottom: -2px; display: flex; padding: 5px;
    width: max(14px, calc(var(--gnv-avatar-size, 40px) * 0.36));
    height: max(14px, calc(var(--gnv-avatar-size, 40px) * 0.36));
    border: 2px solid var(--gnv-surface-bright, #ffffff); border-radius: 9999px;
    background: var(--gnv-primary, #715faf); color: #ffffff; pointer-events: none;
  }
  .status-badge[data-status='success'] { background: var(--gnv-status-success-text, #1f5c4a); }
  .status-badge[data-status='error'] { background: var(--gnv-error, #bc3737); }
  .live {
    position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%);
    white-space: nowrap;
  }
`;
