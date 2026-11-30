import { describe, expect, it } from 'vitest';
import {
  AVATAR_UPLOAD_CONFIG, buildCropFileName, clampCropZoom, clampUploadProgress, computeCropRect,
  resolveCropMimeType, validateUploadFile,
} from '../src';

const input = (over: Partial<Parameters<typeof computeCropRect>[0]> = {}) =>
  ({ imageWidth: 2000, imageHeight: 1000, zoom: 1, offsetX: 0, offsetY: 0, ...over });

describe('photo crop geometry', () => {
  it('limits zoom to 1..4 and treats non-finite values as 1', () => {
    expect([0.2, 1, 2.5, 9, Number.NaN].map(clampCropZoom)).toEqual([1, 1, 2.5, 4, 1]);
    expect(computeCropRect(input({ zoom: 10 })).sourceSize).toBe(250);
  });

  it('uses sourceSize = min(width, height) / zoom, centred', () => {
    expect(computeCropRect(input())).toEqual({ sx: 500, sy: 0, sourceSize: 1000, outputSize: 512 });
    expect(computeCropRect(input({ zoom: 2 }))).toEqual({ sx: 750, sy: 250, sourceSize: 500, outputSize: 500 });
  });

  it('limits the offset so the crop never leaves the image', () => {
    expect(computeCropRect(input({ zoom: 2, offsetX: 99999, offsetY: 99999 }))).toMatchObject({ sx: 1500, sy: 500 });
    expect(computeCropRect(input({ zoom: 2, offsetX: -99999, offsetY: -99999 }))).toMatchObject({ sx: 0, sy: 0 });
    expect(computeCropRect(input({ zoom: 2, offsetX: 10, offsetY: -10 }))).toMatchObject({ sx: 760, sy: 240 });
  });

  it('never upscales the original and never goes below 1 px', () => {
    expect(computeCropRect(input({ imageWidth: 301, imageHeight: 400, zoom: 3 })).outputSize).toBe(100);
    expect(computeCropRect(input({ imageWidth: 2, imageHeight: 2, zoom: 4 })).outputSize).toBe(1);
  });

  it('keeps JPEG output as JPEG and turns the others into PNG', () => {
    expect(['image/jpeg', 'IMAGE/JPEG', 'image/png', 'image/webp', ''].map(resolveCropMimeType))
      .toEqual(['image/jpeg', 'image/jpeg', 'image/png', 'image/png', 'image/png']);
  });

  it('names the cropped file after the original with the output extension', () => {
    expect(buildCropFileName('minha.foto.WEBP', 'image/png')).toBe('minha.foto.png');
    expect(buildCropFileName('foto.jpeg', 'image/jpeg')).toBe('foto.jpg');
    expect(buildCropFileName('.png', 'image/png')).toBe('photo.png');
  });

  it('accepts JPG, PNG and WebP up to 5,242,880 bytes', () => {
    const check = (name: string, mimeType: string, sizeBytes: number) =>
      validateUploadFile({ name, mimeType, sizeBytes }, AVATAR_UPLOAD_CONFIG);
    expect(check('a.jpg', 'image/jpeg', 5_242_880).valid).toBe(true);
    expect(check('a.jpeg', 'image/jpeg', 1).valid).toBe(true);
    expect(check('a.png', 'image/png', 1).valid).toBe(true);
    expect(check('a.webp', 'image/webp', 1).valid).toBe(true);
    expect(check('a.png', 'image/png', 5_242_881)).toEqual({ valid: false, reason: 'file-too-large' });
    expect(check('a.gif', 'image/gif', 1)).toEqual({ valid: false, reason: 'invalid-type' });
  });

  it('limits upload progress to integers in 0..100', () => {
    expect([-5, 0, 59.6, 100, 140, Number.NaN].map(clampUploadProgress)).toEqual([0, 0, 60, 100, 100, 0]);
  });
});
