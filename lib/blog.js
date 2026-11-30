import { BLOG_PART_1 } from './blogArticlesPart1.js';
import { BLOG_PART_2 } from './blogArticlesPart2.js';

export const ARTICLES = [...BLOG_PART_1, ...BLOG_PART_2];

/**
 * Calculate total word count of an article across headings, paragraphs, bullets, and FAQs.
 */
export function getArticleWordCount(article) {
  if (!article) return 0;
  const parts = [article.title, article.excerpt];

  for (const sec of article.sections || []) {
    if (sec.heading) parts.push(sec.heading);
    if (Array.isArray(sec.paragraphs)) parts.push(...sec.paragraphs);
    if (Array.isArray(sec.bullets)) parts.push(...sec.bullets);
    if (sec.callout) parts.push(sec.callout);
    for (const sub of sec.subsections || []) {
      if (sub.heading) parts.push(sub.heading);
      if (Array.isArray(sub.paragraphs)) parts.push(...sub.paragraphs);
    }
  }

  for (const faq of article.faqs || []) {
    parts.push(faq.question, faq.answer);
  }

  return parts
    .filter(Boolean)
    .join(' ')
    .trim()
    .split(/\s+/).length;
}

/**
 * Slim summary view used inside Client Components (keeps client JS minimal and within bundle budgets).
 */
export const ARTICLE_SUMMARIES = ARTICLES.map((article) => ({
  slug: article.slug,
  title: article.title,
  excerpt: article.excerpt,
  category: article.category,
  keyword: article.keyword,
  tags: article.tags,
  publishedAt: article.publishedAt,
  readMinutes: article.readMinutes,
  featured: Boolean(article.featured),
  author: {
    name: article.author?.name || 'INFINITUS Team',
    role: article.author?.role || 'Contributors',
  },
  coverImage: article.coverImage,
  coverAlt: article.coverAlt,
}));

export function getBlogCategories() {
  return ['All', ...new Set(ARTICLES.map((a) => a.category))];
}

export function getArticleBySlug(slug) {
  const found = ARTICLES.find((a) => a.slug === slug);
  if (!found) return null;
  return {
    ...found,
    wordCount: getArticleWordCount(found),
  };
}

export function getRelatedArticles(article, limit = 4) {
  if (!article) return ARTICLE_SUMMARIES.slice(0, limit);

  return ARTICLES.filter((candidate) => candidate.slug !== article.slug)
    .map((candidate) => {
      let score = 0;
      if (candidate.category === article.category) score += 4;
      const sharedTags = (candidate.tags || []).filter((t) =>
        (article.tags || []).includes(t)
      ).length;
      score += sharedTags * 2;
      if (candidate.featured) score += 0.5;
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ candidate }) => ({
      slug: candidate.slug,
      title: candidate.title,
      excerpt: candidate.excerpt,
      category: candidate.category,
      publishedAt: candidate.publishedAt,
      readMinutes: candidate.readMinutes,
      author: {
        name: candidate.author?.name || 'INFINITUS Team',
        role: candidate.author?.role || 'Contributors',
      },
      coverImage: candidate.coverImage,
      coverAlt: candidate.coverAlt,
    }));
}

/**
 * Extract Table of Contents items cleanly from article sections & H3 subsections.
 */
export function buildTableOfContents(article) {
  if (!article?.sections) return [];
  const toc = [];
  for (const sec of article.sections) {
    toc.push({ id: sec.id, title: sec.heading, level: 2 });
    for (const sub of sec.subsections || []) {
      toc.push({ id: sub.id, title: sub.heading, level: 3 });
    }
  }
  if (article.faqs?.length > 0) {
    toc.push({ id: 'faq-items', title: 'Frequently Asked Questions', level: 2 });
  }
  return toc;
}
