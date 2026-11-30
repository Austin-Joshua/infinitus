import { test, expect } from '@playwright/test';

test.describe('Hero Math & Alignment Suite', () => {
  test('upper math canvas card and lower stats card have symmetrical matching alignment across mobile viewports', async ({ page }) => {
    const mobileViewports = [
      { name: '359px (small android)', width: 359, height: 600 },
      { name: '375px (iPhone SE)', width: 375, height: 667 },
      { name: '390px (iPhone 14)', width: 390, height: 844 },
      { name: '414px (iPhone Plus)', width: 414, height: 896 },
    ];

    for (const vp of mobileViewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('canvas');
      await page.waitForTimeout(300);

      const upper = await page.locator('div[role="region"][aria-label*="Interactive mathematical"]').boundingBox();
      const lower = await page.locator('dl.card').boundingBox();

      expect(upper).not.toBeNull();
      expect(lower).not.toBeNull();

      // Check left/right alignment matching
      expect(Math.abs(upper.x - lower.x)).toBeLessThanOrEqual(1.0);
      expect(Math.abs(upper.width - lower.width)).toBeLessThanOrEqual(1.0);

      // Check symmetrical centering on screen
      const leftMargin = upper.x;
      const rightMargin = vp.width - (upper.x + upper.width);
      expect(Math.abs(leftMargin - rightMargin)).toBeLessThanOrEqual(1.0);
    }
  });

  test('fourier mode dynamically unrolls and animates actively', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.waitForSelector('canvas');

    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();

    // Verify initial state renders and animates
    await page.waitForTimeout(500);
    const screenshot1 = await canvas.screenshot();

    // Wait for dynamic tracing to advance
    await page.waitForTimeout(600);
    const screenshot2 = await canvas.screenshot();

    // The canvas frames should differ because the epicycles are dynamically unrolling and tracing
    expect(screenshot1.equals(screenshot2)).toBe(false);

    // Take screenshot of mobile hero layout showing both upper card and stats card
    await page.setViewportSize({ width: 390, height: 1100 });
    await page.waitForTimeout(400);
    await page.screenshot({ path: 'test-results/mobile-hero-verified.png', fullPage: false });
  });

  test('no horizontal overflow on 359px mobile screen', async ({ page }) => {
    await page.setViewportSize({ width: 359, height: 600 });
    await page.goto('/');
    await page.waitForSelector('canvas');

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(overflow).toBe(false);
  });
});
