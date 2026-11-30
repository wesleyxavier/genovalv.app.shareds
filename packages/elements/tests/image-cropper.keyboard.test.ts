// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { GenovaImageCropperElement, registerGenovaElements } from '../src';
import { cropImage, decodeImage } from '../src/components/media/crop/image-processing';
import { find } from './avatar.fixtures';
import { mount, save } from './image-cropper.fixtures';

vi.mock('../src/components/media/crop/image-processing', () => ({
  decodeImage: vi.fn(),
  cropImage: vi.fn(),
}));

const bitmap = { width: 1000, height: 800, close: vi.fn() };
const press = (el: GenovaImageCropperElement, key: string) =>
  find(el, '.stage')!.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
const lastRect = () => vi.mocked(cropImage).mock.calls.at(-1)![1];
const zoomValue = (el: GenovaImageCropperElement) =>
  Number((find(el, 'input[type="range"]') as HTMLInputElement).value);

describe('genova-image-cropper framing by keyboard', () => {
  beforeAll(() => registerGenovaElements());
  beforeEach(() => {
    vi.mocked(decodeImage).mockReset().mockResolvedValue(bitmap as unknown as ImageBitmap);
    vi.mocked(cropImage).mockReset().mockResolvedValue(new Blob(['c'], { type: 'image/jpeg' }));
  });
  afterEach(() => { document.body.innerHTML = ''; });

  it('moves the picture by one engine step per arrow key', async () => {
    const el = await mount();
    press(el, 'ArrowRight');
    await save(el);
    // Same step as the avatar: 1/20 of the 800 px crop area; the crop moves the opposite way.
    expect(lastRect().sx).toBe(100 - 800 / 20);
  });

  it('steps the zoom by 0.1 and keeps it between 1 and 4', async () => {
    const el = await mount();
    for (const [key, zoom] of [['+', 1.1], ['=', 1.2], ['-', 1.1]] as const) {
      press(el, key);
      await el.updateComplete;
      expect(zoomValue(el)).toBeCloseTo(zoom);
    }
    for (let i = 0; i < 40; i += 1) press(el, '+');
    await el.updateComplete;
    expect(zoomValue(el)).toBe(4);
    for (let i = 0; i < 40; i += 1) press(el, '-');
    await el.updateComplete;
    expect(zoomValue(el)).toBe(1);
  });

  it('never leaves an empty area around a small image', async () => {
    vi.mocked(decodeImage).mockResolvedValue({ width: 200, height: 100, close: vi.fn() } as unknown as ImageBitmap);
    const el = await mount();
    press(el, 'ArrowLeft');
    press(el, 'ArrowUp');
    await save(el);
    const { sx, sy, sourceSize } = lastRect();
    expect(sx).toBeGreaterThanOrEqual(0);
    expect(sy).toBeGreaterThanOrEqual(0);
    expect(sx + sourceSize).toBeLessThanOrEqual(200);
    expect(sy + sourceSize).toBeLessThanOrEqual(100);
  });
});
