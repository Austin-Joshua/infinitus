import PageHeader from '@/components/layout/PageHeader';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import NewsletterSignup from '@/components/ui/NewsletterSignup';
import JsonLd from '@/components/seo/JsonLd';
import BlogBrowser from './_components/BlogBrowser';
import { ARTICLE_SUMMARIES, getBlogCategories } from '@/lib/blog';
import { COPY, CLUB_NAME, SITE } from '@/lib/site';
import { absoluteUrl, breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: COPY.pages.blog.title,
  absoluteTitle: true,
  description: COPY.pages.blog.description,
  path: '/blog',
});

const breadcrumbs = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Blog', path: '/blog' },
]);

export default function BlogPage() {
  const categories = getBlogCategories();

  const blogJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${CLUB_NAME} Mathematics Blog`,
    description: COPY.pages.blog.description,
    url: absoluteUrl('/blog'),
    publisher: {
      '@type': 'Organization',
      name: CLUB_NAME,
      url: SITE.url,
    },
    blogPost: ARTICLE_SUMMARIES.slice(0, 10).map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      url: absoluteUrl(`/blog/${encodeURIComponent(post.slug)}`),
      datePublished: post.publishedAt,
      author: {
        '@type': 'Person',
        name: post.author.name,
      },
    })),
  };

  return (
    <>
      <JsonLd data={breadcrumbs} />
      <JsonLd data={blogJsonLd} />

      <PageHeader
        label="Blog & Guides"
        title="INFINITUS Insights & Math Guides"
        intro="Competition preparation blueprints, applied mathematics case studies, problem-solving strategies, and stories from RIT Chennai."
      >
        <Breadcrumbs
          className="mt-2"
          items={[
            { name: 'Home', href: '/' },
            { name: 'Blog' },
          ]}
        />
      </PageHeader>

      <section className="section !pt-4 sm:!pt-6 pb-20 sm:pb-28">
        <div className="container-x space-y-14">
          <BlogBrowser articles={ARTICLE_SUMMARIES} categories={categories} />
          <NewsletterSignup />
        </div>
      </section>
    </>
  );
}
