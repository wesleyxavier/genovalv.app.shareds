import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerGenovaElements } from '../src';
import { cropImage, decodeImage } from '../src/components/data/avatar/image-processing';
import { dropEvent, find, imageFile, mountAvatar, type AvatarEl } from './avatar.fixtures';

vi.mock('../src/components/data/avatar/image-processing', () => ({
  decodeImage: vi.fn(),
  cropImage: vi.fn(),
}));

const bitmap = { width: 1000, height: 800, close: vi.fn() };
const events: Array<{ type: string; detail: unknown }> = [];
const WATCHED = ['genova-photo-crop', 'genova-photo-reject', 'genova-close', 'input', 'change', 'cancel', 'close'];
const record = (e: Event) => events.push({ type: e.type, detail: (e as CustomEvent).detail });

const dialogHost = (el: AvatarEl) => find(el, 'genova-avatar-crop-dialog') as HTMLElement;
const inDialog = (el: AvatarEl, selector: string) => find(dialogHost(el), selector);
const isOpen = (el: AvatarEl) => inDialog(el, 'dialog')?.hasAttribute('open');
const button = (el: AvatarEl) => find(el, 'button.avatar-button') as HTMLButtonElement;
const flush = async (el: AvatarEl) => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  await (dialogHost(el) as AvatarEl).updateComplete;
};

async function drop(el: AvatarEl, files: File[]): Promise<void> {
  button(el).dispatchEvent(dropEvent('drop', files));
  await flush(el);
}

describe('genova-avatar crop dialog', () => {
  beforeAll(() => registerGenovaElements());
  beforeEach(() => {
    events.length = 0;
    bitmap.close.mockClear();
    vi.mocked(decodeImage).mockReset().mockResolvedValue(bitmap as unknown as ImageBitmap);
    vi.mocked(cropImage).mockReset().mockResolvedValue(new Blob(['c'], { type: 'image/png' }));
    WATCHED.forEach((type) => document.body.addEventListener(type, record));
  });
  afterEach(() => { document.body.innerHTML = ''; });

  it.each([
    ['invalid-type', [imageFile('a.gif', 'image/gif')], 'Formato não aceito. Envie JPG, PNG ou WebP.'],
    ['file-too-large', [imageFile('a.png', 'image/png', 5_242_881)], 'Arquivo muito grande. O limite é 5.0 MB.'],
    ['multiple-files', [imageFile(), imageFile()], 'Envie apenas uma imagem por vez.'],
    ['unreadable', [imageFile('a.png', 'image/png', 0)], 'Não foi possível ler a imagem.'],
  ])('rejects %s with an event and a message in the dialog', async (reason, files, message) => {
    const el = await mountAvatar({ editable: true, size: 72 });
    await drop(el, files);
    expect(events).toEqual([{ type: 'genova-photo-reject', detail: { reason } }]);
    expect(isOpen(el)).toBe(true);
    expect(inDialog(el, '[role="alert"]')?.textContent?.trim()).toBe(message);
    expect(inDialog(el, 'canvas')).toBeNull();
  });

  it('rejects a corrupted image as unreadable', async () => {
    vi.mocked(decodeImage).mockRejectedValue(new Error('bad'));
    const el = await mountAvatar({ editable: true });
    await drop(el, [imageFile()]);
    expect(events[0]?.detail).toEqual({ reason: 'unreadable' });
  });

  it('lets max-size-bytes override the limit', async () => {
    const el = await mountAvatar({ editable: true, maxSizeBytes: 50 });
    await drop(el, [imageFile('a.png', 'image/png', 51)]);
    expect(events[0]?.detail).toEqual({ reason: 'file-too-large' });
  });

  it('ignores a dragged item that is not a file', async () => {
    const el = await mountAvatar({ editable: true });
    const over = dropEvent('dragover', [], ['text/plain']);
    button(el).dispatchEvent(over);
    button(el).dispatchEvent(dropEvent('drop', [], ['text/plain']));
    await flush(el);
    expect(over.defaultPrevented).toBe(false);
    expect(isOpen(el)).toBe(false);
  });

  it('marks the avatar while a file is over it, without flicker on child leave', async () => {
    const el = await mountAvatar({ editable: true });
    button(el).dispatchEvent(dropEvent('dragover', []));
    await el.updateComplete;
    const leave = dropEvent('dragleave', []);
    Object.defineProperty(leave, 'relatedTarget', { value: button(el).firstElementChild });
    button(el).dispatchEvent(leave);
    await el.updateComplete;
    expect(find(el, '.root')?.dataset.drag).toBe('true');
    button(el).dispatchEvent(dropEvent('dragleave', []));
    await el.updateComplete;
    expect(find(el, '.root')?.dataset.drag).toBe('false');
  });

  it('opens the crop step for a valid dropped file', async () => {
    const el = await mountAvatar({ editable: true });
    await drop(el, [imageFile()]);
    expect(isOpen(el)).toBe(true);
    expect(inDialog(el, 'canvas')).toBeTruthy();
    expect((inDialog(el, 'button.confirm') as HTMLButtonElement).disabled).toBe(false);
  });

  it.each(['cancel button', 'Escape'])('closes with %s, emits nothing and restores focus', async (how) => {
    const el = await mountAvatar({ editable: true });
    const focus = vi.spyOn(button(el), 'focus');
    await drop(el, [imageFile()]);
    if (how === 'Escape') inDialog(el, 'dialog')?.dispatchEvent(new Event('cancel', { cancelable: true }));
    else inDialog(el, 'button.cancel')?.click();
    await flush(el);
    expect(isOpen(el)).toBe(false);
    expect(events).toEqual([]);
    expect(focus).toHaveBeenCalled();
    expect(bitmap.close).toHaveBeenCalledTimes(1);
  });

  it('emits genova-photo-crop with the PhotoCropResult and clears a previous error', async () => {
    const el = await mountAvatar({ editable: true, uploadState: 'error' });
    await drop(el, [imageFile('perfil.webp', 'image/webp')]);
    inDialog(el, 'button.confirm')?.click();
    await flush(el);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      type: 'genova-photo-crop',
      detail: { fileName: 'perfil.png', mimeType: 'image/png', width: 512, height: 512 },
    });
    expect((events[0]?.detail as { blob: Blob }).blob).toBeInstanceOf(Blob);
    expect(el.uploadState).toBe('idle');
    expect(isOpen(el)).toBe(false);
  });

  it('zooms by slider and keys, and moves with arrows, before cropping', async () => {
    const el = await mountAvatar({ editable: true });
    await drop(el, [imageFile()]);
    const slider = inDialog(el, 'input[type="range"]') as HTMLInputElement;
    slider.value = '2';
    slider.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    const stage = inDialog(el, '.stage') as HTMLElement;
    for (const key of ['+', 'ArrowRight', 'ArrowDown']) {
      stage.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
    }
    inDialog(el, 'button.confirm')?.click();
    await flush(el);
    const rect = vi.mocked(cropImage).mock.calls[0]?.[1];
    expect(rect?.sourceSize).toBeCloseTo(800 / 2.1);
    expect(rect?.sx).toBeLessThan((1000 - 800 / 2.1) / 2);
    expect(rect?.sy).toBeLessThan((800 - 800 / 2.1) / 2);
    expect(events.map((e) => e.type)).toEqual(['genova-photo-crop']);
  });
});
