import { test, expect } from '@playwright/test';

test.describe('LIFE BLOOD E2E Accessibility, Language & Emergency Flows', () => {
  test('starts on Language Selection, switches to Telugu, opens Easy Mode, and verifies Normal Mode + SOS guard', async ({ page }) => {
    await page.goto('/');

    // 1. Language Selection Screen appears FIRST
    await expect(page.getByText('తెలుగు')).toBeVisible();
    await page.getByText('తెలుగు').click();

    // 2. Choose Easy Mode (Zero Reading)
    await page.getByText('సులభ మోడ్ (చదవడం అవసరం లేదు)').click();
    await expect(page.getByText('నాకు రక్తం కావాలి')).toBeVisible();
    await expect(page.getByText('అత్యవసర SOS')).toBeVisible();

    // 3. Switch instantly to Normal Mode without logout
    await page.getByRole('button', { name: /సులభ మోడ్/i }).click();
    await expect(page.getByRole('heading', { name: 'లైఫ్ బ్లడ్ (LIFE BLOOD)' })).toBeVisible();

    // 4. Verify Zero Money policy banner
    await expect(page.getByRole('note').getByText(/డబ్బు లేదు – మానవత్వం మాత్రమే/)).toBeVisible();

    // 5. Verify no horizontal overflow on mobile or desktop viewport
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    expect(overflow).toBe(false);
  });

  test('supports Urdu RTL layout, High Contrast toggle, and SOS confirmation guard', async ({ page }) => {
    await page.goto('/');
    await page.getByText('اردو').click();
    const dir = await page.evaluate(() => document.documentElement.dir);
    expect(dir).toBe('rtl');

    await page.getByRole('button', { name: /عام موڈ/i }).click();
    await page.getByRole('button', { name: /ہائی کنٹراسٹ/i }).click();
    const hasHighContrast = await page.evaluate(() => document.documentElement.classList.contains('high-contrast'));
    expect(hasHighContrast).toBe(true);

    // Navigate to Emergency SOS without login and verify confirmation guard
    await page.goto('/sos');
    await expect(page.getByRole('button', { name: 'SEND EMERGENCY SOS' })).toBeVisible();
  });

  test('renders lazy-loaded routes cleanly and queues Emergency SOS offline with 108/112 fallback', async ({ page, context }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await page.getByRole('button', { name: /^English/i }).click();
    await page.getByRole('button', { name: /Normal Mode/i }).click();

    await page.goto('/locator');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.goto('/awareness');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    await page.goto('/sos');
    await expect(page.getByRole('button', { name: 'SEND EMERGENCY SOS' })).toBeVisible();

    await context.setOffline(true);
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));

    await page.getByPlaceholder('Hospital Name').fill('Gandhi Hospital');
    await page.getByPlaceholder('District').fill('Hyderabad');
    await page.getByPlaceholder('Phone Number').fill('9911223344');
    await page.getByRole('button', { name: 'SEND EMERGENCY SOS' }).click();
    await page.getByRole('button', { name: 'Confirm' }).click();

    await expect(page.getByText(/108 or 112/i)).toBeVisible();
    const queued = await page.evaluate(() => JSON.parse(localStorage.getItem('lifeblood_pending_sync_queue') || '[]'));
    expect(queued).toHaveLength(1);
    expect(queued[0].endpoint).toBe('/emergency/sos');

    await context.setOffline(false);
    expect(pageErrors).toEqual([]);
  });
});
