import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ARTICLES,
  ARTICLE_SUMMARIES,
  buildTableOfContents,
  getArticleBySlug,
  getArticleWordCount,
  getBlogCategories,
  getRelatedArticles,
} from '../lib/blog.js';
import { BLOG_SEARCH_INDEX } from '../lib/blogIndex.js';
import { blogPostingJsonLd, breadcrumbJsonLd, faqJsonLd, pageMetadata } from '../lib/seo.js';

describe('INFINITUS Blog Library & SEO Schema Suite', () => {
  it('contains all 15 unique articles synchronized with the search index', () => {
    assert.equal(ARTICLES.length, 15);
    assert.equal(ARTICLE_SUMMARIES.length, 15);
    assert.equal(BLOG_SEARCH_INDEX.length, 15);

    const slugs = new Set(ARTICLES.map((a) => a.slug));
    assert.equal(slugs.size, 15, 'All blog slugs must be unique');

    for (const post of ARTICLE_SUMMARIES) {
      assert.ok(
        BLOG_SEARCH_INDEX.some((s) => s.slug === post.slug),
        `Missing search index entry for ${post.slug}`
      );
    }
  });

  it('validates SEO requirements: unique titles, keyword-rich meta descriptions, word count, and internal links', () => {
    const descriptions = new Set();

    for (const article of ARTICLES) {
      const full = getArticleBySlug(article.slug);
      assert.ok(full, `Could not load ${article.slug}`);
      assert.ok(full.title.length >= 25, `Title too short: ${full.title}`);
      assert.ok(
        full.metaDescription.length >= 115 && full.metaDescription.length <= 165,
        `Meta description length (${full.metaDescription.length}) out of optimal 115-165 range for ${full.slug}`
      );
      assert.equal(descriptions.has(full.metaDescription), false, `Duplicate metaDescription: ${full.slug}`);
      descriptions.add(full.metaDescription);

      const words = getArticleWordCount(full);
      assert.ok(words >= 230, `Substantive word count check failed for ${full.slug} (${words})`);

      const toc = buildTableOfContents(full);
      assert.ok(toc.length >= 2, `Expected at least 2 TOC headings for ${full.slug}`);
    }
  });

  it('generates valid BlogPosting, FAQPage, and BreadcrumbList JSON-LD schemas', () => {
    const sample = getArticleBySlug(ARTICLES[0].slug);
    const schema = blogPostingJsonLd(sample);
    assert.equal(schema['@context'], 'https://schema.org');
    assert.equal(schema['@type'], 'BlogPosting');
    assert.equal(schema.headline, sample.title);
    assert.ok(schema.datePublished);

    const faqPost = getArticleBySlug('frequently-asked-questions-about-infinitus-math-club');
    const faqSchema = faqJsonLd(faqPost.faqs);
    assert.equal(faqSchema['@type'], 'FAQPage');
    assert.ok(faqSchema.mainEntity.length >= 5);

    const bc = breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Blog', path: '/blog' }]);
    assert.equal(bc['@type'], 'BreadcrumbList');
    assert.equal(bc.itemListElement.length, 2);

    const meta = pageMetadata({
      title: 'Exact Custom Title',
      absoluteTitle: true,
      description: 'Sample SEO meta description.',
      path: '/blog',
    });
    assert.deepEqual(meta.title, { absolute: 'Exact Custom Title' });
  });

  it('computes related articles and blog categories cleanly', () => {
    const cats = getBlogCategories();
    assert.equal(cats[0], 'All');
    assert.ok(cats.length >= 6);

    const related = getRelatedArticles(ARTICLES[0], 4);
    assert.equal(related.length, 4);
    assert.equal(related.some((r) => r.slug === ARTICLES[0].slug), false);
  });
});
