import { test, expect } from '@playwright/test';

const ARTIFACT_DIR = 'C:/Users/austi/.gemini/antigravity/brain/74b30428-1f11-4b32-8bcd-1a9155f5bff2';

/**
 * Configure page state for deterministic visual regression capture:
 * - Bypasses intro curtain via sessionStorage
 * - Sets light (Paper) or dark (Ink) theme via localStorage
 * - Sets viewport and reduced-motion media emulation
 * - Injects CSS overrides to freeze animations and eliminate flakiness
 */
async function setupPage(page, { width, height, theme = 'dark' }) {
  await page.setViewportSize({ width, height });

  await page.addInitScript((themeVal) => {
    sessionStorage.setItem('infinitus-intro', '1');
    localStorage.setItem('infinitus-theme', themeVal);
  }, theme);

  await page.emulateMedia({ reducedMotion: 'reduce' });

  // Intercept analytics routes to avoid noisy console warnings
  await page.route('**/_vercel/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: '/* mock local analytics */',
    })
  );
}

/**
 * Wait for font loading and freeze CSS transitions/animations
 */
async function stabilizeForSnapshot(page, targetTheme = 'dark') {
  await page.waitForLoadState('domcontentloaded');
  await page.evaluate((themeVal) => {
    document.documentElement.classList.toggle('dark', themeVal === 'dark');
    return document.fonts ? document.fonts.ready : Promise.resolve();
  }, targetTheme);

  // Freeze animations and transitions
  await page.addStyleTag({
    content: `
      *, *::before, *::after {
        animation-duration: 0.001s !important;
        animation-delay: 0s !important;
        transition-duration: 0.001s !important;
      }
    `,
  });

  await page.waitForTimeout(300);
}

test.describe('Automated Visual Regression Suite (Phase 4 Workstream C)', () => {
  // --------------------------------------------------------------------------
  // Checkpoint 1: Home Hero & Mathematical Simulation
  // --------------------------------------------------------------------------
  test('Checkpoint 1: Home hero & Fourier lemniscate simulation (Desktop Dark)', async ({ page }) => {
    await setupPage(page, { width: 1280, height: 800, theme: 'dark' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await stabilizeForSnapshot(page, 'dark');

    const visualizer = page.locator('div[role="region"][aria-label*="mathematical visualizer"]').first();
    await expect(visualizer).toBeVisible({ timeout: 10000 });

    const fourierTab = visualizer.getByRole('tab', { name: 'Fourier (∞)' });
    await expect(fourierTab).toHaveAttribute('aria-selected', 'true');
    await expect(visualizer).toContainText('Tracing Lemniscate');

    const heroSection = page.locator('section').first();
    await heroSection.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-hero-math-desktop-dark.png`,
    });
  });

  test('Checkpoint 1: Home hero & Fourier lemniscate simulation (Desktop Light)', async ({ page }) => {
    await setupPage(page, { width: 1280, height: 800, theme: 'light' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await stabilizeForSnapshot(page, 'light');

    const visualizer = page.locator('div[role="region"][aria-label*="mathematical visualizer"]').first();
    await expect(visualizer).toBeVisible({ timeout: 10000 });

    const heroSection = page.locator('section').first();
    await heroSection.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-hero-math-desktop-light.png`,
    });
  });

  test('Checkpoint 1: Home hero & mathematical simulation (Mobile 390x844)', async ({ page }) => {
    await setupPage(page, { width: 390, height: 844, theme: 'dark' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await stabilizeForSnapshot(page, 'dark');

    const visualizer = page.locator('div[role="region"][aria-label*="mathematical visualizer"]').first();
    await expect(visualizer).toBeVisible({ timeout: 10000 });

    await page.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-hero-math-mobile-390.png`,
    });
  });

  // --------------------------------------------------------------------------
  // Checkpoint 2: About Mission & Mathematical Heritage Timeline
  // --------------------------------------------------------------------------
  test('Checkpoint 2: About mathematical heritage timeline (Desktop Dark)', async ({ page }) => {
    await setupPage(page, { width: 1280, height: 800, theme: 'dark' });
    await page.goto('/about', { waitUntil: 'domcontentloaded' });
    await stabilizeForSnapshot(page, 'dark');

    const timeline = page.locator('#math-history-timeline');
    await expect(timeline).toBeVisible({ timeout: 10000 });
    await timeline.scrollIntoViewIfNeeded();

    const activeCard = page.locator('[data-testid="math-history-active-card"]');
    await expect(activeCard).toBeVisible();

    await timeline.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-about-timeline-desktop-dark.png`,
    });
  });

  test('Checkpoint 2: About mathematical heritage timeline (Desktop Light)', async ({ page }) => {
    await setupPage(page, { width: 1280, height: 800, theme: 'light' });
    await page.goto('/about', { waitUntil: 'domcontentloaded' });
    await stabilizeForSnapshot(page, 'light');

    const timeline = page.locator('#math-history-timeline');
    await expect(timeline).toBeVisible({ timeout: 10000 });
    await timeline.scrollIntoViewIfNeeded();

    await timeline.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-about-timeline-desktop-light.png`,
    });
  });

  test('Checkpoint 2: About mathematical heritage timeline (Mobile 375x812)', async ({ page }) => {
    await setupPage(page, { width: 375, height: 812, theme: 'light' });
    await page.goto('/about', { waitUntil: 'domcontentloaded' });
    await stabilizeForSnapshot(page, 'light');

    const timeline = page.locator('#math-history-timeline');
    await expect(timeline).toBeVisible({ timeout: 10000 });
    await timeline.scrollIntoViewIfNeeded();

    const activeCard = page.locator('[data-testid="math-history-active-card"]');
    await expect(activeCard).toBeVisible();

    await activeCard.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-about-timeline-mobile-375.png`,
    });
  });

  // --------------------------------------------------------------------------
  // Checkpoint 3: Events Featured Slider & Cards
  // --------------------------------------------------------------------------
  test('Checkpoint 3: Events featured slider & cards (Desktop Dark & Light)', async ({ page }) => {
    await setupPage(page, { width: 1280, height: 800, theme: 'dark' });
    await page.goto('/events', { waitUntil: 'domcontentloaded' });
    await stabilizeForSnapshot(page, 'dark');

    const featuredSection = page.locator('#featured');
    await expect(featuredSection).toBeVisible({ timeout: 10000 });
    await featuredSection.scrollIntoViewIfNeeded();

    await featuredSection.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-events-slider-desktop-dark.png`,
    });

    // Toggle to Light
    await page.evaluate(() => {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('infinitus-theme', 'light');
    });
    await page.waitForTimeout(200);

    await featuredSection.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-events-slider-desktop-light.png`,
    });
  });

  test('Checkpoint 3: Events featured slider (Mobile 390x844)', async ({ page }) => {
    await setupPage(page, { width: 390, height: 844, theme: 'dark' });
    await page.goto('/events', { waitUntil: 'domcontentloaded' });
    await stabilizeForSnapshot(page, 'dark');

    const featuredSection = page.locator('#featured');
    await expect(featuredSection).toBeVisible({ timeout: 10000 });
    await featuredSection.scrollIntoViewIfNeeded();

    await featuredSection.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-events-slider-mobile-390.png`,
    });
  });

  // --------------------------------------------------------------------------
  // Checkpoint 4: Events Knowledge Graph Section
  // --------------------------------------------------------------------------
  test('Checkpoint 4: Events knowledge graph (Desktop Dark & Light)', async ({ page }) => {
    await setupPage(page, { width: 1280, height: 800, theme: 'dark' });
    await page.goto('/events', { waitUntil: 'domcontentloaded' });
    await stabilizeForSnapshot(page, 'dark');

    const graphRegion = page.locator('div[role="region"][aria-label*="Knowledge Graph"]');
    await expect(graphRegion).toBeVisible({ timeout: 10000 });
    await graphRegion.scrollIntoViewIfNeeded();

    // Verify canvas rendered
    await expect(graphRegion.locator('canvas')).toBeVisible();

    await graphRegion.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-knowledge-graph-desktop-dark.png`,
    });

    // Toggle to Light
    await page.evaluate(() => {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('infinitus-theme', 'light');
    });
    await page.waitForTimeout(200);

    await graphRegion.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-knowledge-graph-desktop-light.png`,
    });
  });

  // --------------------------------------------------------------------------
  // Checkpoint 5: Team Member Cards
  // --------------------------------------------------------------------------
  test('Checkpoint 5: Team member cards (Desktop & Mobile)', async ({ page }) => {
    await setupPage(page, { width: 1280, height: 800, theme: 'dark' });
    await page.goto('/team', { waitUntil: 'domcontentloaded' });
    await stabilizeForSnapshot(page, 'dark');

    const teamCards = page.locator('.perspective-1000');
    await expect(teamCards.first()).toBeVisible({ timeout: 10000 });

    const teamSection = page.locator('section').first();
    await teamSection.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-team-cards-desktop-dark.png`,
    });

    // Light mode
    await page.evaluate(() => {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('infinitus-theme', 'light');
    });
    await page.waitForTimeout(200);

    await teamSection.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-team-cards-desktop-light.png`,
    });

    // Mobile viewport
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => document.documentElement.classList.add('dark'));
    await page.waitForTimeout(200);

    await page.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-team-cards-mobile-390.png`,
    });
  });

  // --------------------------------------------------------------------------
  // Checkpoint 6: Member Detail Modal Accessibility & Fit
  // --------------------------------------------------------------------------
  test('Checkpoint 6: Member detail modal (Desktop Dark)', async ({ page }) => {
    await setupPage(page, { width: 1280, height: 800, theme: 'dark' });
    await page.goto('/team', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-hydrated="true"]')).toBeVisible({ timeout: 10000 });
    await stabilizeForSnapshot(page, 'dark');

    const card = page.locator('.perspective-1000').first();
    await expect(card).toBeVisible();
    await card.click();

    const fullViewBtn = card.locator('button[data-action="details"]');
    await expect(fullViewBtn).toBeVisible();
    await fullViewBtn.click();

    const dialog = page.locator('div[role="dialog"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(350);

    await expect(dialog).toContainText(/role responsibilities/i);

    await dialog.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-member-modal-desktop-dark.png`,
    });
  });

  test('Checkpoint 6: Member detail modal (Mobile 390x844)', async ({ page }) => {
    await setupPage(page, { width: 390, height: 844, theme: 'dark' });
    await page.goto('/team', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-hydrated="true"]')).toBeVisible({ timeout: 10000 });
    await stabilizeForSnapshot(page, 'dark');

    const mobileCard = page.locator('.perspective-1000').first();
    await expect(mobileCard).toBeVisible();
    await mobileCard.click();

    const mobileFullBtn = mobileCard.locator('button[data-action="details"]');
    await expect(mobileFullBtn).toBeVisible();
    await mobileFullBtn.click();

    const dialog = page.locator('div[role="dialog"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(350);

    // Verify close button is visible and within bounds
    const closeBtn = dialog.locator('button:has-text("Close")');
    await expect(closeBtn).toBeVisible();
    const closeBox = await closeBtn.boundingBox();
    expect(closeBox.y + closeBox.height).toBeLessThanOrEqual(844);

    await page.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-member-modal-mobile-390.png`,
    });
  });

  // --------------------------------------------------------------------------
  // Checkpoint 7: Four-Year Journey Retrospective Modal
  // --------------------------------------------------------------------------
  test('Checkpoint 7: Four-year journey retrospective modal (Desktop)', async ({ page }) => {
    await setupPage(page, { width: 1280, height: 800, theme: 'dark' });
    await page.goto('/about', { waitUntil: 'domcontentloaded' });
    await stabilizeForSnapshot(page, 'dark');

    const journeySection = page.locator('#journey-timeline').first();
    await expect(journeySection).toBeVisible({ timeout: 10000 });
    await journeySection.scrollIntoViewIfNeeded();

    const milestone2025 = journeySection.locator('[data-year="2025"]');
    await expect(milestone2025).toBeVisible();
    await milestone2025.click();

    const journeyDialog = page.locator('div[role="dialog"]');
    await expect(journeyDialog).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(350);

    await expect(journeyDialog).toContainText('2025');
    await expect(journeyDialog).toContainText('Growing louder & Flagship');

    await journeyDialog.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-journey-modal-desktop-dark.png`,
    });
  });

  test('Checkpoint 7: Four-year journey retrospective modal (Mobile 390x844)', async ({ page }) => {
    await setupPage(page, { width: 390, height: 844, theme: 'dark' });
    await page.goto('/about', { waitUntil: 'domcontentloaded' });
    await stabilizeForSnapshot(page, 'dark');

    const journeySection = page.locator('#journey-timeline').first();
    await expect(journeySection).toBeVisible({ timeout: 10000 });
    await journeySection.scrollIntoViewIfNeeded();

    const mobileMilestone = journeySection.locator('[data-year="2025"]');
    await mobileMilestone.scrollIntoViewIfNeeded();
    await mobileMilestone.click();

    const journeyDialog = page.locator('div[role="dialog"]');
    await expect(journeyDialog).toBeVisible({ timeout: 5000 });
    await page.waitForTimeout(350);

    await page.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-journey-modal-mobile-390.png`,
    });
  });

  // --------------------------------------------------------------------------
  // Checkpoint 8: Mobile Bottom Navigation Bar (Paper & Ink)
  // --------------------------------------------------------------------------
  test('Checkpoint 8: Mobile bottom navigation bar (375x812 Paper & Ink)', async ({ page }) => {
    // 1. Mobile 375x812 Light (Paper)
    await setupPage(page, { width: 375, height: 812, theme: 'light' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await stabilizeForSnapshot(page, 'light');

    const bottomNav = page.locator('nav[data-mobile-nav="true"]');
    await expect(bottomNav).toBeVisible({ timeout: 10000 });

    // Verify all 5 mobile tabs exist
    await expect(bottomNav.getByRole('link', { name: 'Home' })).toBeVisible();
    await expect(bottomNav.getByRole('link', { name: 'About' })).toBeVisible();
    await expect(bottomNav.getByRole('link', { name: 'Events' })).toBeVisible();
    await expect(bottomNav.getByRole('link', { name: 'Gallery' })).toBeVisible();
    await expect(bottomNav.getByRole('link', { name: 'Team' })).toBeVisible();

    await bottomNav.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-mobile-nav-375-light.png`,
    });

    // 2. Mobile 375x812 Dark (Ink)
    await page.evaluate(() => {
      document.documentElement.classList.add('dark');
      localStorage.setItem('infinitus-theme', 'dark');
    });
    await page.waitForTimeout(200);

    await bottomNav.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-mobile-nav-375-dark.png`,
    });

    // 3. Mobile 390x844 Dark (Ink)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(200);

    await bottomNav.screenshot({
      path: `${ARTIFACT_DIR}/phase4-vr-mobile-nav-390-dark.png`,
    });
  });
});
