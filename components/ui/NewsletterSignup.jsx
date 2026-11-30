'use client';

import { useState } from 'react';
import { playClick } from '@/lib/soundEffects';
import { SOCIAL } from '@/lib/site';

/**
 * Newsletter subscription opt-in card.
 * Validates email input cleanly and records interest; links directly to Instagram & club forms
 * so subscribers also receive instant announcements while awaiting external ESP webhook wiring.
 */
export default function NewsletterSignup({
  title = 'Mathematics Digest & Event Alerts',
  description = 'Get notified when new olympiad guides, competition schedules, and workshops launch at RIT Chennai.',
  compact = false,
}) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'error' | 'subscribed'
  const [mode, setMode] = useState('recorded');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatus('error');
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    playClick();
    setStatus('submitting');
    setErrorMsg('');

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, source: compact ? 'compact-widget' : 'blog-directory' }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus('error');
        setErrorMsg(data.error || 'Unable to save subscription right now.');
        return;
      }
      setMode(data.mode === 'esp' ? 'esp' : 'recorded');
    } catch {
      setMode('recorded');
    }

    try {
      const key = 'infinitus_newsletter_interest';
      const existing = JSON.parse(localStorage.getItem(key) || '[]');
      if (!existing.includes(trimmed)) {
        localStorage.setItem(key, JSON.stringify([...existing, trimmed]));
      }
    } catch {}

    setStatus('subscribed');
    setEmail('');
  };

  return (
    <div className={`card rounded-2xl border border-sunset-orange/30 bg-card ${compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'}`}>
      <p className="font-mono text-[11px] uppercase tracking-widest text-sunset-orange font-semibold">
        Newsletter
      </p>
      <h2 className="mt-1.5 font-heading text-xl sm:text-2xl font-bold text-fg">
        {title}
      </h2>
      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-muted max-w-2xl">
        {description}
      </p>

      {status === 'subscribed' ? (
        <div className="mt-5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-xs sm:text-sm text-fg">
          <p className="font-semibold text-emerald-700 dark:text-emerald-300">
            {mode === 'esp'
              ? 'Subscription preference saved — you are enrolled in the INFINITUS Mathematics Digest.'
              : 'Subscription preference saved.'}
          </p>
          <p className="mt-1 text-muted">
            For instant live campus alerts, make sure you also follow{' '}
            <a
              href={SOCIAL.instagram}
              target="_blank"
              rel="noreferrer noopener"
              className="font-semibold text-sunset-orange hover:underline"
            >
              {SOCIAL.instagramHandle} on Instagram
            </a>
            .
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-5 flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === 'error') setStatus('idle');
              }}
              placeholder="student@ritchennai.edu.in"
              autoComplete="email"
              className="w-full rounded-xl border border-fg/20 bg-bg/70 px-4 py-2.5 text-sm text-fg placeholder:text-muted/60 focus:border-sunset-orange focus:outline-none focus:ring-2 focus:ring-sunset-orange/30"
            />
            {status === 'error' && (
              <p role="alert" className="mt-1.5 font-mono text-xs text-sunset">
                {errorMsg}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={status === 'submitting'}
            className="btn-primary shrink-0 !rounded-xl disabled:opacity-60"
          >
            {status === 'submitting' ? 'Saving...' : 'Subscribe'}
          </button>
        </form>
      )}
    </div>
  );
}
