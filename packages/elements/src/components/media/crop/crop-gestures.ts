import { clampCropZoom, computeCropRect } from '@genovalv/core';

export interface CropView {
  zoom: number;
  offsetX: number;
  offsetY: number;
}

export interface ImageSize {
  width: number;
  height: number;
}

export const INITIAL_VIEW: CropView = { zoom: 1, offsetX: 0, offsetY: 0 };

export function toCropRect(size: ImageSize, view: CropView) {
  return computeCropRect({ imageWidth: size.width, imageHeight: size.height, ...view });
}

/** Keeps zoom and offsets inside the image, so reversing a drag responds at once. */
export function settleView(size: ImageSize, view: CropView): CropView {
  const zoom = clampCropZoom(view.zoom);
  const rect = toCropRect(size, { ...view, zoom });
  return {
    zoom,
    offsetX: rect.sx + rect.sourceSize / 2 - size.width / 2,
    offsetY: rect.sy + rect.sourceSize / 2 - size.height / 2,
  };
}

/** Moves the picture by a distance on screen (the crop goes the opposite way). */
export function panView(
  size: ImageSize, view: CropView, dx: number, dy: number, stageSize: number,
): CropView {
  const ratio = toCropRect(size, view).sourceSize / (stageSize || 1);
  return settleView(size, {
    zoom: view.zoom, offsetX: view.offsetX - dx * ratio, offsetY: view.offsetY - dy * ratio,
  });
}

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};

export function keyView(size: ImageSize, view: CropView, key: string): CropView | null {
  if (key === '+' || key === '=') return settleView(size, { ...view, zoom: view.zoom + 0.1 });
  if (key === '-') return settleView(size, { ...view, zoom: view.zoom - 0.1 });
  const arrow = ARROWS[key];
  return arrow ? panView(size, view, arrow[0], arrow[1], 20) : null;
}
