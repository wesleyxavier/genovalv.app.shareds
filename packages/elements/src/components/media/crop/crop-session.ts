import type { ReactiveController, ReactiveControllerHost } from 'lit';
import {
  buildCropFileName, resolveCropMimeType, type PhotoCropResult, type PhotoOutputMimeType,
  type PhotoRejectReason,
} from '@genovalv/core';
import { INITIAL_VIEW, toCropRect, type CropView } from './crop-gestures';
import { cropImage } from './image-processing';
import { intakePhoto } from './photo-intake';

export interface CropOutput {
  resolveMimeType: (inputMimeType: string) => PhotoOutputMimeType;
  /** Fixed side of the exported square; when absent the crop is never upscaled. */
  size?: number;
}

/** State of one photo choice: the decoded bitmap, its framing and the last rejection. */
export class CropSession implements ReactiveController {
  bitmap: ImageBitmap | null = null;
  view: CropView = INITIAL_VIEW;
  error: PhotoRejectReason | null = null;
  busy = false;
  private fileName = '';
  private mimeType = '';
  private token = 0;

  constructor(
    private readonly host: ReactiveControllerHost,
    private readonly output: CropOutput = { resolveMimeType: resolveCropMimeType },
  ) {
    host.addController(this);
  }

  hostDisconnected(): void {
    this.reset();
  }

  reset(): void {
    this.token += 1;
    this.bitmap?.close();
    this.bitmap = null;
    this.view = INITIAL_VIEW;
    this.error = null;
    this.busy = false;
    this.host.requestUpdate();
  }

  setView(view: CropView): void {
    this.view = view;
    this.host.requestUpdate();
  }

  /** Resolves to the rejection reason, or `null` when accepted or superseded. */
  async load(files: readonly File[], maxSizeBytes: number): Promise<PhotoRejectReason | null> {
    this.reset();
    const token = this.token;
    const intake = await intakePhoto(files, maxSizeBytes);
    if (token !== this.token) {
      if (intake.ok) intake.bitmap.close();
      return null;
    }
    if (intake.ok) {
      this.bitmap = intake.bitmap;
      this.fileName = intake.file.name;
      this.mimeType = intake.file.type;
    } else {
      this.error = intake.reason;
    }
    this.host.requestUpdate();
    return intake.ok ? null : intake.reason;
  }

  async crop(): Promise<PhotoCropResult<Blob> | null> {
    const { bitmap, token } = this;
    if (!bitmap || this.busy) return null;
    this.busy = true;
    const framed = toCropRect(bitmap, this.view);
    const rect = { ...framed, outputSize: this.output.size ?? framed.outputSize };
    const mimeType = this.output.resolveMimeType(this.mimeType);
    const blob = await cropImage(bitmap, rect, mimeType);
    if (token !== this.token) return null;
    return {
      blob, mimeType, fileName: buildCropFileName(this.fileName, mimeType),
      width: rect.outputSize, height: rect.outputSize,
    };
  }
}
