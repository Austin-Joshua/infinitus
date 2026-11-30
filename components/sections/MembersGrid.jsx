import Link from 'next/link';
import TeamBrowser from '@/components/ui/TeamBrowser';

/** Body of the Team page. */
export default function MembersGrid({ members }) {
  return (
    <section className="section !pt-2 sm:!pt-3 pb-14 sm:pb-20">
      <div className="container-x space-y-12">
        <TeamBrowser members={members} />

        {/* Contextual Member Stories & Recruitment Banner */}
        <div className="card rounded-2xl border border-fg/15 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-accent font-semibold">
              Leadership & Membership
            </p>
            <h2 className="mt-1 font-heading text-xl sm:text-2xl font-bold text-fg">
              Behind the Core Committee 2026–27
            </h2>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted">
              Every card above represents real student ownership across operations, software architecture, event design, and peer mentoring. Read member journeys or apply to join the next cohort.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link href="/blog/interview-series-infinitus-members-share-their-journey" prefetch={true} className="btn-ghost !px-4 !py-2 text-xs">
              Member Interviews
            </Link>
            <Link href="/blog/how-to-join-infinitus-math-club-at-rit" prefetch={true} className="btn-ghost !px-4 !py-2 text-xs">
              Joining Guide
            </Link>
            <Link href="/contact" prefetch={true} className="btn-primary !px-4 !py-2 text-xs">
              Apply for Core Team
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
