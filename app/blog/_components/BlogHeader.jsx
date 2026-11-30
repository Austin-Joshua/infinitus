import Image from 'next/image';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import ShareButtons from './ShareButtons';

export default function BlogHeader({ article, canonicalUrl }) {
  return (
    <header className="relative pb-6 pt-20 sm:pb-8 sm:pt-28">
      <div className="container-x max-w-4xl">
        <Breadcrumbs
          items={[
            { name: 'Home', href: '/' },
            { name: 'Blog', href: '/blog' },
            { name: article.category, href: `/blog?category=${encodeURIComponent(article.category)}` },
            { name: article.title },
          ]}
        />

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="chip border-sunset-orange/45 text-sunset-orange font-semibold">
            {article.category}
          </span>
          <span className="font-mono text-xs text-muted">
            {article.readMinutes} min read
          </span>
          <span aria-hidden="true" className="text-fg/30">·</span>
          <time dateTime={article.publishedAt} className="font-mono text-xs text-muted">
            Published {article.publishedAt}
          </time>
        </div>

        <h1 className="mt-4 font-heading text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.15] tracking-tight text-fg heading-balance">
          {article.title}
        </h1>

        <p className="lede mt-4 text-base sm:text-lg leading-relaxed text-muted">
          {article.excerpt}
        </p>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-y border-fg/10 py-4">
          <div className="text-xs sm:text-sm">
            <p className="font-semibold text-fg">{article.author?.name}</p>
            <p className="font-mono text-[11px] text-muted">{article.author?.role}</p>
          </div>
          <ShareButtons title={article.title} url={canonicalUrl} />
        </div>

        {article.coverImage && (
          <div className="mt-6 relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-fg/15 bg-card">
            <Image
              src={article.coverImage}
              alt={article.coverAlt || `${article.title} — INFINITUS mathematics club illustration`}
              fill
              priority
              sizes="(min-width: 1024px) 896px, 100vw"
              className="object-cover object-center"
            />
          </div>
        )}
      </div>
    </header>
  );
}
