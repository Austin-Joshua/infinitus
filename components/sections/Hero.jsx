'use client';

import { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform } from 'framer-motion';
import { COPY, SOCIAL } from '@/lib/site';
import { EASE, introDelay } from '@/lib/motion';
import HeroMathCanvas from '@/components/ui/HeroMathCanvas';
import SplitText from '@/components/ui/SplitText';
import Counter from '@/components/ui/Counter';

export default function Hero({ stats = [] }) {
  const ref = useRef(null);
  const [start] = useState(introDelay);
  const [cursorFlux, setCursorFlux] = useState({ x: -1000, y: -1000, active: false });
  const [isMobile, setIsMobile] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const figureY = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handlePointerMove = (e) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setCursorFlux({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    setCursorFlux((prev) => ({ ...prev, active: false }));
  };

  const rise = (delay) => ({
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.18, delay: Math.min(delay * 0.1, 0.04), ease: EASE.out },
  });

  return (
    <section
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative overflow-hidden pb-6 pt-20 sm:pb-8 sm:pt-24"
    >
      <div aria-hidden="true" className="graph-paper pointer-events-none absolute inset-0" />

      {/* Subtle cursor-responsive mathematical flux reveal (Video 1.1 / 2.1) */}
      {cursorFlux.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300 opacity-70 dark:opacity-50"
          style={{
            background: `radial-gradient(380px circle at ${cursorFlux.x}px ${cursorFlux.y}px, rgba(255, 122, 26, 0.09), transparent 75%)`,
          }}
        />
      )}

      <div className="container-x relative">
        <div className="grid w-full min-w-0 max-w-full grid-cols-1 gap-8 sm:gap-10 pt-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center lg:gap-16">
          <div className="w-full min-w-0 max-w-xl lg:max-w-none text-center lg:text-left mx-auto lg:mx-0">
            <motion.h1
              {...rise(0.3)}
              className="font-heading text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-fg leading-[1.18] heading-balance break-words"
            >
              <span className="sr-only">
                INFINITUS, the Mathematics Club of Rajalakshmi Institute of Technology, Chennai:{' '}
              </span>
              <span className="block sm:inline">
                <SplitText text="Where logic" by="word" stagger={0.012} />
              </span>{' '}
              <span className="block sm:inline">
                <SplitText text="meets innovation" by="word" stagger={0.012} delay={0.024} />
              </span>
            </motion.h1>
            <motion.p {...rise(0.5)} className="lede mt-4 sm:mt-5 max-w-lg mx-auto lg:mx-0 text-sm sm:text-base leading-relaxed break-words">
              {COPY.hero.support}
            </motion.p>
            <motion.div {...rise(0.65)} className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-4 max-w-full">
              {/* Primary CTA: Join Club (Direct Google Form Link) */}
              <a
                href={SOCIAL.recruitmentForm || '/contact'}
                target={SOCIAL.recruitmentForm ? '_blank' : undefined}
                rel={SOCIAL.recruitmentForm ? 'noreferrer noopener' : undefined}
                className="btn-primary text-xs sm:text-sm"
              >
                Join the Club
              </a>
              {/* Secondary CTA: Official Instagram Handle */}
              <a
                href={SOCIAL.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost text-xs sm:text-sm"
              >
                Follow on Instagram
              </a>
              {/* Tertiary CTA: Text Link */}
              <div className="w-full sm:w-auto flex justify-center lg:justify-start mt-0.5 sm:mt-0">
                <Link
                  href="/events"
                  prefetch={true}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-muted hover:text-fg transition-colors py-1"
                >
                  Explore events
                </Link>
              </div>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: EASE.out }}
            style={{ y: isMobile ? 0 : figureY }}
            className="flex items-center justify-center max-w-xl lg:max-w-none w-full min-w-0"
          >
            <HeroMathCanvas className="w-full min-w-0" />
          </motion.div>
        </div>

        {stats.length > 0 && (
          <motion.dl {...rise(0.8)} className="card mt-10 sm:mt-12 grid grid-cols-3 rounded-2xl p-3 sm:p-6 w-full min-w-0">
            {stats.map((stat, i) => (
              <div key={stat.label} className={`flex flex-col-reverse py-2 sm:py-3 min-w-0 ${i ? 'border-l border-fg/10 pl-2 sm:pl-8' : ''}`}>
                <dt className="mt-1 text-[10px] sm:text-xs text-muted font-mono truncate sm:overflow-visible">{stat.label}</dt>
                <dd className="font-heading text-xl sm:text-3xl lg:text-5xl font-bold text-fg tabular-nums">
                  <Counter value={stat.value} />
                </dd>
              </div>
            ))}
          </motion.dl>
        )}
      </div>
    </section>
  );
}
