import type { CropRect, PhotoOutputMimeType } from '@genovalv/core';

/** Applies EXIF orientation; animated images yield their first frame. */
export function decodeImage(file: Blob): Promise<ImageBitmap> {
  return createImageBitmap(file, { imageOrientation: 'from-image' });
}

export function cropImage(
  bitmap: ImageBitmap,
  rect: CropRect,
  mimeType: PhotoOutputMimeType,
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = rect.outputSize;
  canvas.height = rect.outputSize;
  const context = canvas.getContext('2d');
  if (!context) {
    return Promise.reject(new Error('Canvas 2D context unavailable'));
  }
  context.imageSmoothingQuality = 'high';
  context.drawImage(
    bitmap, rect.sx, rect.sy, rect.sourceSize, rect.sourceSize,
    0, 0, rect.outputSize, rect.outputSize,
  );
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Canvas export failed'))),
      mimeType,
      0.85,
    );
  });
}
