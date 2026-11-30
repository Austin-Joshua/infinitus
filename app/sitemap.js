import { SITE } from '@/lib/site';
import { absoluteUrl } from '@/lib/seo';
import { getEvents } from '@/lib/events';
import { ARTICLES } from '@/lib/blog';
import { eventHref } from '@/lib/format';

/**
 * Dynamic XML sitemap generator.
 * Covers core pages, all dynamic event pages, blog hub, and all published blog articles.
 */
export default async function sitemap() {
  const events = await getEvents();
  const newestDate = events.length > 0 && events[0].eventDate ? new Date(events[0].eventDate) : undefined;

  const staticLastModified = newestDate || new Date('2026-11-30');

  const staticPages = [
    {
      url: absoluteUrl('/'),
      lastModified: staticLastModified,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${SITE.url}/events`,
      lastModified: staticLastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE.url}/blog`,
      lastModified: staticLastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${SITE.url}/about`,
      lastModified: staticLastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${SITE.url}/team`,
      lastModified: staticLastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${SITE.url}/gallery`,
      lastModified: staticLastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE.url}/contact`,
      lastModified: staticLastModified,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
  ];

  const eventPages = events.map((event) => {
    const entry = {
      url: `${SITE.url}${eventHref(event)}`,
      changeFrequency: 'monthly',
      priority: 0.6,
    };
    if (event.eventDate) {
      entry.lastModified = new Date(event.eventDate);
    }
    return entry;
  });

  const blogPages = ARTICLES.map((article) => ({
    url: `${SITE.url}/blog/${encodeURIComponent(article.slug)}`,
    lastModified: new Date(article.updatedAt || article.publishedAt),
    changeFrequency: 'monthly',
    priority: 0.75,
  }));

  return [...staticPages, ...blogPages, ...eventPages];
}
