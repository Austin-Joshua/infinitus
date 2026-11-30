import Link from 'next/link';

/**
 * Accessible breadcrumb navigation bar matching Paper & Ink typography.
 */
export default function Breadcrumbs({ items = [], className = '' }) {
  if (!items || items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 font-mono text-xs text-muted ${className}`.trim()}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.href || item.name}-${idx}`} className="flex items-center gap-1.5">
              {idx > 0 && (
                <span aria-hidden="true" className="text-fg/30 select-none">/</span>
              )}
              {isLast || !item.href ? (
                <span aria-current={isLast ? 'page' : undefined} className="font-semibold text-fg truncate max-w-[240px] sm:max-w-xs">
                  {item.name}
                </span>
              ) : (
                <Link
                  href={item.href}
                  prefetch={true}
                  className="hover:text-sunset-orange transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                >
                  {item.name}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
