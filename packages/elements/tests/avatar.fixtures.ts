import type { PhotoUploadState } from '@genovalv/core';

export type AvatarEl = HTMLElement & {
  name: string;
  src: string;
  size: number;
  initials: string;
  editable: boolean;
  loading: boolean;
  uploadState: PhotoUploadState;
  uploadProgress: number;
  maxSizeBytes: number;
  decorative: boolean;
  locale: string;
  updateComplete: Promise<boolean>;
};

export async function mountAvatar(props: Partial<AvatarEl>): Promise<AvatarEl> {
  const el = document.createElement('genova-avatar') as AvatarEl;
  Object.assign(el, props);
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

export const find = (el: Element, selector: string) =>
  el.shadowRoot?.querySelector<HTMLElement>(selector) ?? null;

export const all = (el: Element, selector: string) =>
  Array.from(el.shadowRoot?.querySelectorAll<HTMLElement>(selector) ?? []);

export const text = (el: Element, selector: string) => find(el, selector)?.textContent?.trim();

export function imageFile(name = 'foto.png', type = 'image/png', size = 100): File {
  const file = new File(['x'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

export function dropEvent(type: string, files: File[], types: string[] = ['Files']): Event {
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: { types, files, dropEffect: 'copy' } });
  return event;
}
