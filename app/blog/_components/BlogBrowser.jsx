'use client';

import { useEffect, useMemo, useState } from 'react';
import BlogCard from './BlogCard';
import { playClick } from '@/lib/soundEffects';

const POSTS_PER_PAGE = 10;

export default function BlogBrowser({ articles = [], categories = ['All'], initialCategory = 'All' }) {
  const [selectedCategory, setSelectedCategory] = useState(
    categories.includes(initialCategory) ? initialCategory : 'All'
  );
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    try {
      const cat = new URLSearchParams(window.location.search).get('category');
      if (cat && categories.includes(cat)) {
        setSelectedCategory(cat);
      }
    } catch {}
  }, [categories]);

  const featured = useMemo(
    () => articles.filter((a) => a.featured).slice(0, 3),
    [articles]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const catMatch = selectedCategory === 'All' || a.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        (a.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [articles, selectedCategory, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / POSTS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * POSTS_PER_PAGE, safePage * POSTS_PER_PAGE);

  const handleCategory = (cat) => {
    playClick();
    setSelectedCategory(cat);
    setPage(1);
  };

  return (
    <div className="space-y-12">
      {/* Featured Articles Showcase */}
      {featured.length > 0 && selectedCategory === 'All' && !query && safePage === 1 && (
        <section aria-labelledby="featured-articles-heading">
          <p className="font-mono text-xs uppercase tracking-widest text-accent font-medium">
            Featured
          </p>
          <h2 id="featured-articles-heading" className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-fg">
            Essential Reads
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((article, idx) => (
              <BlogCard key={article.slug} article={article} priority={idx < 2} />
            ))}
          </div>
        </section>
      )}

      {/* Search & Category Filter Bar */}
      <section aria-labelledby="all-articles-heading">
        <div className="flex flex-col gap-4 border-b border-fg/15 pb-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-accent font-medium">
                Library ({filtered.length} {filtered.length === 1 ? 'article' : 'articles'})
              </p>
              <h2 id="all-articles-heading" className="mt-1 font-heading text-2xl sm:text-3xl font-bold text-fg">
                All Articles & Guides
              </h2>
            </div>

            <div className="w-full sm:w-72">
              <label htmlFor="blog-search" className="sr-only">
                Search blog articles
              </label>
              <input
                id="blog-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search olympiad, careers, SHINKA..."
                className="w-full rounded-full border border-fg/20 bg-card px-4 py-2 text-xs sm:text-sm text-fg placeholder:text-muted/60 focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/25"
              />
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter blog articles by category"
            className="flex gap-2 overflow-x-auto no-scrollbar pt-1 sm:flex-wrap"
          >
            {categories.map((cat) => {
              const active = cat === selectedCategory;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleCategory(cat)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-sunset-orange text-white border border-sunset-orange shadow-md shadow-sunset-orange/25'
                      : 'bg-card border border-sunset-orange/30 text-fg/85 hover:border-sunset-orange/70'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Articles Grid */}
        {pageItems.length === 0 ? (
          <div className="mt-8 card rounded-2xl border border-dashed border-sunset-orange/30 p-8 sm:p-12 text-center">
            <p className="font-mono text-sm text-muted">
              No articles matched your filter criteria.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setQuery('');
                setPage(1);
              }}
              className="btn-ghost mt-4 !px-4 !py-2 text-xs"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((article) => (
              <BlogCard key={article.slug} article={article} />
            ))}
          </div>
        )}

        {/* Pagination (10 articles per page) */}
        {totalPages > 1 && (
          <nav aria-label="Blog pagination" className="mt-10 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => {
                playClick();
                setPage((p) => Math.max(1, p - 1));
              }}
              className="btn-ghost !px-3.5 !py-2 text-xs disabled:opacity-40"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                aria-current={num === safePage ? 'page' : undefined}
                onClick={() => {
                  playClick();
                  setPage(num);
                }}
                className={`h-9 w-9 rounded-full font-mono text-xs font-semibold transition-all cursor-pointer ${
                  num === safePage
                    ? 'bg-sunset-orange text-white shadow-md shadow-sunset-orange/30'
                    : 'border border-fg/15 bg-card text-fg hover:border-sunset-orange/60'
                }`}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => {
                playClick();
                setPage((p) => Math.min(totalPages, p + 1));
              }}
              className="btn-ghost !px-3.5 !py-2 text-xs disabled:opacity-40"
            >
              Next
            </button>
          </nav>
        )}
      </section>
    </div>
  );
}
