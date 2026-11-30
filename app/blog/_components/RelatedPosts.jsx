import BlogCard from './BlogCard';

export default function RelatedPosts({ articles = [] }) {
  if (!articles.length) return null;

  return (
    <section aria-labelledby="related-posts-heading" className="mt-12 sm:mt-16 border-t border-fg/15 pt-10 sm:pt-12">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-accent font-medium">
            Keep Reading
          </p>
          <h2 id="related-posts-heading" className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-fg">
            Related Articles
          </h2>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {articles.map((article) => (
          <BlogCard key={article.slug} article={article} />
        ))}
      </div>
    </section>
  );
}
