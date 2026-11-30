import { html } from 'lit';
import type { PhotoCropResult } from '@genovalv/core';

const SILHOUETTE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72">'
  + '<rect width="72" height="72" fill="#cfc4f5"/><circle cx="36" cy="28" r="13" fill="#5f4f99"/>'
  + '<path d="M12 72c2-18 13-27 24-27s22 9 24 27z" fill="#5f4f99"/></svg>';

export const SAMPLE_PHOTO = `data:image/svg+xml,${encodeURIComponent(SILHOUETTE)}`;
export const BROKEN_PHOTO = 'data:image/png;base64,AAAA';

export const stateCard = (title: string, note: string, avatar: unknown) => html`
  <figure data-state=${title}
    style="margin:0;display:flex;flex-direction:column;align-items:center;gap:0.5rem;width:11rem;">
    <div style="height:7rem;display:flex;align-items:flex-end;">${avatar}</div>
    <figcaption style="text-align:center;"><strong>${title}</strong><br /><small>${note}</small></figcaption>
  </figure>
`;

type UploadingAvatar = HTMLElement & { src: string; uploadState: string; uploadProgress: number };

/** Plays the app role: receives the crop, reports progress and then the result. */
export function simulateUpload(outcome: 'success' | 'error') {
  return (event: CustomEvent<PhotoCropResult<Blob>>) => {
    const avatar = event.currentTarget as UploadingAvatar;
    avatar.uploadState = 'uploading';
    avatar.uploadProgress = 0;
    const timer = setInterval(() => {
      avatar.uploadProgress += 20;
      if (avatar.uploadProgress < 100) return;
      clearInterval(timer);
      if (outcome === 'success') avatar.src = URL.createObjectURL(event.detail.blob);
      avatar.uploadState = outcome;
    }, 300);
  };
}
