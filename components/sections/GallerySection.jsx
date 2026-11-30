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
