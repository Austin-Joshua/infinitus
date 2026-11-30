'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import EventCard from '@/components/ui/EventCard';
import { COPY } from '@/lib/site';
import { eventYear } from '@/lib/format';
import { playClick } from '@/lib/soundEffects';

const INITIAL_COUNT = 8;

/** Past events with year & category filters, keyword search, and a show-more toggle. */
export default function EventsBrowser({ events }) {
  const [year, setYear] = useState('All');
  const [eventType, setEventType] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expanded, setExpanded] = useState(false);

  const years = useMemo(
    () => ['All', ...[...new Set(events.map((e) => eventYear(e.eventDate)).filter(Boolean))].sort((a, b) => b - a)],
    [events]
  );

  const eventTypes = useMemo(
    () => ['All', ...new Set(events.map((e) => e.eventType).filter(Boolean))],
    [events]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((e) => {
      const matchYear = year === 'All' || eventYear(e.eventDate) === year;
      const matchType = eventType === 'All' || e.eventType === eventType;
      if (!matchYear || !matchType) return false;
      if (!q) return true;
      return (
        (e.title || '').toLowerCase().includes(q) ||
        (e.description || '').toLowerCase().includes(q) ||
        (e.eventType || '').toLowerCase().includes(q) ||
        (e.venue || '').toLowerCase().includes(q)
      );
    });
  }, [events, year, eventType, searchQuery]);

  const visible = expanded ? filtered : filtered.slice(0, INITIAL_COUNT);

  const handleSelectYear = (y) => {
    playClick();
    setYear(y);
  };

  const handleSelectType = (type) => {
    playClick();
    setEventType(type);
  };

  const handleToggleExpand = () => {
    playClick();
    setExpanded((v) => !v);
  };

  return (
    <div>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-fg mb-4">
        Event Archive & Filter Directory ({filtered.length})
      </h2>

      <div className="space-y-4 border-b border-fg/15 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div role="group" aria-label="Filter events by year" className="flex flex-wrap gap-2">
            {years.map((y) => {
              const active = y === year;
              return (
                <button
                  key={y}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectYear(y)}
                  className={`rounded-full px-4 py-2 font-mono text-xs font-semibold transition-all duration-150 active:scale-95 cursor-pointer ${active
                    ? 'bg-sunset-orange text-white border border-sunset-orange shadow-lg shadow-sunset-orange/35 scale-[1.02]'
                    : 'bg-card border border-sunset-orange/35 text-fg/85 shadow-sm shadow-sunset-orange/5 hover:border-sunset-orange/70 hover:text-fg hover:shadow-md hover:-translate-y-0.5'
                    }`}
                >
                  {y}
                </button>
              );
            })}
          </div>

          <div className="w-full sm:w-64">
            <label htmlFor="events-search" className="sr-only">
              Search conducted events
            </label>
            <input
              id="events-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter events by title or topic..."
              className="w-full rounded-full border border-fg/20 bg-card px-4 py-2 text-xs text-fg placeholder:text-muted/60 focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/25"
            />
          </div>
        </div>

        {eventTypes.length > 2 && (
          <div role="group" aria-label="Filter events by format" className="flex gap-2 overflow-x-auto no-scrollbar sm:flex-wrap">
            {eventTypes.map((type) => {
              const active = type === eventType;
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectType(type)}
                  className={`shrink-0 rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-accent text-btn-fg font-semibold'
                      : 'border border-fg/15 bg-card/70 text-muted hover:text-fg hover:border-fg/30'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 card p-8 sm:p-12 text-center rounded-2xl border border-dashed border-sunset-orange/30 bg-card/60">
          <p className="font-mono text-sm text-muted">
            No mathematical events matched <span className="font-semibold text-sunset-orange">{year}</span>.
          </p>
          <div className="mt-4">
            <button
              type="button"
              onClick={() => {
                handleSelectYear('All');
                setEventType('All');
                setSearchQuery('');
              }}
              className="btn-ghost !px-4 !py-2 text-xs"
            >
              View All Events
            </button>
          </div>
        </div>
      ) : (
        <motion.div layout className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 sm:gap-5">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((event) => (
              <motion.div
                key={event.id}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              >
                <EventCard event={event} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {filtered.length > INITIAL_COUNT && (
        <div className="mt-10 flex justify-center">
          <button type="button" onClick={handleToggleExpand} className="btn-ghost active:scale-95">
            {expanded ? COPY.events.showLess : `${COPY.events.showAll} (${filtered.length})`}
          </button>
        </div>
      )}
    </div>
  );
}
