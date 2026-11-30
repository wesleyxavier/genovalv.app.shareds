import { html, type TemplateResult } from 'lit';
import { AVATAR_MAX_ZOOM, AVATAR_MIN_ZOOM, type createTranslator } from '@genovalv/core';

export type Translate = ReturnType<typeof createTranslator>;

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

export interface StageHandlers {
  onKey: (e: KeyboardEvent) => void;
  onPointerDown: (e: PointerEvent) => void;
  onPointerMove: (e: PointerEvent) => void;
  onPointerEnd: () => void;
  onZoom: (zoom: number) => void;
}

export function renderStage(t: Translate, zoom: number, handlers: StageHandlers): TemplateResult {
  return html`
    <div class="stage" tabindex="0" role="group" aria-label=${t('avatar.moveHint')}
      @keydown=${handlers.onKey} @pointerdown=${handlers.onPointerDown}
      @pointermove=${handlers.onPointerMove} @pointerup=${handlers.onPointerEnd}
      @pointercancel=${handlers.onPointerEnd}>
      <canvas class="preview" width="512" height="512" aria-hidden="true"></canvas>
      <span class="mask" aria-hidden="true"></span>
    </div>
    <p class="move-hint">${t('avatar.moveHint')}</p>
    <label class="zoom">${t('avatar.zoom')}
      <input type="range" min=${AVATAR_MIN_ZOOM} max=${AVATAR_MAX_ZOOM} step="0.05"
        .value=${String(zoom)}
        @input=${(e: Event) => handlers.onZoom(Number((e.target as HTMLInputElement).value))} />
    </label>
  `;
}
