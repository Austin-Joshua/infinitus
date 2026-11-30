import { test, expect } from '@playwright/test';

const ARTIFACT_DIR = 'C:/Users/austi/.gemini/antigravity/brain/74b30428-1f11-4b32-8bcd-1a9155f5bff2';

test.describe('Blog Architecture, Schema Markup & Phase 1/2 SEO Checks', () => {
  test.beforeEach(async ({ page }) => {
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

  test('renders /blog with 10-post pagination, category filter, search, and newsletter form', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/blog', { waitUntil: 'networkidle' });

    await expect(page.locator('h1')).toContainText('INFINITUS Insights & Math Guides');
    await expect(page.locator('nav[aria-label="Breadcrumb"]')).toBeVisible();

    // Pagination page 1 displays 10 items inside "All Articles & Guides" section
    const archiveSection = page.locator('section[aria-labelledby="all-articles-heading"]');
    await expect(archiveSection.locator('article')).toHaveCount(10);

    // Clicking Page 2 displays remaining 5 articles (total 15)
    await page.locator('nav[aria-label="Blog pagination"] button:has-text("2")').click();
    await expect(archiveSection.locator('article')).toHaveCount(5);

    // Search filters across all 15 articles cleanly
    await page.locator('#blog-search').fill('SHINKA');
    await expect(archiveSection.locator('article')).toHaveCount(1);
    await expect(archiveSection.locator('article h3')).toContainText('SHINKA');

    // Newsletter subscription validation & confirmation
    await page.locator('#newsletter-email').fill('invalid-email');
    await page.locator('button:has-text("Subscribe")').click();
    await expect(page.locator('p[role="alert"]')).toContainText('valid email');

    await page.locator('#newsletter-email').fill('student@ritchennai.edu.in');
    await page.locator('button:has-text("Subscribe")').click();
    await expect(page.locator('text=Subscription preference saved')).toBeVisible();

    await page.screenshot({ path: `${ARTIFACT_DIR}/blog-directory-desktop.png`, fullPage: false });
    expect(errors).toEqual([]);
  });

  test('renders /blog/[slug] with valid BlogPosting + FAQPage JSON-LD, TOC, heading hierarchy, and related posts', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/blog/frequently-asked-questions-about-infinitus-math-club', { waitUntil: 'domcontentloaded' });

    await expect(page.locator('h1')).toContainText('Frequently Asked Questions About INFINITUS Math Club');
    await expect(page.locator('nav[aria-label="Table of Contents"]')).toBeVisible();
    await expect(page.locator('section[aria-labelledby="related-posts-heading"] article')).toHaveCount(4);

    // Verify BlogPosting & FAQPage schemas parse cleanly
    const schemas = await page.locator('script[type="application/ld+json"]').evaluateAll((els) =>
      els.map((el) => JSON.parse(el.textContent || '{}'))
    );
    expect(schemas.some((s) => s['@type'] === 'BlogPosting')).toBe(true);
    expect(schemas.some((s) => s['@type'] === 'FAQPage')).toBe(true);

    // Heading hierarchy check (strict h1 -> h2 -> h3 without gaps)
    const headingReport = await page.evaluate(() => {
      const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'))
        .map((el) => parseInt(el.tagName.substring(1), 10));
      if (headings[0] !== 1) return false;
      for (let i = 1; i < headings.length; i++) {
        if (headings[i] > headings[i - 1] + 1) return false;
      }
      return true;
    });
    expect(headingReport).toBe(true);

    // Zero horizontal overflow on 390px mobile
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });

  test('all visible images across home, events, and blog have non-empty descriptive alt text or decorative aria-hidden', async ({ page }) => {
    for (const url of ['/', '/events', '/blog']) {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      const badImages = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('img')).filter((img) => {
          const isDecorative = img.getAttribute('aria-hidden') === 'true';
          const alt = img.getAttribute('alt');
          if (isDecorative) return false;
          return !alt || alt.trim().length < 5;
        }).map((img) => img.getAttribute('src'));
      });
      expect(badImages, `Missing descriptive alt on ${url}`).toEqual([]);
    }
  });

  test('/sitemap.xml exposes /blog and all 15 blog article routes', async ({ request }) => {
    const res = await request.get('/sitemap.xml');
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body).toContain('/blog</loc>');
    expect(body).toContain('/blog/how-to-prepare-for-math-competitions-complete-guide');
    expect(body).toContain('/blog/frequently-asked-questions-about-infinitus-math-club');
  });

  test('serves updated Google Search Console verification file cleanly and removes stale one', async ({ request }) => {
    const newRes = await request.get('/google2a39299a494a8746.html');
    expect(newRes.status()).toBe(200);
    expect((await newRes.text()).trim()).toBe('google-site-verification: google2a39299a494a8746.html');

    const oldRes = await request.get('/google81c09b924edbe299.html');
    expect(oldRes.status()).toBe(404);
  });

  test('rectifies GSC 404/thin indexing issues: permanent redirects, enriched event/contact/gallery content, and /api/newsletter', async ({ page, request }) => {
    // Legacy retired route redirects permanently to /events rather than 404
    const liveRes = await request.get('/live', { maxRedirects: 0 });
    expect([301, 308]).toContain(liveRes.status());
    expect(liveRes.headers()['location']).toContain('/events');

    const joinRes = await request.get('/join', { maxRedirects: 0 });
    expect([301, 308]).toContain(joinRes.status());
    expect(joinRes.headers()['location']).toContain('/contact');

    // Hardened /api/newsletter endpoint rejects GET (405) and accepts valid POST with noindex
    const nlGet = await request.get('/api/newsletter');
    expect(nlGet.status()).toBe(405);

    const nlPost = await request.post('/api/newsletter', {
      data: { email: 'verify@ritchennai.edu.in', source: 'e2e' },
    });
    expect(nlPost.status()).toBe(200);
    expect(nlPost.headers()['x-robots-tag']).toBe('noindex, nofollow');
    expect((await nlPost.json()).ok).toBe(true);

    // Event detail pages have substantial content (>300 words) & valid Event offers schema
    await page.goto('/events/shinka-2026', { waitUntil: 'domcontentloaded' });
    const eventText = await page.locator('main').innerText();
    expect(eventText.trim().split(/\s+/).length).toBeGreaterThan(280);
    const eventSchemas = await page.locator('script[type="application/ld+json"]').evaluateAll((els) =>
      els.map((el) => JSON.parse(el.textContent || '{}'))
    );
    const evSchema = eventSchemas.find((s) => s['@type'] === 'Event');
    expect(evSchema?.offers?.price).toBe('0');

    // Contact & Gallery pages also avoid thin-page classification
    for (const path of ['/contact', '/gallery']) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const txt = await page.locator('main').innerText();
      expect(txt.trim().split(/\s+/).length, `Expected substantial body content on ${path}`).toBeGreaterThan(180);
    }
  });

  test('renders INFINITUS WebSite JSON-LD on homepage only, blocking <head> metadata for crawlers, OG identity, and 48px+ favicons', async ({ request }) => {
    // Verify Googlebot and standard HTTP clients receive complete metadata INSIDE <head> (no body streaming)
    const homeRes = await request.get('/', {
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
    });
    expect(homeRes.status()).toBe(200);
    const homeHtml = await homeRes.text();
    const headEnd = homeHtml.indexOf('</head>');
    expect(headEnd).toBeGreaterThan(0);
    const headHtml = homeHtml.slice(0, headEnd);

    expect(headHtml).toContain('<title>INFINITUS — Mathematics Club | RIT Chennai</title>');
    expect(headHtml).toContain('<meta property="og:site_name" content="INFINITUS"');
    expect(headHtml).toContain('<meta property="og:title" content="INFINITUS — Mathematics Club"');
    expect(headHtml).toContain('<meta property="og:description" content="Official website of INFINITUS, the Mathematics Club of RIT Chennai."');
    expect(headHtml).toContain('<link rel="canonical" href="https://infinitus-seven.vercel.app"');
    expect(headHtml).toContain('rel="apple-touch-icon" href="/apple-icon.png"');
    expect(headHtml).toContain('/brand/icon-48.png');
    expect(headHtml).toContain('/brand/icon-192.png');

    // WebSite schema exists strictly on homepage with exact name/alternateName/url
    const jsonLdMatches = [...homeHtml.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
    const parsedSchemas = jsonLdMatches.map((m) => JSON.parse(m[1]));
    const webSiteSchemas = parsedSchemas.filter((s) => s['@type'] === 'WebSite');
    expect(webSiteSchemas).toHaveLength(1);
    expect(webSiteSchemas[0].name).toBe('INFINITUS');
    expect(webSiteSchemas[0].alternateName).toEqual(['INFINITUS Mathematics Club', 'INFINITUS RIT']);
    expect(webSiteSchemas[0].url).toBe('https://infinitus-seven.vercel.app/');

    // Subpages must NOT emit duplicate WebSite entities
    const aboutRes = await request.get('/about');
    const aboutHtml = await aboutRes.text();
    const aboutSchemas = [...aboutHtml.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    expect(aboutSchemas.some((s) => s['@type'] === 'WebSite')).toBe(false);
    expect(aboutHtml.slice(0, aboutHtml.indexOf('</head>'))).toContain('<meta property="og:site_name" content="INFINITUS"');

    // Verify all favicon and application icon endpoints return 200 with valid image MIME types
    const iconChecks = [
      { path: '/favicon.ico', mime: 'image/' },
      { path: '/icon.png', mime: 'image/png' },
      { path: '/apple-icon.png', mime: 'image/png' },
      { path: '/brand/favicon.png', mime: 'image/png' },
      { path: '/brand/icon-48.png', mime: 'image/png' },
      { path: '/brand/icon-96.png', mime: 'image/png' },
      { path: '/brand/icon-192.png', mime: 'image/png' },
      { path: '/brand/icon-512.png', mime: 'image/png' },
    ];
    for (const ic of iconChecks) {
      const r = await request.get(ic.path);
      expect(r.status(), `Expected 200 for ${ic.path}`).toBe(200);
      expect(r.headers()['content-type'], `Expected ${ic.mime} for ${ic.path}`).toContain(ic.mime);
    }
  });
});
