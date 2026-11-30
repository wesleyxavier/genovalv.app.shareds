import { html, type TemplateResult } from 'lit';
import type { createTranslator } from '@genovalv/core';

import type { Translate } from '../../media/crop/crop-stage.template';

export type { Translate };

export interface PickerHandlers {
  onFiles: (files: File[]) => void;
}

export function renderPicker(t: Translate, size: string, handlers: PickerHandlers): TemplateResult {
  return html`
    <label class="picker"
      @dragover=${(e: DragEvent) => e.preventDefault()}
      @drop=${(e: DragEvent) => {
        e.preventDefault();
        handlers.onFiles(Array.from(e.dataTransfer?.files ?? []));
      }}>
      <input type="file" accept=".jpg,.jpeg,.png,.webp"
        @change=${(e: Event) => {
          const input = e.target as HTMLInputElement;
          handlers.onFiles(Array.from(input.files ?? []));
          input.value = '';
        }} />
      <span class="choose">${t('avatar.chooseFile')}</span>
      <span>${t('avatar.dropHint')}</span>
      <span class="formats">${t('avatar.formats', { size })}</span>
    </label>
  `;
}
