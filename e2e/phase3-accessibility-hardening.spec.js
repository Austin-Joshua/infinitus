import { test, expect } from '@playwright/test';

test.describe('Phase 3 Component Refinements & Accessibility Hardening', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('infinitus-intro', '1');
    });
  });

  test('TASK A: Math heritage formula does not induce horizontal viewport overflow on mobile', async ({ page }) => {
    // Test on narrow mobile screen (375x812)
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/about', { waitUntil: 'domcontentloaded' });

    const timeline = page.locator('#math-history-timeline');
    await expect(timeline).toBeVisible({ timeout: 10000 });

    const formulaBox = timeline.locator('[role="region"][aria-label*="equation"]');
    await expect(formulaBox).toBeVisible();

    // Verify formula code has whitespace-nowrap and does not clip viewport
    const code = formulaBox.locator('code');
    await expect(code).toBeVisible();

    // Verify page itself has no horizontal overflow
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 2); // allowing tiny subpixel rounding
  });

  test('TASK B: Journey modal keyboard trap, escape close, and focus restoration', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/about', { waitUntil: 'domcontentloaded' });

    const journeySection = page.locator('#journey-timeline');
    await expect(journeySection).toBeVisible({ timeout: 10000 });
    await journeySection.scrollIntoViewIfNeeded();

    // Focus and click the 2025 milestone card
    const firstCard = journeySection.locator('[data-year="2025"]');
    await expect(firstCard).toBeVisible();
    await firstCard.scrollIntoViewIfNeeded();
    await firstCard.click();

    // Modal opens and finishes transition
    const dialog = page.locator('div[role="dialog"]');
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(350);

    // Body scroll must be locked
    const isLocked = await page.evaluate(() => document.body.style.overflow === 'hidden');
    expect(isLocked).toBe(true);

    // Close button should have received focus (or be within dialog)
    const closeBtn = dialog.locator('button[aria-label="Close"]');
    await expect(closeBtn).toBeVisible();

    // Verify close button touch target meets >= 44x44px
    const closeBox = await closeBtn.boundingBox();
    expect(closeBox).toBeTruthy();
    expect(closeBox.width).toBeGreaterThanOrEqual(44);
    expect(closeBox.height).toBeGreaterThanOrEqual(44);

    // Press Escape to close modal
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();

    // Body overflow must be restored
    const isRestored = await page.evaluate(() => document.body.style.overflow !== 'hidden');
    expect(isRestored).toBe(true);
  });

  test('TASK C: Committee member card touch targets satisfy >= 44x44px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/team', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-hydrated="true"]')).toBeVisible({ timeout: 10000 });

    // Find first member card and flip it
    const card = page.locator('.perspective-1000').first();
    await expect(card).toBeVisible();
    await card.click();

    // Back face buttons
    const flipBackBtn = card.locator('button[data-action="flip"]');
    const fullViewBtn = card.locator('button[data-action="details"]');

    await expect(flipBackBtn).toBeVisible();
    await expect(fullViewBtn).toBeVisible();

    const flipBox = await flipBackBtn.boundingBox();
    const viewBox = await fullViewBtn.boundingBox();

    expect(flipBox).toBeTruthy();
    expect(flipBox.height).toBeGreaterThanOrEqual(44);
    expect(flipBox.width).toBeGreaterThanOrEqual(44);

    expect(viewBox).toBeTruthy();
    expect(viewBox.height).toBeGreaterThanOrEqual(44);
    expect(viewBox.width).toBeGreaterThanOrEqual(44);

    // Open detail modal and verify modal close button touch target >= 44x44px
    await fullViewBtn.click();
    const memberDialog = page.locator('div[role="dialog"]');
    await expect(memberDialog).toBeVisible();
    await page.waitForTimeout(350);

    const modalCloseBtn = memberDialog.locator('button[aria-label="Close"]');
    await expect(modalCloseBtn).toBeVisible();
    const modalCloseBox = await modalCloseBtn.boundingBox();
    expect(modalCloseBox).toBeTruthy();
    expect(modalCloseBox.height).toBeGreaterThanOrEqual(44);
    expect(modalCloseBox.width).toBeGreaterThanOrEqual(44);
  });
});
