import { html, type TemplateResult } from 'lit';
import { AVATAR_MAX_ZOOM, AVATAR_MIN_ZOOM, type createTranslator } from '@genovalv/core';

export type Translate = ReturnType<typeof createTranslator>;

export interface StageHandlers {
  onKey: (e: KeyboardEvent) => void;
  onPointerDown: (e: PointerEvent) => void;
  onPointerMove: (e: PointerEvent) => void;
  onPointerEnd: () => void;
  onZoom: (zoom: number) => void;
}

export interface StageLabels {
  moveHint: string;
  zoom: string;
}

export function renderStage(
  labels: StageLabels, zoom: number, handlers: StageHandlers,
): TemplateResult {
  return html`
    <div class="stage" tabindex="0" role="group" aria-label=${labels.moveHint}
      @keydown=${handlers.onKey} @pointerdown=${handlers.onPointerDown}
      @pointermove=${handlers.onPointerMove} @pointerup=${handlers.onPointerEnd}
      @pointercancel=${handlers.onPointerEnd}>
      <canvas class="preview" width="512" height="512" aria-hidden="true"></canvas>
      <span class="mask" aria-hidden="true"></span>
    </div>
    <p class="move-hint">${labels.moveHint}</p>
    <label class="zoom">${labels.zoom}
      <input type="range" min=${AVATAR_MIN_ZOOM} max=${AVATAR_MAX_ZOOM} step="0.05"
        .value=${String(zoom)}
        @input=${(e: Event) => handlers.onZoom(Number((e.target as HTMLInputElement).value))} />
    </label>
  `;
}
