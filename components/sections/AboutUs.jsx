import Link from 'next/link';
import { COPY, SOCIAL } from '@/lib/site';
import { EVENTS, MEMBERS } from '@/lib/data';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import Reveal, { Stagger, StaggerItem } from '@/components/ui/Reveal';
import SplitText from '@/components/ui/SplitText';
import MathHistoryTimeline from '@/components/sections/MathHistoryTimeline';
import Journey from '@/components/sections/Journey';

/** Body of the About page: mission statement, what we do, and the timeline. */
export default function AboutUs() {
  const { about } = COPY;
  const conductedCount = EVENTS.filter((e) => e.status !== 'upcoming').length;

  return (
    <>
      <section id="mission" className="relative overflow-hidden pb-8 pt-20 sm:pb-10 sm:pt-28 scroll-mt-20">
        <div aria-hidden="true" className="graph-paper pointer-events-none absolute inset-0" />
        <div className="container-x relative">
          <Breadcrumbs
            className="mb-6"
            items={[
              { name: 'Home', href: '/' },
              { name: 'About' },
            ]}
          />

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
            <h1 className="font-heading text-3xl font-bold leading-[1.15] text-fg sm:text-4xl lg:text-5xl tracking-tight">
              <SplitText text={about.statement} onView stagger={0.012} />{' '}
              <SplitText text={about.statementAccent} onView delay={0.04} className="italic text-accent" />
            </h1>
            <Reveal delay={0.04} className="space-y-4 self-end text-sm sm:text-base leading-relaxed text-muted">
              <p className="text-fg/90 font-medium">{about.body}</p>
              <p>{about.bodySecondary}</p>
              <p>{about.focus}</p>
            </Reveal>
          </div>

          {/* Institutional Impact Metrics & Contextual Cross-Links */}
          <div className="mt-10 card rounded-2xl p-5 sm:p-7 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
            <div className="grid grid-cols-3 gap-4 sm:gap-8">
              <div>
                <p className="font-heading text-2xl sm:text-4xl font-bold text-fg tabular-nums">{conductedCount}</p>
                <p className="mt-1 font-mono text-[11px] sm:text-xs text-muted">Events Hosted</p>
              </div>
              <div className="border-l border-fg/10 pl-4 sm:pl-8">
                <p className="font-heading text-2xl sm:text-4xl font-bold text-fg tabular-nums">{MEMBERS.length}</p>
                <p className="mt-1 font-mono text-[11px] sm:text-xs text-muted">Core Committee</p>
              </div>
              <div className="border-l border-fg/10 pl-4 sm:pl-8">
                <p className="font-heading text-2xl sm:text-4xl font-bold text-fg tabular-nums">2023</p>
                <p className="mt-1 font-mono text-[11px] sm:text-xs text-muted">Founded at RIT</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link href="/team" prefetch={true} className="btn-ghost !px-4 !py-2 text-xs">
                Meet Leadership
              </Link>
              <Link href="/events" prefetch={true} className="btn-ghost !px-4 !py-2 text-xs">
                Explore Events
              </Link>
              <Link href="/blog/infinitus-achievements-and-recognition-2024-2026" prefetch={true} className="btn-primary !px-4 !py-2 text-xs">
                2024–26 Milestones
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="pillars" className="section !py-8 sm:!py-12 scroll-mt-20">
        <div className="container-x">
          <Reveal className="flex items-baseline justify-between gap-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-accent font-medium">Club Pillars</p>
              <h2 className="font-heading text-2xl font-bold tracking-tight text-fg sm:text-3xl lg:text-4xl mt-1.5">What we do</h2>
            </div>
            <span className="font-mono text-xs text-muted">{about.pillars.length} programmes</span>
          </Reveal>

          <Stagger as="ol" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4">
            {about.pillars.map((pillar) => (
              <StaggerItem as="li" key={pillar.title} className="card card-hover group relative p-3.5 sm:p-6 lg:p-7 rounded-xl sm:rounded-2xl">
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-accent transition-transform duration-500 ease-out group-hover:scale-x-100"
                />
                <span className="inline-flex h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                <h3 className="mt-2.5 sm:mt-4 font-heading text-sm sm:text-xl font-bold text-fg transition-colors group-hover:text-accent">
                  {pillar.title}
                </h3>
                <p className="mt-1 sm:mt-2 text-[11px] sm:text-sm leading-snug sm:leading-relaxed text-muted">{pillar.body}</p>
                {pillar.title.includes('Podcast') && (
                  <a
                    href={SOCIAL.instagram}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                  >
                    Listen on Instagram
                  </a>
                )}
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Interactive Mathematical History & Heritage Timeline */}
      <MathHistoryTimeline />

      <Journey heading={about.journeyHeading} steps={about.journey} />

      {/* Phase 3 Press, Institutional Citations & Resource Hub */}
      <section aria-labelledby="institutional-resources-heading" className="section !pt-6 !pb-20 sm:!pb-28">
        <div className="container-x grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-accent font-semibold">
                Official Profile & Press Facts
              </p>
              <h2 id="institutional-resources-heading" className="mt-1.5 font-heading text-xl sm:text-2xl font-bold text-fg">
                Institutional & Partner Collaboration Reference
              </h2>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted">
                Verified profile details for college club directories, local Chennai student publications, symposium partners, and guest speakers.
              </p>
              <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-t border-fg/10 pt-4">
                <div>
                  <dt className="font-mono uppercase tracking-wider text-muted">Organization</dt>
                  <dd className="mt-0.5 font-semibold text-fg">INFINITUS Mathematics Club</dd>
                </div>
                <div>
                  <dt className="font-mono uppercase tracking-wider text-muted">Institution</dt>
                  <dd className="mt-0.5 font-semibold text-fg">Rajalakshmi Institute of Technology, Chennai</dd>
                </div>
                <div>
                  <dt className="font-mono uppercase tracking-wider text-muted">Active Since</dt>
                  <dd className="mt-0.5 font-semibold text-fg">2023 ({conductedCount}+ events hosted)</dd>
                </div>
                <div>
                  <dt className="font-mono uppercase tracking-wider text-muted">Contact</dt>
                  <dd className="mt-0.5 font-semibold text-fg">infinitus@ritchennai.edu.in</dd>
                </div>
              </dl>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/contact" prefetch={true} className="btn-primary !px-4 !py-2 text-xs">
                Partner With Us
              </Link>
              <a
                href={SOCIAL.instagram}
                target="_blank"
                rel="noreferrer noopener"
                className="btn-ghost !px-4 !py-2 text-xs"
              >
                {SOCIAL.instagramHandle}
              </a>
            </div>
          </div>

          <div className="card rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-sunset-orange font-semibold">
                Open Resource Library
              </p>
              <h3 className="mt-1.5 font-heading text-xl sm:text-2xl font-bold text-fg">
                Shareable Competition & Study Guides
              </h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted">
                Explore curated preparation roadmaps, real-world math case studies, and Chennai contest directories authored by INFINITUS members.
              </p>
              <ul className="mt-4 space-y-2 text-xs sm:text-sm">
                <li>
                  <Link href="/blog/how-to-prepare-for-math-competitions-complete-guide" prefetch={true} className="text-fg hover:text-accent font-medium transition-colors">
                    → How to Prepare for Math Competitions — Complete Guide
                  </Link>
                </li>
                <li>
                  <Link href="/blog/mathematical-competitions-in-chennai-complete-guide" prefetch={true} className="text-fg hover:text-accent font-medium transition-colors">
                    → Mathematical Competitions in Chennai — Complete Guide
                  </Link>
                </li>
                <li>
                  <Link href="/blog/best-resources-for-mathematics-learning-and-competition-prep" prefetch={true} className="text-fg hover:text-accent font-medium transition-colors">
                    → Best Resources for Mathematics Learning & Prep
                  </Link>
                </li>
                <li>
                  <Link href="/blog/mathematics-problem-solving-techniques-and-tricks" prefetch={true} className="text-fg hover:text-accent font-medium transition-colors">
                    → 7 Mathematics Problem-Solving Heuristics & Tricks
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <Link href="/blog" prefetch={true} className="btn-ghost !px-4 !py-2 text-xs">
                Browse All 15 Articles
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
