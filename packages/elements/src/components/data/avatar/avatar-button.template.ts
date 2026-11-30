import { html, nothing, type TemplateResult } from 'lit';
import type { PhotoUploadState } from '@genovalv/core';
import type { avatarDragHandlers } from './avatar-drag';
import { avatarIcon } from './avatar.icons';
import { renderFace, type AvatarFace } from './avatar.template';
import type { Translate } from './crop-dialog.template';

export const CAMERA_BADGE_MIN_SIZE = 48;

export interface AvatarButton {
  face: AvatarFace;
  uploadState: PhotoUploadState;
  drag: ReturnType<typeof avatarDragHandlers>;
  onActivate: () => void;
}

/** Native button: Enter, Space and click all activate it. */
export function renderEditButton(t: Translate, button: AvatarButton): TemplateResult {
  const { face, uploadState, drag } = button;
  const camera = face.size >= CAMERA_BADGE_MIN_SIZE && uploadState === 'idle';
  return html`
    <button type="button" class="avatar-button"
      aria-label=${t('avatar.buttonLabel', { name: face.name })}
      aria-disabled=${uploadState === 'uploading' ? 'true' : 'false'}
      @click=${button.onActivate} @dragenter=${drag.onDragOver} @dragover=${drag.onDragOver}
      @dragleave=${drag.onDragLeave} @drop=${drag.onDrop}>
      ${renderFace(face, false)}
      <span class="overlay hover" aria-hidden="true">${avatarIcon('camera')}</span>
      <span class="overlay drop" aria-hidden="true">${avatarIcon('upload')}</span>
      ${camera ? html`<span class="camera-badge" aria-hidden="true">${avatarIcon('camera')}</span>` : nothing}
    </button>
    <span class="hint" aria-hidden="true">${t('avatar.changeHint')}</span>
  `;
}
