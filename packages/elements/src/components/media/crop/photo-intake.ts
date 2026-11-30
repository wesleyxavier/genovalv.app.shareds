import { AVATAR_UPLOAD_CONFIG, validateUploadFile, type PhotoRejectReason } from '@genovalv/core';
import { decodeImage } from './image-processing';

export type PhotoIntake =
  | { ok: true; file: File; bitmap: ImageBitmap }
  | { ok: false; reason: PhotoRejectReason };

const reject = (reason: PhotoRejectReason): PhotoIntake => ({ ok: false, reason });

export async function intakePhoto(
  files: readonly File[],
  maxSizeBytes: number,
): Promise<PhotoIntake> {
  if (files.length > 1) return reject('multiple-files');
  const file = files[0];
  if (!file) return reject('unreadable');
  const result = validateUploadFile(
    { name: file.name, sizeBytes: file.size, mimeType: file.type },
    { ...AVATAR_UPLOAD_CONFIG, maxSizeBytes },
  );
  if (result.reason === 'invalid-type') return reject('invalid-type');
  if (file.size <= 0) return reject('unreadable');
  if (!result.valid) return reject('file-too-large');
  try {
    return { ok: true, file, bitmap: await decodeImage(file) };
  } catch {
    return reject('unreadable');
  }
}
