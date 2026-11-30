import { keyView, panView, settleView, toCropRect } from './crop-gestures';
import { renderStage, type StageLabels } from './crop-stage.template';
import type { CropSession } from './crop-session';

/** Binds Pointer Events, keys and the zoom slider of the stage to the session. */
export function cropStage(session: CropSession, root: () => ShadowRoot | null) {
  let last: { x: number; y: number } | null = null;
  const handlers = {
    onKey: (e: KeyboardEvent) => {
      const next = session.bitmap && keyView(session.bitmap, session.view, e.key);
      if (!next) return;
      e.preventDefault();
      session.setView(next);
    },
    onPointerDown: (e: PointerEvent) => {
      last = { x: e.clientX, y: e.clientY };
      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    },
    onPointerMove: (e: PointerEvent) => {
      if (!last || !session.bitmap) return;
      const stageSize = root()?.querySelector('.stage')?.clientWidth ?? 0;
      session.setView(
        panView(session.bitmap, session.view, e.clientX - last.x, e.clientY - last.y, stageSize),
      );
      last = { x: e.clientX, y: e.clientY };
    },
    onPointerEnd: () => { last = null; },
    onZoom: (zoom: number) => {
      if (session.bitmap) session.setView(settleView(session.bitmap, { ...session.view, zoom }));
    },
  };
  return (labels: StageLabels, zoom: number) => renderStage(labels, zoom, handlers);
}

export function drawPreview(session: CropSession, root: ShadowRoot | null): void {
  const canvas = root?.querySelector('canvas');
  const context = canvas?.getContext?.('2d');
  const bitmap = session.bitmap;
  if (!canvas || !context || !bitmap) return;
  const rect = toCropRect(bitmap, session.view);
  context.clearRect(0, 0, canvas.width, canvas.height);
  try {
    context.drawImage(
      bitmap, rect.sx, rect.sy, rect.sourceSize, rect.sourceSize, 0, 0, canvas.width, canvas.height,
    );
  } catch {
    // A DOM without real image support cannot draw the preview.
  }
}
