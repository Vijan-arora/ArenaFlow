import { test, expect } from '@playwright/test';

test('all five local shortcuts answer, including mobile accessible seating', async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 720 });
  await page.goto('/assistant');
  await page.locator('.chip').first().waitFor();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await expect(page.locator('.offline-banner')).toBeVisible();
  const expected = ['Gate 4', 'Gate 6', 'section 205', 'Tren Ligero', 'next to each food court'];
  for (const [i, text] of expected.entries()) {
    await page.locator('.chip').nth(i).click();
    const answer = page.locator('.chat-message--assistant').nth(i);
    await expect(answer).toContainText(text);
    await expect(answer).toBeInViewport();
  }
  await page.getByRole('link', { name: 'Operations', exact: true }).click();
  await expect(page.getByText(/No saved snapshot/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/No saved snapshot/)).toBeVisible();
  await context.setOffline(false);
  await expect(page.locator('.density-card')).toHaveCount(8);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.density-card')).toHaveCount(8);
});

test('blocked storage still allows the local guide and retries', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new Error('Storage blocked');
      },
    });
  });
  await page.goto('/assistant');
  await page.locator('.chip').first().click();
  await expect(page.locator('.chat-message--assistant')).toContainText('Gate 4');
  await page.route('**/api/assistant/ask', (r) =>
    r.fulfill({ json: { answer: 'Recovered', language: 'en', cached: false } }),
  );
  await page.getByText('Retry question').click();
  await expect(page.locator('.chat-message--assistant').last()).toContainText('Recovered');
});
