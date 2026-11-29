import { test, expect } from '@playwright/test';

test.describe('In-Page Navigation Anchors (Phase 2)', () => {
  test('verifies all in-page navigation anchors exist and are scrollable on /about', async ({ page }) => {
    await page.goto('/about', { waitUntil: 'domcontentloaded' });

    // 1. #mission anchor
    const mission = page.locator('#mission');
    await expect(mission).toBeVisible();

    // 2. #pillars anchor
    const pillars = page.locator('#pillars');
    await expect(pillars).toBeVisible();

    // 3. #heritage anchor
    const heritage = page.locator('#heritage');
    await expect(heritage).toBeAttached();

    // 4. #journey anchor
    const journey = page.locator('#journey');
    await expect(journey).toBeAttached();

    // Test hash navigation to #heritage
    await page.goto('/about#heritage');
    await page.waitForTimeout(300);
    const timeline = page.locator('#math-history-timeline');
    await expect(timeline).toBeVisible();

    // Test hash navigation to #journey
    await page.goto('/about#journey');
    await page.waitForTimeout(300);
    const journeyTimeline = page.locator('#journey-timeline');
    await expect(journeyTimeline).toBeVisible();
  });

  test('verifies all in-page navigation anchors exist and are scrollable on /events', async ({ page }) => {
    await page.goto('/events', { waitUntil: 'domcontentloaded' });

    // 1. #featured anchor
    const featured = page.locator('#featured');
    await expect(featured).toBeVisible();

    // 2. #knowledge-graph anchor
    const knowledgeGraph = page.locator('#knowledge-graph');
    await expect(knowledgeGraph).toBeVisible();

    // 3. #archive anchor
    const archive = page.locator('#archive');
    await expect(archive).toBeVisible();

    // Test hash navigation to #archive
    await page.goto('/events#archive');
    await page.waitForTimeout(300);
    await expect(archive).toBeVisible();
  });
});
