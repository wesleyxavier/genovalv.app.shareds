import type { FileUploadValidationConfig } from '../dtos/file-upload.dto';
import type { CropInput, CropRect, PhotoOutputMimeType } from '../dtos/photo.dto';

export const AVATAR_MIN_ZOOM = 1;
export const AVATAR_MAX_ZOOM = 4;
export const AVATAR_MAX_OUTPUT_SIZE = 512;

export const AVATAR_UPLOAD_CONFIG: FileUploadValidationConfig = {
  acceptedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
  acceptedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  maxSizeBytes: 5 * 1024 * 1024,
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export function clampCropZoom(zoom: number): number {
  return Number.isFinite(zoom) ? clamp(zoom, AVATAR_MIN_ZOOM, AVATAR_MAX_ZOOM) : AVATAR_MIN_ZOOM;
}

/** Square crop in image pixels, always inside the image and never upscaled. */
export function computeCropRect(input: CropInput): CropRect {
  const { imageWidth, imageHeight, offsetX, offsetY } = input;
  const sourceSize = Math.min(imageWidth, imageHeight) / clampCropZoom(input.zoom);
  const sx = clamp((imageWidth - sourceSize) / 2 + offsetX, 0, imageWidth - sourceSize);
  const sy = clamp((imageHeight - sourceSize) / 2 + offsetY, 0, imageHeight - sourceSize);
  const outputSize = Math.max(1, Math.min(AVATAR_MAX_OUTPUT_SIZE, Math.floor(sourceSize)));
  return { sx, sy, sourceSize, outputSize };
}

export function resolveCropMimeType(mimeType: string): PhotoOutputMimeType {
  return mimeType.trim().toLowerCase() === 'image/jpeg' ? 'image/jpeg' : 'image/png';
}

export function buildCropFileName(originalName: string, mimeType: PhotoOutputMimeType): string {
  const base = originalName.replace(/\.[^.]*$/, '') || 'photo';
  return `${base}.${mimeType === 'image/jpeg' ? 'jpg' : 'png'}`;
}

export function clampUploadProgress(progress: number): number {
  return Number.isFinite(progress) ? Math.round(clamp(progress, 0, 100)) : 0;
}
