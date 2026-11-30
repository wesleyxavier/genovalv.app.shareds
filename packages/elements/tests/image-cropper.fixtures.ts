import { GenovaImageCropperElement } from '../src';
import { find, imageFile } from './avatar.fixtures';

export const settle = async (el: GenovaImageCropperElement) => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
};

export async function mount(files: File[] = [imageFile()]): Promise<GenovaImageCropperElement> {
  const el = document.createElement('genova-image-cropper') as GenovaImageCropperElement;
  document.body.appendChild(el);
  await el.updateComplete;
  await el.load(files);
  await settle(el);
  return el;
}

export async function save(el: GenovaImageCropperElement): Promise<void> {
  find(el, 'button.confirm')!.click();
  await settle(el);
}
