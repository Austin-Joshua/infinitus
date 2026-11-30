import Link from 'next/link';
import { COPY, SITE, SOCIAL } from '@/lib/site';
import NewsletterSignup from '@/components/ui/NewsletterSignup';
import Reveal from '@/components/ui/Reveal';

/**
 * Reusable full-format action card with title, description, and direct action button.
 */
function ContactActionCard({
  badge,
  title,
  value,
  description,
  buttonLabel,
  href,
  external = false,
  primary = false,
}) {
  return (
    <div className="card card-hover group relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 sm:p-8 transition-all duration-300">
      <div>
        {badge && (
          <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
            {badge}
          </span>
        )}
        <h2 className="mt-1 font-heading text-xl sm:text-2xl font-bold text-fg">
          {title}
        </h2>
        {value && (
          <p className="mt-1 font-mono text-sm sm:text-base font-semibold text-sunset-orange break-all">
            {value}
          </p>
        )}
        {description && (
          <p className="mt-2.5 text-sm leading-relaxed text-muted">
            {description}
          </p>
        )}
      </div>

      <div className="mt-6 pt-2">
        <a
          href={href}
          {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}
          className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 active:scale-95 ${
            primary
              ? 'btn-primary w-full sm:w-auto'
              : 'border border-fg/15 bg-fg/5 text-fg hover:bg-fg/10 hover:border-fg/30 w-full sm:w-auto'
          }`}
        >
          {buttonLabel}
        </a>
      </div>
    </div>
  );
}

/** Body of the Contact page. */
export default function ContactSection() {
  const { contact } = COPY;

  return (
    <section className="section !pt-2 sm:!pt-3 pb-16 sm:pb-24">
      <div className="container-x max-w-5xl">
        {/* Top Section: Recruitment & Query Forms */}
        <Reveal>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {/* 1. Core Member Recruitment Form */}
            <ContactActionCard
              badge={contact.recruitmentBadge || 'Recruitment 2026–27'}
              title={contact.recruitmentTitle || 'Core Member Recruitment 2026–27'}
              description={contact.recruitmentBody}
              buttonLabel={contact.recruitmentCta || 'Apply for Core Team'}
              href={SOCIAL.recruitmentForm}
              external
              primary
            />

            {/* 2. Website & Club Queries Form */}
            <ContactActionCard
              badge={contact.queriesBadge || 'General Queries'}
              title={contact.formTitle}
              description={contact.formBody}
              buttonLabel={contact.formCta}
              href={SOCIAL.queriesForm}
              external
              primary
            />
          </div>
        </Reveal>

        {/* Find Us Section: Social & Direct Reachout Cards */}
        <div className="mt-12 sm:mt-16">
          <Reveal delay={0.1}>
            <p className="font-mono text-xs uppercase tracking-widest text-muted">
              {contact.findUsHeading || 'Find Us'}
            </p>
          </Reveal>

          <Reveal delay={0.15}>
            <div className="mt-4 sm:mt-5 grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
              {/* 3. Email Card */}
              <ContactActionCard
                badge={contact.emailBadge || 'Email'}
                title={contact.emailTitle || 'Email Us'}
                value={SITE.contactEmail}
                description={contact.emailBody}
                buttonLabel={contact.emailCta || 'Send Email'}
                href={`mailto:${SITE.contactEmail}`}
              />

              {/* 4. Instagram Card */}
              <ContactActionCard
                badge={contact.instagramBadge || 'Instagram'}
                title={contact.instagramTitle || 'Instagram'}
                value={SOCIAL.instagramHandle}
                description={contact.instagramBody}
                buttonLabel={contact.instagramCta || 'Follow on Instagram'}
                href={SOCIAL.instagram}
                external
              />
            </div>
          </Reveal>
        </div>

        {/* Communication Expectations, Recruitment Guide & FAQ Links */}
        <div className="mt-12 card rounded-2xl border border-fg/15 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-accent font-semibold">
              Collaborations & Responses
            </p>
            <h2 className="mt-1 font-heading text-xl sm:text-2xl font-bold text-fg">
              Questions About Joining, Partnerships, or Upcoming Contests?
            </h2>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted">
              Club leadership reviews recruitment applications and collaboration emails within 2–3 academic working days. Inter-collegiate math clubs, school coordinators, and speakers are welcome to write directly to {SITE.contactEmail}.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link href="/blog/frequently-asked-questions-about-infinitus-math-club" prefetch={true} className="btn-ghost !px-4 !py-2 text-xs">
              Read Club FAQ
            </Link>
            <Link href="/blog/how-to-join-infinitus-math-club-at-rit" prefetch={true} className="btn-primary !px-4 !py-2 text-xs">
              Joining Guide
            </Link>
          </div>
        </div>

        {/* Ways to Engage & Campus Information (prevents thin-page classification & aids Phase 3 collaborations) */}
        <section aria-labelledby="contact-pathways-heading" className="mt-12 space-y-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent font-semibold">
              Student Wings & Partnerships
            </p>
            <h2 id="contact-pathways-heading" className="mt-1 font-heading text-xl sm:text-2xl font-bold text-fg">
              How Students, Faculty & Partner Clubs Work With INFINITUS
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            <div className="card rounded-2xl p-5 sm:p-6">
              <h3 className="font-heading text-lg font-bold text-fg">Olympiad & Contest Participation</h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted">
                Open to students across CSE, AIDS, ECE, EEE, Mechanical, and Biotechnology at Rajalakshmi Institute of Technology, Chennai. Follow <Link href="/events" prefetch={true} className="text-accent hover:underline">upcoming campus events</Link> for relay teams and quiz rounds.
              </p>
            </div>
            <div className="card rounded-2xl p-5 sm:p-6">
              <h3 className="font-heading text-lg font-bold text-fg">Workshops & Technical Software</h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted">
                Practical sessions covering Scilab simulations, algorithmic logic, and mathematical web engineering built by the <Link href="/team" prefetch={true} className="text-accent hover:underline">Core Committee</Link> across six operational wings.
              </p>
            </div>
            <div className="card rounded-2xl p-5 sm:p-6">
              <h3 className="font-heading text-lg font-bold text-fg">Inter-College & School Outreach</h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted">
                Student chapters and high schools across Chennai can coordinate joint symposiums, guest lectures, and Math Bee championships such as <Link href="/blog/event-report-shinka-strikers-2026" prefetch={true} className="text-accent hover:underline">SHINKA — Strikers 2026</Link>.
              </p>
            </div>
            <div className="card rounded-2xl p-5 sm:p-6">
              <h3 className="font-heading text-lg font-bold text-fg">Campus Venue & Correspondence</h3>
              <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted">
                Rajalakshmi Institute of Technology (RIT), Chennai, Tamil Nadu, India. Official correspondence via <a href={`mailto:${SITE.contactEmail}`} className="text-accent hover:underline">{SITE.contactEmail}</a> or <Link href="/about" prefetch={true} className="text-accent hover:underline">institutional club overview</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* Newsletter Digest Opt-In */}
        <div className="mt-10">
          <NewsletterSignup compact />
        </div>
      </div>
    </section>
  );
}
