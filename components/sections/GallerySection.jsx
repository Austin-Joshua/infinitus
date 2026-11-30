import Link from 'next/link';
import { GALLERY } from '@/lib/data';
import GalleryGrid from '@/components/ui/GalleryGrid';

/** Event photos used on the Gallery page and the home-page strip. */
export function galleryPhotos(events) {
  // Bundled photos first, then any photos attached to events in Supabase
  const eventPhotos = events.flatMap((event) =>
    (event.images || []).map((src, i) => ({
      src,
      width: 1080,
      height: 1350,
      caption: `${event.title} — photo ${i + 1}`,
      alt: `INFINITUS members participating in ${event.title} at RIT Chennai — highlight ${i + 1}`,
    }))
  );
  return [...GALLERY, ...eventPhotos];
}

/** Body of the Gallery page. */
export default function GallerySection({ events }) {
  const photos = galleryPhotos(events);

  return (
    <section
      role="region"
      aria-label="Photo Gallery"
      tabIndex={-1}
      className="section !pt-2 sm:!pt-3 pb-28 sm:pb-36 min-h-[50vh] focus:outline-none"
    >
      <div className="container-x space-y-12">
        <GalleryGrid photos={photos} />

        <section aria-labelledby="gallery-highlights-heading" className="space-y-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent font-semibold">
              Archive Index
            </p>
            <h2 id="gallery-highlights-heading" className="mt-1 font-heading text-xl sm:text-2xl font-bold text-fg">
              Flagship Series Documented in Our Visual Chronicle
            </h2>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted max-w-3xl">
              Founded in 2023 at Rajalakshmi Institute of Technology, Chennai, INFINITUS preserves visual moments from hands-on technical labs, fast-paced math relays, creative logic quests, and annual collegiate celebrations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/events/shinka-2026" prefetch={true} className="card card-hover rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-2">
              <div>
                <h3 className="font-heading text-base sm:text-lg font-bold text-fg">SHINKA — Strikers 2026</h3>
                <p className="mt-1.5 text-xs text-muted leading-relaxed">
                  Two-day flagship showcase bringing Olympiad challenges, Math Bee rounds, and innovation booths to RIT Chennai.
                </p>
              </div>
              <span className="font-mono text-[11px] text-accent">View event →</span>
            </Link>
            <Link href="/events/scilab-workshop" prefetch={true} className="card card-hover rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-2">
              <div>
                <h3 className="font-heading text-base sm:text-lg font-bold text-fg">Scilab Workshop</h3>
                <p className="mt-1.5 text-xs text-muted leading-relaxed">
                  Interactive scientific computing session translating matrix theory and differential equations into visual simulations.
                </p>
              </div>
              <span className="font-mono text-[11px] text-accent">View event →</span>
            </Link>
            <Link href="/events/mathspire" prefetch={true} className="card card-hover rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-2">
              <div>
                <h3 className="font-heading text-base sm:text-lg font-bold text-fg">Mathspire Expilog</h3>
                <p className="mt-1.5 text-xs text-muted leading-relaxed">
                  Multi-round quantitative puzzle arena combining logic puzzles, team sprints, and deductive eliminations.
                </p>
              </div>
              <span className="font-mono text-[11px] text-accent">View event →</span>
            </Link>
            <Link href="/events/escape-the-math-room" prefetch={true} className="card card-hover rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-2">
              <div>
                <h3 className="font-heading text-base sm:text-lg font-bold text-fg">Escape the Math Room</h3>
                <p className="mt-1.5 text-xs text-muted leading-relaxed">
                  Cipher-breaking and sequential problem-solving challenges requiring speed, teamwork, and lateral thinking.
                </p>
              </div>
              <span className="font-mono text-[11px] text-accent">View event →</span>
            </Link>
          </div>
        </section>

        <div className="card rounded-2xl border border-fg/15 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-accent font-semibold">
              Explore Beyond Snapshots
            </p>
            <h2 className="mt-1 font-heading text-xl sm:text-2xl font-bold text-fg">
              Read Event Recaps & Club Milestones
            </h2>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted">
              Every highlight in this archive ties back to workshops, logic relays, and regional competitions across RIT Chennai. Explore detailed round rules or read event recaps.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link href="/events" prefetch={true} className="btn-primary !px-4 !py-2 text-xs">
              Full Event Archive
            </Link>
            <Link href="/blog/event-report-shinka-strikers-2026" prefetch={true} className="btn-ghost !px-4 !py-2 text-xs">
              SHINKA Event Report
            </Link>
            <Link href="/about#journey" prefetch={true} className="btn-ghost !px-4 !py-2 text-xs">
              2023–26 Journey
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
