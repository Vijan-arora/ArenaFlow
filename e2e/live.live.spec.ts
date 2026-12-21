import { expect, test } from '@playwright/test';

test.describe('Deployed Live Smoke Test', () => {
  test('should load the homepage and check basic layout elements', async ({ page }) => {
    await page.goto('/');

    // Check main brand logo/link
    const brand = page.locator('.brand');
    await expect(brand).toBeVisible();
    await expect(brand).toContainText('ArenaFlow');

    // Check presence of the two persona entry cards
    await expect(page.locator('text=For fans')).toBeVisible();
    await expect(page.locator('text=For organizers')).toBeVisible();

    // Check main navigation link presence
    await expect(page.locator('nav a:has-text("Fan Assistant")')).toBeVisible();
    await expect(page.locator('nav a:has-text("Operations")')).toBeVisible();
  });
});

test('deployed AI answers both directions and generates a briefing', async ({ page }) => {
  await page.goto('/assistant');
  for (const [index, pattern] of [/gate\s*4/i, /gate\s*6/i].entries()) {
    const pending = page.waitForResponse((r) => r.url().endsWith('/api/assistant/ask'));
    await page.locator('.chip').nth(index).click();
    expect((await pending).status()).toBe(200);
    await expect(page.locator('.chat-message--assistant').nth(index)).toContainText(pattern);
  }
  await page.goto('/operations');
  const response = page.waitForResponse((r) => r.url().endsWith('/api/operations/briefing'));
  await page.getByRole('button', { name: 'Generate AI briefing' }).click();
  expect((await response).status()).toBe(200);
  for (const title of ['TOP RISKS', 'CROWD ACTIONS', 'INCIDENT FOLLOW-UPS', 'SUSTAINABILITY']) {
    await expect(page.locator('.briefing')).toContainText(title);
  }
});
