import type { ReactiveController, ReactiveControllerHost } from 'lit';
import type { PhotoUploadState } from '@genovalv/core';

export const UPLOAD_SUCCESS_MS = 3000;

export interface UploadHost extends ReactiveControllerHost, EventTarget {
  uploadState: PhotoUploadState;
}

/** Ends the success highlight after 3 s and tells the app through `genova-upload-settled`. */
export class UploadSettleController implements ReactiveController {
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly host: UploadHost) {
    host.addController(this);
  }

  hostUpdated(): void {
    if (this.host.uploadState !== 'success') {
      this.clear();
    } else if (this.timer === undefined) {
      this.timer = setTimeout(() => this.settle(), UPLOAD_SUCCESS_MS);
    }
  }

  hostConnected(): void {
    this.host.requestUpdate();
  }

  hostDisconnected(): void {
    this.clear();
  }

  private settle(): void {
    this.timer = undefined;
    this.host.uploadState = 'idle';
    this.host.dispatchEvent(new CustomEvent('genova-upload-settled', {
      detail: {}, bubbles: true, composed: true,
    }));
  }

  private clear(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
  }
}
