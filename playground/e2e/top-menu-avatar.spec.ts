import { expect, test } from '@playwright/test';

test('top menu avatar: ring hugs the 36 px photo in rest, hover and open states', async ({ page, isMobile }) => {
  test.skip(isMobile, 'The user button is replaced by the hamburger menu on narrow screens.');
  await page.goto('/iframe.html?id=flows-profile-photo--top-menu&viewMode=story');
  const buttons = page.locator('genova-app-header [data-testid="user-avatar-btn"]');
  await expect(buttons).toHaveCount(3);
  const outer = await buttons.first().boundingBox();
  const inner = await buttons.first().locator('genova-avatar').boundingBox();
  expect([outer?.width, outer?.height]).toEqual([36, 36]);
  expect([inner?.width, inner?.height]).toEqual([36, 36]);
  const ring = (index: number) => buttons.nth(index).evaluate((el) => getComputedStyle(el).boxShadow);
  const rest = await ring(0);
  await buttons.nth(1).hover();
  const hover = await ring(1);
  const open = await ring(2);
  expect(rest).toBe('none');
  expect(hover).toContain('rgb(207, 196, 245)');
  expect(open).toContain('rgb(113, 95, 175)');
});
