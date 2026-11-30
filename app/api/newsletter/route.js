import { NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rateLimit';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isSameOrigin(request) {
  const secFetchSite = request.headers.get('sec-fetch-site');
  if (secFetchSite && secFetchSite !== 'same-origin') {
    return false;
  }

  const origin = request.headers.get('origin');
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      const requestHost = request.headers.get('host') || request.nextUrl.host;
      if (originHost !== requestHost) {
        return false;
      }
    } catch {
      return false;
    }
  }

  return true;
}

const SECURITY_HEADERS = {
  'X-Robots-Tag': 'noindex, nofollow',
  'X-Content-Type-Options': 'nosniff',
};

/**
 * Newsletter subscription intake endpoint (Phase 3 Task 3.5).
 * Enforces same-origin, payload ceiling, rate limits, strict email validation,
 * and optional forwarding to an external ESP webhook (`NEWSLETTER_WEBHOOK_URL`).
 */
export async function POST(request) {
  if (!isSameOrigin(request)) {
    return NextResponse.json(
      { error: 'Cross-origin requests forbidden' },
      { status: 403, headers: SECURITY_HEADERS }
    );
  }

  const contentLength = request.headers.get('content-length');
  if (contentLength && parseInt(contentLength, 10) > 512) {
    return NextResponse.json(
      { error: 'Payload Too Large' },
      { status: 413, headers: SECURITY_HEADERS }
    );
  }

  const rl = await checkRateLimit(request, { limit: 10, windowMs: 60 * 1000 });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many subscription attempts. Please wait a minute.' },
      {
        status: 429,
        headers: {
          ...SECURITY_HEADERS,
          'Retry-After': String(rl.reset),
          'X-RateLimit-Limit': '10',
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': String(rl.reset),
        },
      }
    );
  }

  let rawText = '';
  try {
    rawText = await request.text();
  } catch {
    return NextResponse.json(
      { error: 'Unable to read request body' },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  if (!rawText || Buffer.byteLength(rawText, 'utf8') > 512) {
    return NextResponse.json(
      { error: 'Invalid payload size' },
      { status: rawText ? 413 : 400, headers: SECURITY_HEADERS }
    );
  }

  let body;
  try {
    body = JSON.parse(rawText);
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON payload' },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const source = typeof body?.source === 'string' ? body.source.slice(0, 64) : 'website';

  if (!EMAIL_RE.test(email) || email.length > 160) {
    return NextResponse.json(
      { error: 'Please enter a valid email address.' },
      { status: 400, headers: SECURITY_HEADERS }
    );
  }

  let deliveredToEsp = false;
  const webhookUrl = process.env.NEWSLETTER_WEBHOOK_URL;
  if (webhookUrl && webhookUrl.startsWith('https://')) {
    try {
      const espRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, source, club: 'INFINITUS RIT', subscribedAt: new Date().toISOString() }),
        signal: AbortSignal.timeout(5000),
      });
      deliveredToEsp = espRes.ok;
    } catch {
      deliveredToEsp = false;
    }
  }

  // Log anonymized domain telemetry without storing raw personal emails in logs
  const domain = email.split('@')[1] || 'unknown';
  console.info('[newsletter-signup]', JSON.stringify({ domain, source, deliveredToEsp, t: Date.now() }));

  return NextResponse.json(
    {
      ok: true,
      mode: deliveredToEsp ? 'esp' : 'recorded',
    },
    { status: 200, headers: SECURITY_HEADERS }
  );
}
