import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/JsonLd';
import NewsletterSignup from '@/components/ui/NewsletterSignup';
import BlogHeader from '../_components/BlogHeader';
import RelatedPosts from '../_components/RelatedPosts';
import {
  ARTICLES,
  buildTableOfContents,
  getArticleBySlug,
  getRelatedArticles,
} from '@/lib/blog';
import { CLUB_NAME } from '@/lib/site';
import {
  absoluteUrl,
  blogPostingJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
  pageMetadata,
} from '@/lib/seo';

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = getArticleBySlug(decodeURIComponent(slug));
  if (!article) notFound();

  return pageMetadata({
    title: `${article.title} | ${CLUB_NAME} Blog`,
    absoluteTitle: true,
    description: article.metaDescription,
    path: `/blog/${encodeURIComponent(article.slug)}`,
    image: article.coverImage || '/opengraph-image',
    imageAlt: article.coverAlt,
    type: 'article',
    keywords: article.keywords,
  });
}

export default async function BlogArticlePage({ params }) {
  const { slug } = await params;
  const article = getArticleBySlug(decodeURIComponent(slug));
  if (!article) notFound();

  const toc = buildTableOfContents(article);
  const related = getRelatedArticles(article, 4);
  const canonicalUrl = absoluteUrl(`/blog/${encodeURIComponent(article.slug)}`);

  const breadcrumbs = breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: article.title, path: `/blog/${encodeURIComponent(article.slug)}` },
  ]);

  const articleSchema = blogPostingJsonLd(article);
  const faqSchema = article.faqs?.length ? faqJsonLd(article.faqs) : null;

  return (
    <article className="pb-20 sm:pb-28">
      <JsonLd data={breadcrumbs} />
      <JsonLd data={articleSchema} />
      {faqSchema && <JsonLd data={faqSchema} />}

      <BlogHeader article={article} canonicalUrl={canonicalUrl} />

      <div className="container-x max-w-4xl">
        {/* Auto-Generated Table of Contents */}
        {toc.length > 0 && (
          <nav
            aria-label="Table of Contents"
            className="card rounded-2xl border border-fg/15 bg-card/80 p-5 sm:p-6 mb-10"
          >
            <h2 className="font-mono text-xs uppercase tracking-widest text-accent font-semibold">
              Table of Contents
            </h2>
            <ol className="mt-3 space-y-1.5 text-sm">
              {toc.map((item) => (
                <li
                  key={item.id}
                  className={item.level === 3 ? 'pl-4 text-xs sm:text-sm text-muted' : 'font-medium text-fg'}
                >
                  <a
                    href={`#${item.id}`}
                    className="hover:text-sunset-orange transition-colors"
                  >
                    {item.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        {/* Structured Article Body */}
        <div className="space-y-10 text-base sm:text-[17px] leading-relaxed text-fg/90">
          {article.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-fg">
                {section.heading}
              </h2>

              {section.paragraphs?.map((para, pIdx) => (
                <p key={pIdx} className="leading-relaxed text-fg/85">
                  {para}
                </p>
              ))}

              {section.bullets?.length > 0 && (
                <ul className="space-y-2.5 rounded-2xl border border-fg/10 bg-card/60 p-5 sm:p-6 list-disc pl-8 sm:pl-9">
                  {section.bullets.map((item, bIdx) => (
                    <li key={bIdx} className="text-sm sm:text-base leading-relaxed text-fg/85">
                      {item}
                    </li>
                  ))}
                </ul>
              )}

              {section.subsections?.map((sub) => (
                <div key={sub.id} id={sub.id} className="scroll-mt-24 pt-2 space-y-3">
                  <h3 className="font-heading text-xl sm:text-2xl font-bold text-fg">
                    {sub.heading}
                  </h3>
                  {sub.paragraphs?.map((para, spIdx) => (
                    <p key={spIdx} className="leading-relaxed text-fg/85">
                      {para}
                    </p>
                  ))}
                </div>
              ))}

              {section.callout && (
                <aside className="rounded-2xl border-l-4 border-sunset-orange bg-sunset-orange/10 p-4 sm:p-5 text-sm sm:text-base font-medium text-fg">
                  {section.callout}
                </aside>
              )}

              {section.internalLinks?.length > 0 && (
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {section.internalLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      prefetch={true}
                      className="chip hover:border-sunset-orange hover:text-sunset-orange font-semibold"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              )}
            </section>
          ))}

          {/* Interactive FAQ Section (when article includes structured FAQs) */}
          {article.faqs?.length > 0 && (
            <section id="faq-items" className="scroll-mt-24 space-y-4">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold tracking-tight text-fg">
                Frequently Asked Questions
              </h2>
              <div className="space-y-3">
                {article.faqs.map((faq) => (
                  <div key={faq.question} className="card rounded-2xl p-5 sm:p-6">
                    <h3 className="font-heading text-lg sm:text-xl font-bold text-fg">
                      {faq.question}
                    </h3>
                    <p className="mt-2 text-sm sm:text-base leading-relaxed text-muted">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Closing Article Call-to-Action */}
        {article.cta && (
          <div className="mt-12 card rounded-2xl border border-sunset-orange/35 bg-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-sunset-orange font-semibold">
                Next Step
              </p>
              <p className="mt-1.5 font-heading text-xl sm:text-2xl font-bold text-fg">
                {article.cta.subtext}
              </p>
            </div>
            <Link href={article.cta.href} prefetch={true} className="btn-primary shrink-0">
              {article.cta.label}
            </Link>
          </div>
        )}

        {/* Author Bio Box */}
        <section aria-labelledby="author-bio-heading" className="mt-10 card rounded-2xl p-5 sm:p-6">
          <p className="font-mono text-[11px] uppercase tracking-widest text-accent font-semibold">
            About the Author
          </p>
          <h2 id="author-bio-heading" className="mt-1 font-heading text-xl font-bold text-fg">
            {article.author?.name}
          </h2>
          <p className="font-mono text-xs text-muted">{article.author?.role}</p>
          <p className="mt-2 text-sm leading-relaxed text-fg/80">
            {article.author?.bio}
          </p>
        </section>

        {/* Newsletter Signup */}
        <div className="mt-10">
          <NewsletterSignup compact />
        </div>

        {/* Related Articles */}
        <RelatedPosts articles={related} />
      </div>
    </article>
  );
}
