import { expect, test, type Page } from '@playwright/test';

const STORY = '/iframe.html?id=atoms-image-cropper--default&viewMode=story';

async function loadImage(page: Page): Promise<void> {
  await page.goto(STORY);
  await expect(page.locator('genova-image-cropper')).toBeAttached();
  const base64 = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const context = canvas.getContext('2d') as CanvasRenderingContext2D;
    context.fillStyle = '#715faf';
    context.fillRect(0, 0, 400, 600);
    return canvas.toDataURL('image/png').split(',')[1]!;
  });
  await page.getByLabel('Imagem', { exact: true }).setInputFiles({
    name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from(base64, 'base64'),
  });
  await expect(page.locator('genova-image-cropper canvas')).toBeVisible();
}

test.describe('Image cropper (spec 016)', () => {
  test('drags, zooms by keyboard and saves a 512x512 JPEG', async ({ page }) => {
    await loadImage(page);
    const stage = page.locator('genova-image-cropper .stage');
    await expect(page.locator('genova-image-cropper .mask')).toBeHidden();
    const box = (await stage.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 30, box.y + box.height / 2);
    await page.mouse.up();
    await stage.focus();
    await page.keyboard.press('+');
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('genova-image-cropper input[type="range"]')).toHaveValue('1.1');
    await page.locator('genova-image-cropper button.confirm').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('output')).toHaveText(/^image\/jpeg 512x512, [1-9]\d* bytes$/);
  });

  test('cancels without a result and without horizontal scroll', async ({ page }) => {
    await loadImage(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(overflow).toBe(false);
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page.locator('output')).toHaveText('Cancelado');
    await expect(page.locator('genova-image-cropper canvas')).toHaveCount(0);
  });
});
