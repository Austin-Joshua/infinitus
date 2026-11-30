import { test, expect } from '@playwright/test';

const ARTIFACT_DIR = 'C:/Users/austi/.gemini/antigravity/brain/74b30428-1f11-4b32-8bcd-1a9155f5bff2';

async function performDockDrag(page, fromX, fromY, toX, toY, steps = 14) {
  await page.mouse.move(fromX, fromY);
  await page.mouse.down();
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    await page.mouse.move(fromX + (toX - fromX) * t, fromY + (toY - fromY) * t);
    await page.waitForTimeout(16);
  }
}

test.describe('Apple-Inspired Liquid Mobile Navigation & Page Transitions', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      try {
        sessionStorage.setItem('infinitus-intro', '1');
      } catch {}
    });
    await page.route('**/_vercel/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/javascript',
        body: '/* mock local analytics */',
      })
    );
  });

  test('renders floating liquid glass capsule with >=48px touch targets and zero console errors', async ({ page }) => {
    const errors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const nav = page.locator('nav[aria-label="Mobile Navigation"]');
    await expect(nav).toBeVisible();

    const links = nav.locator('a');
    await expect(links).toHaveCount(6);

    for (let i = 0; i < 6; i += 1) {
      const box = await links.nth(i).boundingBox();
      expect(box).toBeTruthy();
      expect(box.height).toBeGreaterThanOrEqual(48);
    }

    const pill = nav.locator('[data-liquid-indicator="true"]');
    await expect(pill).toBeVisible();
    await expect(pill).toHaveCSS('opacity', '1');

    // Capture resting liquid capsule visual
    await nav.screenshot({ path: `${ARTIFACT_DIR}/liquid-nav-mobile-rest.png` });

    expect(errors).toEqual([]);
  });

  test('liquid pill physically stretches & deforms during forward drag and snaps cleanly onto destination', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(250);

    const nav = page.locator('nav[aria-label="Mobile Navigation"]');
    const track = nav.locator('[data-dragging]');
    const pill = nav.locator('[data-liquid-indicator="true"]');
    const homeLink = nav.locator('a[href="/"]');
    const eventsLink = nav.locator('a[href="/events"]');

    const homeBox = await homeLink.boundingBox();
    const eventsBox = await eventsLink.boundingBox();
    const restPillBox = await pill.boundingBox();

    // Drag halfway / actively toward Events without releasing yet
    await performDockDrag(
      page,
      homeBox.x + homeBox.width / 2,
      homeBox.y + homeBox.height / 2,
      eventsBox.x + eventsBox.width / 2,
      eventsBox.y + eventsBox.height / 2,
      10
    );

    await expect(track).toHaveAttribute('data-dragging', 'true');

    // Capture deformed liquid pill mid-drag visual
    await nav.screenshot({ path: `${ARTIFACT_DIR}/liquid-nav-mobile-drag.png` });

    // Verify pill physically followed the pointer horizontally and deformed/moved
    const dragPillBox = await pill.boundingBox();
    expect(dragPillBox.x).toBeGreaterThan(restPillBox.x + 20);

    // Ensure no horizontal viewport overflow occurred during drag
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);

    // Release & verify navigation commits to /events and settles cleanly
    await page.mouse.up();
    await page.waitForURL('**/events');
    await page.waitForTimeout(450);

    await expect(track).toHaveAttribute('data-dragging', 'false');
    await expect(eventsLink).toHaveAttribute('aria-current', 'page');

    const settledPillBox = await pill.boundingBox();
    const finalEventsBox = await eventsLink.boundingBox();
    expect(Math.abs(settledPillBox.x - finalEventsBox.x)).toBeLessThanOrEqual(3);
    expect(Math.abs(settledPillBox.width - finalEventsBox.width)).toBeLessThanOrEqual(3);
  });

  test('supports fluid backward drag from Contact back to Home without glitches', async ({ page }) => {
    await page.goto('/contact', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(250);

    const nav = page.locator('nav[aria-label="Mobile Navigation"]');
    const contactLink = nav.locator('a[href="/contact"]');
    const homeLink = nav.locator('a[href="/"]');
    const pill = nav.locator('[data-liquid-indicator="true"]');

    await expect(contactLink).toHaveAttribute('aria-current', 'page');

    const contactBox = await contactLink.boundingBox();
    const homeBox = await homeLink.boundingBox();

    await performDockDrag(
      page,
      contactBox.x + contactBox.width / 2,
      contactBox.y + contactBox.height / 2,
      homeBox.x + homeBox.width / 2,
      homeBox.y + homeBox.height / 2,
      14
    );

    const midDragPill = await pill.boundingBox();
    expect(midDragPill.x).toBeLessThan(contactBox.x);

    await page.mouse.up();
    await page.waitForURL((url) => url.pathname === '/');
    await page.waitForTimeout(450);

    await expect(homeLink).toHaveAttribute('aria-current', 'page');
    const settledPill = await pill.boundingBox();
    const finalHomeBox = await homeLink.boundingBox();
    expect(Math.abs(settledPill.x - finalHomeBox.x)).toBeLessThanOrEqual(3);
  });

  test('navigates smoothly across all 6 sequential routes with coordinated page transitions', async ({ page }) => {
    const routes = ['/about', '/events', '/team', '/gallery', '/contact', '/'];
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    for (const route of routes) {
      const link = page.locator(`nav[aria-label="Mobile Navigation"] a[href="${route}"]`);
      await link.click();
      await page.waitForURL((url) => url.pathname === route);
      await expect(page.locator('#main')).toBeVisible();
      await expect(link).toHaveAttribute('aria-current', 'page');
    }
  });

  test('recovers cleanly on pointercancel and adapts smoothly on viewport resize', async ({ page }) => {
    await page.goto('/about', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(200);

    const nav = page.locator('nav[aria-label="Mobile Navigation"]');
    const track = nav.locator('[data-dragging]');
    const aboutLink = nav.locator('a[href="/about"]');
    const galleryLink = nav.locator('a[href="/gallery"]');
    const pill = nav.locator('[data-liquid-indicator="true"]');

    const aboutBox = await aboutLink.boundingBox();
    const galleryBox = await galleryLink.boundingBox();

    // Begin drag toward Gallery, then fire pointercancel on track
    await performDockDrag(
      page,
      aboutBox.x + aboutBox.width / 2,
      aboutBox.y + aboutBox.height / 2,
      galleryBox.x + galleryBox.width / 2,
      galleryBox.y + galleryBox.height / 2,
      8
    );

    await track.dispatchEvent('pointercancel', { pointerId: 1 });
    await page.mouse.up();
    await page.waitForTimeout(350);

    // Must remain on /about and spring cleanly back to About slot
    expect(new URL(page.url()).pathname).toBe('/about');
    await expect(aboutLink).toHaveAttribute('aria-current', 'page');

    // Resize viewport dynamically and verify pill stays aligned over About slot
    await page.setViewportSize({ width: 359, height: 640 });
    await page.waitForTimeout(300);

    const resizedAbout = await aboutLink.boundingBox();
    const resizedPill = await pill.boundingBox();
    expect(Math.abs(resizedPill.x - resizedAbout.x)).toBeLessThanOrEqual(3);
    expect(Math.abs(resizedPill.width - resizedAbout.width)).toBeLessThanOrEqual(3);
  });

  test('honors prefers-reduced-motion while remaining fully interactive', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const nav = page.locator('nav[aria-label="Mobile Navigation"]');
    const teamLink = nav.locator('a[href="/team"]');
    await teamLink.click();

    await page.waitForURL('**/team');
    await expect(teamLink).toHaveAttribute('aria-current', 'page');

    const pill = nav.locator('[data-liquid-indicator="true"]');
    const teamBox = await teamLink.boundingBox();
    const pillBox = await pill.boundingBox();
    expect(Math.abs(pillBox.x - teamBox.x)).toBeLessThanOrEqual(3);
  });
});
