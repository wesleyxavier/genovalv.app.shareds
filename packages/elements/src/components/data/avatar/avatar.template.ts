import { html, nothing, svg, type TemplateResult } from 'lit';
import { clampUploadProgress, type PhotoUploadState } from '@genovalv/core';
import type { Translate } from './crop-dialog.template';
import { avatarIcon } from './avatar.icons';
import { defaultAvatarSvg } from './avatar.default';

export interface AvatarFace {
  name: string;
  src: string;
  initials: string;
  size: number;
  onImageError: () => void;
}

export const dimensions = (size: number): string =>
  `--gnv-avatar-size:${size}px;width:${size}px;height:${size}px`;

export function renderFace(face: AvatarFace, named: boolean): TemplateResult {
  if (face.src) {
    return html`<span class="avatar" style=${dimensions(face.size)}>
      <img src=${face.src} alt=${named ? face.name : ''} @error=${face.onImageError} /></span>`;
  }
  return html`<span class="avatar" style=${dimensions(face.size)} role=${named ? 'img' : nothing}
    aria-label=${named ? face.name : nothing}>${defaultAvatarSvg(named)}</span>`;
}

export function renderUploadMarks(
  t: Translate, state: PhotoUploadState, progress: number,
): TemplateResult | typeof nothing {
  if (state === 'uploading') {
    const value = clampUploadProgress(progress);
    return html`<span class="progress" role="progressbar" aria-label=${t('avatar.uploading')}
      aria-valuemin="0" aria-valuemax="100" aria-valuenow=${value}>
      <svg class="ring" viewBox="0 0 100 100" aria-hidden="true">${svg`
        <circle class="track" cx="50" cy="50" r="48"></circle>
        <circle class="bar" cx="50" cy="50" r="48" pathLength="100"
          stroke-dasharray="${value} 100"></circle>`}</svg>
      <span class="percent">${value}%</span></span>`;
  }
  if (state === 'idle') return nothing;
  return html`<span class="status-badge" data-status=${state} aria-hidden="true">
    ${avatarIcon(state === 'success' ? 'check' : 'warning')}</span>`;
}

export function liveMessage(t: Translate, state: PhotoUploadState): string {
  const keys = {
    uploading: 'avatar.uploading', success: 'avatar.uploadSuccess', error: 'avatar.uploadError',
  } as const;
  return state === 'idle' ? '' : t(keys[state]);
}
