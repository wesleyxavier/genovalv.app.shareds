import { expect, test, type Locator, type Page } from '@playwright/test';

const story = (id: string) => `/iframe.html?id=${id}&viewMode=story`;
const LIST = story('flows-company-list--empresas-clientes');
const SORTING = story('flows-company-list--sorting-and-selection');
const STATES = story('flows-company-list--states');
const PHOTO = story('flows-profile-photo--simulated-success');
const FIXTURES = 'playground/e2e/fixtures';

async function record(page: Page, types: string[]): Promise<() => Promise<unknown[]>> {
  await page.evaluate((names) => {
    const store: unknown[] = [];
    Object.assign(window, { recorded: store });
    names.forEach((n) => document.addEventListener(n, (e) => store.push([n, (e as CustomEvent).detail])));
  }, types);
  return () => page.evaluate(() => (window as unknown as { recorded: unknown[] }).recorded);
}

async function press(page: Page, target: Locator, key = 'Enter'): Promise<void> {
  await target.focus();
  await page.keyboard.press(key);
}

const hasOverflow = (page: Page) => page.evaluate(
  () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
);

async function openPhotoDialog(page: Page): Promise<Locator> {
  await page.goto(PHOTO);
  await press(page, page.locator('genova-avatar button.avatar-button'));
  const dialog = page.locator('dialog[open]');
  await expect(dialog).toBeVisible();
  return dialog;
}

test.describe('Table and avatar (spec 014)', () => {
  test('renders the company list and reports row actions by keyboard', async ({ page }) => {
    await page.goto(LIST);
    await expect(page.locator('genova-table tbody tr')).toHaveCount(6);
    await expect(page.locator('genova-pagination .summary')).toHaveText('1–6 de 6');
    const events = await record(page, ['genova-row-action']);
    await press(page, page.getByRole('button', { name: 'Acessar como suporte' }));
    await press(page, page.getByRole('button', { name: 'Editar' }).first());
    expect(await events()).toEqual([
      ['genova-row-action', { rowId: 'a', actionId: 'access' }],
      ['genova-row-action', { rowId: 'genova', actionId: 'edit' }],
    ]);
  });

  test('reaches an unavailable row action by Tab without triggering it', async ({ page }) => {
    await page.goto(story('atoms-table--row-actions'));
    const blocked = page.getByRole('button', { name: 'Habilitar (indisponível)' });
    const events = await record(page, ['genova-row-action']);
    await page.getByRole('button', { name: 'Editar' }).focus();
    await page.keyboard.press('Tab');
    await expect(blocked).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    expect(await events()).toEqual([]);
  });

  test('turns rows into cards at 390 px without horizontal scroll', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const url of [LIST, SORTING, STATES]) {
      await page.goto(url);
      await expect(page.locator('genova-table').first()).toBeVisible();
      expect(await hasOverflow(page), url).toBe(false);
    }
    await page.goto(SORTING);
    await expect(page.locator('genova-table thead')).toBeHidden();
    const events = await record(page, ['genova-sort-change', 'genova-selection-change']);
    await press(page, page.locator('genova-table .mobile-bar button').first());
    await press(page, page.locator('genova-table .mobile-bar input'), 'Space');
    await expect(page.locator('genova-table tbody input:checked')).toHaveCount(6);
    expect(await events()).toHaveLength(2);
    await expect(page.getByRole('button', { name: 'Editar' }).first()).toBeVisible();
  });

  test('sorts, selects and retries using only the keyboard', async ({ page }) => {
    await page.goto(SORTING);
    const first = page.locator('genova-table td[data-column="company"] .primary').first();
    const sort = page.locator('genova-table .sort-btn:visible').first();
    await press(page, sort);
    await expect(first).toHaveText('Genova (exemplo)');
    await press(page, sort);
    await expect(first).toHaveText('Lavanderia Exemplo E');
    await press(page, page.locator('genova-table tbody input').nth(1), 'Space');
    const selectAll = page.locator('genova-table input[aria-label="Selecionar todas as linhas"]:visible');
    await expect(selectAll).toHaveJSProperty('indeterminate', true);
    await press(page, selectAll, 'Space');
    await expect(page.locator('genova-table tbody input:checked')).toHaveCount(6);
    await page.goto(STATES);
    await press(page, page.locator('genova-table .retry'));
    await expect(page.locator('genova-table tr[data-state="loading"]')).toHaveCount(2);
  });

  test('closes the photo dialog with Escape and returns focus to the avatar', async ({ page }) => {
    const dialog = await openPhotoDialog(page);
    const events = await record(page, ['genova-photo-crop', 'input', 'change', 'cancel', 'close']);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('genova-avatar button.avatar-button')).toBeFocused();
    expect(await events()).toEqual([]);
  });

  test('crops a real image applying the EXIF orientation', async ({ page }) => {
    const dialog = await openPhotoDialog(page);
    await page.evaluate(() => document.addEventListener('genova-photo-crop', async (e) => {
      const { blob, width } = (e as CustomEvent<{ blob: Blob; width: number }>).detail;
      const bitmap = await createImageBitmap(blob);
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D;
      context.drawImage(bitmap, 0, 0);
      const pixel = (y: number) => Array.from(context.getImageData(20, y, 1, 1).data.slice(0, 3));
      Object.assign(window, { cropped: { width, type: blob.type, top: pixel(5), bottom: pixel(35) } });
    }));
    await dialog.locator('input[type="file"]').setInputFiles(`${FIXTURES}/rotated-exif6.jpg`);
    await expect(dialog.locator('canvas')).toBeVisible();
    await press(page, dialog.locator('button.confirm'));
    await page.waitForFunction(() => 'cropped' in window);
    const cropped = await page.evaluate(() => (window as unknown as {
      cropped: { width: number; type: string; top: number[]; bottom: number[] };
    }).cropped);
    expect(cropped).toMatchObject({ width: 40, type: 'image/jpeg' });
    // Rotated upright: the stored left (red) half is on top, the right (blue) half below.
    expect(cropped.top[0]).toBeGreaterThan(200);
    expect(cropped.top[2]).toBeLessThan(60);
    expect(cropped.bottom[2]).toBeGreaterThan(200);
    expect(cropped.bottom[0]).toBeLessThan(60);
    await expect(page.locator('genova-avatar [data-status="success"]')).toBeVisible();
  });

  test('explains a corrupted file without moving to the crop step', async ({ page }) => {
    const dialog = await openPhotoDialog(page);
    await dialog.locator('input[type="file"]').setInputFiles(`${FIXTURES}/corrupted.png`);
    await expect(dialog.getByRole('alert')).toHaveText('Não foi possível ler a imagem.');
    await expect(dialog.locator('canvas')).toHaveCount(0);
  });

  for (const [locale, range, header, title] of [
    ['en-US', '1–6 of 6', 'Actions', 'Change profile photo'],
    ['es-ES', '1–6 de 6', 'Acciones', 'Cambiar foto de perfil'],
  ] as const) {
    test(`translates the new texts to ${locale}`, async ({ page }) => {
      const apply = (selector: string) => page.locator(selector).evaluate(
        (el, value) => el.setAttribute('locale', value), locale,
      );
      await page.goto(LIST);
      await apply('genova-table');
      await apply('genova-pagination');
      await expect(page.locator('genova-pagination .summary')).toHaveText(range);
      await expect(page.locator('genova-table th.actions')).toHaveText(header);
      await page.goto(PHOTO);
      await apply('genova-avatar');
      await page.locator('genova-avatar button.avatar-button').click();
      await expect(page.locator('dialog[open] h2')).toHaveText(title);
    });
  }
});
