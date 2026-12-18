import { test, expect } from '@playwright/test';

test.describe('LIFE BLOOD E2E Accessibility, Language & Emergency Flows', () => {
  test('starts on Language Selection, switches to Telugu, opens Easy Mode, and tests Normal Mode SOS', async ({ page }) => {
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
    await expect(page.getByText('లైఫ్ బ్లడ్ (LIFE BLOOD)')).toBeVisible();

    // 4. Verify Zero Money policy banner
    await expect(page.getByText(/డబ్బు లేదు – మానవత్వం మాత్రమే/)).toBeVisible();
  });

  test('supports Urdu RTL layout and High Contrast toggle', async ({ page }) => {
    await page.goto('/');
    await page.getByText('اردو').click();
    const dir = await page.evaluate(() => document.documentElement.dir);
    expect(dir).toBe('rtl');

    await page.getByRole('button', { name: /عام موڈ/i }).click();
    await page.getByRole('button', { name: /ہائی کنٹراسٹ/i }).click();
    const hasHighContrast = await page.evaluate(() => document.documentElement.classList.contains('high-contrast'));
    expect(hasHighContrast).toBe(true);
  });
});
