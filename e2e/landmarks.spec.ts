import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
for (const path of ['/', '/accessibility']) {
  test('landmarks and accessibility for ' + path, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('#main-content')).toHaveCount(1);
    await expect(page.locator('main')).toHaveCount(1);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
  });
}
