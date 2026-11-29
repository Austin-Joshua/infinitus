import { COPY, SOCIAL } from '@/lib/site';
import Reveal, { Stagger, StaggerItem } from '@/components/ui/Reveal';
import SplitText from '@/components/ui/SplitText';
import MathHistoryTimeline from '@/components/sections/MathHistoryTimeline';
import Journey from '@/components/sections/Journey';

/** Body of the About page: mission statement, what we do, and the timeline. */
export default function AboutUs() {
  const { about } = COPY;

  return (
    <>
      <section id="mission" className="relative overflow-hidden pb-8 pt-20 sm:pb-10 sm:pt-28 scroll-mt-20">
        <div aria-hidden="true" className="graph-paper pointer-events-none absolute inset-0" />
        <div className="container-x relative grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-16">
          <h1 className="font-heading text-3xl font-bold leading-[1.15] text-fg sm:text-4xl lg:text-5xl tracking-tight">
            <SplitText text={about.statement} onView stagger={0.012} />{' '}
            <SplitText text={about.statementAccent} onView delay={0.04} className="italic text-accent" />
          </h1>
          <Reveal delay={0.04} className="space-y-4 self-end text-sm sm:text-base leading-relaxed text-muted">
            <p className="text-fg/90 font-medium">{about.body}</p>
            <p>{about.bodySecondary}</p>
          </Reveal>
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
                    Listen on Instagram <span aria-hidden="true">↗</span>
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
    </>
  );
}
