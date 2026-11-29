// INFINITUS Mathematics Club — Enterprise PWA Service Worker (Phase 4)
// Scope: Public shell, static assets, and approved read-only endpoints with zero-downtime offline resilience.

const CACHE_VERSION = 'infinitus-pwa-v2';
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const API_CACHE = `${CACHE_VERSION}-api`;

const PRECACHE_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/brand/icon-192.png',
  '/brand/icon-512.png',
  '/brand/infinitus-og.png',
  '/icon.png',
  '/apple-icon.png',
];

// Explicitly approved public read-only API endpoints for offline resilience
const APPROVED_PUBLIC_API_ROUTES = ['/api/members', '/api/events'];

// 1. Install: pre-cache core application shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
      .catch((err) => console.warn('[PWA SW install precache error]:', err))
  );
});

// 2. Activate: purge obsolete cache versions deterministically
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (!key.startsWith(CACHE_VERSION)) {
              return caches.delete(key);
            }
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

// 3. Fetch Event Handler
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Strict constraint: Only handle GET requests from our origin
  if (request.method !== 'GET' || !request.url.startsWith(self.location.origin)) {
    return;
  }

  const url = new URL(request.url);

  // A. Public API Caching: Only approved read-only routes with network-first + 2.5s timeout fallback
  if (url.pathname.startsWith('/api/')) {
    const isApproved = APPROVED_PUBLIC_API_ROUTES.some((route) => url.pathname === route);
    if (!isApproved) {
      // Security: Never intercept or cache non-approved, telemetry, or private endpoints
      return;
    }

    event.respondWith(handleApprovedApiRequest(request));
    return;
  }

  // B. HTML Page Navigations -> Network-first with cache fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          if (cached) return cached;
          const fallback = await caches.match('/');
          if (fallback) return fallback;
          return new Response(
            '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Offline — INFINITUS</title><style>body{background:#F0E8D8;color:#0B192C;font-family:ui-sans-serif,system-ui,sans-serif;text-align:center;padding:48px 24px}h1{font-family:Georgia,serif;color:#0B192C;margin-bottom:8px}p{color:#556677;font-size:14px;max-width:400px;margin:0 auto}</style></head><body><h1>INFINITUS is Offline</h1><p>You are currently offline. Previously visited pages remain accessible, and data will automatically refresh once your connection is restored.</p></body></html>',
            { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        })
    );
    return;
  }

  // C. Static build chunks & public assets -> Cache-first with background revalidation
  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/brand/') ||
    url.pathname.startsWith('/events/') ||
    url.pathname.startsWith('/team/') ||
    url.pathname.startsWith('/gallery/') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.ico') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.webp')
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const fetchPromise = fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              const clone = networkResponse.clone();
              caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
            }
            return networkResponse;
          })
          .catch(() => null);

        return cached || fetchPromise;
      })
    );
  }
});

/**
 * Handles approved public API requests:
 * 1. Attempts network fetch with a 2.5s timeout.
 * 2. On network success (200 OK + application/json), caches cloned response.
 * 3. On timeout or network failure, falls back to previously cached public API response.
 * 4. If neither network nor cache is available, returns structured 503 JSON with offline metadata.
 */
function handleApprovedApiRequest(request) {
  return new Promise((resolve) => {
    let settled = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      if (!settled) {
        caches.open(API_CACHE).then(async (cache) => {
          const cached = await cache.match(request);
          if (cached && !settled) {
            settled = true;
            resolve(cached);
          }
        });
      }
    }, 2500);

    fetch(request, { signal: controller.signal })
      .then(async (response) => {
        clearTimeout(timeoutId);
        if (response && response.status === 200) {
          const contentType = response.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const clone = response.clone();
            const cache = await caches.open(API_CACHE);
            await cache.put(request, clone);
          }
        }
        if (!settled) {
          settled = true;
          resolve(response);
        }
      })
      .catch(async () => {
        clearTimeout(timeoutId);
        if (!settled) {
          const cache = await caches.open(API_CACHE);
          const cached = await cache.match(request);
          if (cached) {
            settled = true;
            resolve(cached);
            return;
          }
          settled = true;
          resolve(
            new Response(
              JSON.stringify({
                error: 'Service unavailable: Network connection is offline and no cached data is available.',
                offline: true,
                data: [],
              }),
              {
                status: 503,
                headers: {
                  'Content-Type': 'application/json',
                  'X-Infinitus-Offline': 'true',
                },
              }
            )
          );
        }
      });
  });
}
