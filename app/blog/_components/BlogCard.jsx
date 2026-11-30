import Image from 'next/image';
import Link from 'next/link';

export default function BlogCard({ article, priority = false }) {
  return (
    <article className="card card-hover group relative flex h-full flex-col overflow-hidden rounded-2xl p-3 sm:p-4">
      <Link
        href={`/blog/${encodeURIComponent(article.slug)}`}
        prefetch={true}
        className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-label={`Read article: ${article.title}`}
      />

      {/* Concentric inner corner radius inside p-3/p-4 card */}
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-fg/10 bg-bg-2">
        {article.coverImage && (
          <Image
            src={article.coverImage}
            alt={article.coverAlt || `${article.title} — INFINITUS mathematics article illustration`}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-105"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <span className="chip absolute top-2.5 left-2.5 text-[10px] border-sunset-orange/50 font-semibold">
          {article.category}
        </span>
      </div>

      <div className="mt-3.5 flex flex-1 flex-col justify-between px-1">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-muted">
            <time dateTime={article.publishedAt}>{article.publishedAt}</time>
            <span aria-hidden="true">·</span>
            <span>{article.readMinutes} min read</span>
          </div>

          <h3 className="mt-2 font-heading text-lg sm:text-xl font-bold leading-snug text-fg transition-colors group-hover:text-sunset-orange">
            {article.title}
          </h3>

          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted line-clamp-3">
            {article.excerpt}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-fg/10 pt-3 text-xs">
          <span className="font-medium text-fg/85 truncate">{article.author?.name}</span>
          <span className="font-mono font-semibold text-accent group-hover:text-sunset-orange shrink-0 transition-colors">
            Read article
          </span>
        </div>
      </div>
    </article>
  );
}
