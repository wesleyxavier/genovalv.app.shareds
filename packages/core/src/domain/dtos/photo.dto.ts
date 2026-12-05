export type PhotoUploadState = 'idle' | 'uploading' | 'success' | 'error';

export type PhotoRejectReason =
  | 'invalid-type'
  | 'file-too-large'
  | 'multiple-files'
  | 'unreadable';

export interface CropInput {
  imageWidth: number;
  imageHeight: number;
  zoom: number;
  /** Offset of the crop centre from the image centre, in image pixels. */
  offsetX: number;
  offsetY: number;
}

export interface CropRect {
  sx: number;
  sy: number;
  sourceSize: number;
  outputSize: number;
}

export type PhotoOutputMimeType = 'image/jpeg' | 'image/png' | 'image/webp';

/** Structural subset of the DOM `Blob`: the core has no DOM typings. */
export interface PhotoBlob {
  readonly size: number;
  readonly type: string;
}

/** Browser apps can use `PhotoCropResult<Blob>`. */
export interface PhotoCropResult<TBlob extends PhotoBlob = PhotoBlob> {
  blob: TBlob;
  fileName: string;
  mimeType: PhotoOutputMimeType;
  width: number;
  height: number;
}
