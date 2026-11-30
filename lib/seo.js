import { SITE, CLUB_NAME } from './site.js';

/**
 * Returns an absolute URL string for the given relative or absolute path.
 */
export function absoluteUrl(path = '') {
  if (!path) return SITE.url;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const base = SITE.url.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

/**
 * Generates complete page metadata, spelling out full OpenGraph and Twitter objects.
 * Next.js replaces (does not merge) openGraph/twitter when nested routes set their own,
 * so this function ensures siteName, locale, canonical alternates, and images are always preserved.
 */
export function pageMetadata({
  title,
  absoluteTitle = false,
  description = SITE.description,
  ogTitle,
  ogDescription,
  path = '',
  image = '/opengraph-image',
  imageAlt = `${CLUB_NAME} — Mathematics Club of Rajalakshmi Institute of Technology`,
  type = 'website',
  keywords,
}) {
  const canonicalUrl = absoluteUrl(path);
  const imageUrl = absoluteUrl(image);
  const metaTitle = absoluteTitle ? { absolute: title } : title;
  const socialTitle = ogTitle || title;
  const socialDescription = ogDescription || description;

  return {
    title: metaTitle,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: socialTitle,
      description: socialDescription,
      url: canonicalUrl,
      type,
      locale: 'en_IN',
      siteName: CLUB_NAME,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: socialDescription,
      images: [imageUrl],
    },
  };
}

/**
 * Builds Schema.org BreadcrumbList structured data for rich SERP breadcrumb display.
 */
export function breadcrumbJsonLd(items = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/**
 * Builds Schema.org BlogPosting structured data for individual blog articles.
 */
export function blogPostingJsonLd(article) {
  const url = absoluteUrl(`/blog/${encodeURIComponent(article.slug)}`);
  const imageUrl = article.coverImage ? absoluteUrl(article.coverImage) : absoluteUrl('/opengraph-image');

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    headline: article.title,
    description: article.metaDescription || article.excerpt,
    image: imageUrl,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    articleSection: article.category,
    keywords: Array.isArray(article.tags) ? article.tags.join(', ') : article.keyword,
    wordCount: article.wordCount || 1100,
    inLanguage: 'en-IN',
    author: {
      '@type': 'Person',
      name: article.author?.name || 'INFINITUS Editorial Team',
      jobTitle: article.author?.role || 'Mathematics Club Contributors',
      affiliation: {
        '@type': 'Organization',
        name: CLUB_NAME,
      },
    },
    publisher: {
      '@type': 'Organization',
      name: CLUB_NAME,
      logo: {
        '@type': 'ImageObject',
        url: absoluteUrl('/icon.png'),
      },
    },
  };
}

/**
 * Builds Schema.org FAQPage structured data.
 */
export function faqJsonLd(faqs = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
