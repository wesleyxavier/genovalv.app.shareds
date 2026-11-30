// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerGenovaElements } from '../src';
import { cropImage, decodeImage } from '../src/components/media/crop/image-processing';
import { find, imageFile } from './avatar.fixtures';
import { mount, save, settle } from './image-cropper.fixtures';

vi.mock('../src/components/media/crop/image-processing', () => ({
  decodeImage: vi.fn(),
  cropImage: vi.fn(),
}));

const bitmap = { width: 1000, height: 800, close: vi.fn() };
type Detail = { reason?: string; result?: unknown };
const events: Array<{ type: string; detail: Detail }> = [];
const record = (e: Event) => events.push({ type: e.type, detail: (e as CustomEvent).detail });
const WATCHED = ['genova-crop', 'genova-crop-cancel', 'genova-crop-reject'];

const lastRect = () => vi.mocked(cropImage).mock.calls.at(-1)![1];

describe('genova-image-cropper', () => {
  beforeAll(() => registerGenovaElements());
  beforeEach(() => {
    events.length = 0;
    vi.mocked(decodeImage).mockReset().mockResolvedValue(bitmap as unknown as ImageBitmap);
    vi.mocked(cropImage).mockReset().mockResolvedValue(new Blob(['c'], { type: 'image/jpeg' }));
    WATCHED.forEach((type) => document.body.addEventListener(type, record));
  });
  afterEach(() => { document.body.innerHTML = ''; });

  it.each(['image/jpeg', 'image/png', 'image/webp'])('accepts %s up to 5 MB', async (type) => {
    const ext = type.split('/')[1];
    const el = await mount([imageFile(`a.${ext}`, type, 5 * 1024 * 1024)]);
    expect(find(el, '.stage')).toBeTruthy();
    expect(events).toEqual([]);
  });

  it.each([
    ['invalid-type', [imageFile('a.gif', 'image/gif')]],
    ['file-too-large', [imageFile('a.png', 'image/png', 5_242_881)]],
    ['multiple-files', [imageFile(), imageFile()]],
  ])('rejects %s with an event and an alert', async (reason, files) => {
    const el = await mount(files);
    expect(events).toEqual([{ type: 'genova-crop-reject', detail: { reason } }]);
    expect(find(el, '[role="alert"]')?.textContent?.trim()).toBeTruthy();
    expect(find(el, '.stage')).toBeNull();
    expect((find(el, 'button.confirm') as HTMLButtonElement).disabled).toBe(true);
  });

  it('saves a 512x512 JPEG even from a PNG input', async () => {
    const el = await mount([imageFile('perfil.png')]);
    await save(el);
    expect(events.map((e) => e.type)).toEqual(['genova-crop']);
    expect(events[0]!.detail.result).toMatchObject({
      mimeType: 'image/jpeg', width: 512, height: 512, fileName: 'perfil.jpg',
    });
    expect(vi.mocked(cropImage).mock.calls[0]![2]).toBe('image/jpeg');
  });

  it('still saves 512x512 when the selected area is smaller than that', async () => {
    vi.mocked(decodeImage).mockResolvedValue({ width: 200, height: 100, close: vi.fn() } as unknown as ImageBitmap);
    const el = await mount();
    await save(el);
    expect(events[0]!.detail.result).toMatchObject({ width: 512, height: 512 });
    expect(lastRect()).toMatchObject({ sourceSize: 100, outputSize: 512 });
  });

  it('cancels without delivering a result', async () => {
    const el = await mount();
    find(el, 'button.cancel')!.click();
    await settle(el);
    expect(events.map((e) => e.type)).toEqual(['genova-crop-cancel']);
    expect(find(el, '.stage')).toBeNull();
  });

  it('labels the stage, zoom and buttons in the chosen locale', async () => {
    const el = await mount();
    el.locale = 'en-US';
    await el.updateComplete;
    expect(find(el, '.stage')?.getAttribute('aria-label'))
      .toBe('Drag the image or use the arrow keys to position it');
    expect(find(el, '.zoom')?.textContent?.trim()).toBe('Zoom');
    expect(find(el, 'button.cancel')?.textContent?.trim()).toBe('Cancel');
    expect(find(el, 'button.confirm')?.textContent?.trim()).toBe('Save image');
  });
});
