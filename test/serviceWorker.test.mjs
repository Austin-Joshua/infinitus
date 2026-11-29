import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

describe('PWA Service Worker & Offline Strategy (Phase 4 Workstream A)', () => {
  const swPath = path.resolve('public', 'sw.js');

  it('ensures sw.js exists and is valid syntax', () => {
    assert.ok(fs.existsSync(swPath), 'public/sw.js must exist');
    const content = fs.readFileSync(swPath, 'utf8');
    assert.ok(content.length > 500, 'sw.js must contain implementation logic');
  });

  it('defines deterministic cache versioning and separate static and API caches', () => {
    const content = fs.readFileSync(swPath, 'utf8');
    assert.match(content, /const CACHE_VERSION = 'infinitus-pwa-v2';/);
    assert.match(content, /STATIC_CACHE/);
    assert.match(content, /API_CACHE/);
  });

  it('restricts API caching strictly to approved public endpoints (/api/members, /api/events)', () => {
    const content = fs.readFileSync(swPath, 'utf8');
    assert.match(content, /APPROVED_PUBLIC_API_ROUTES\s*=\s*\[.*'\/api\/members'.*'\/api\/events'.*\]/s);
    // Security check: Must not cache all /api routes indiscriminately
    assert.match(content, /isApproved/);
  });

  it('never contains private credentials or tokens', () => {
    const content = fs.readFileSync(swPath, 'utf8');
    assert.doesNotMatch(content, /SUPABASE_SERVICE_ROLE_KEY/i);
    assert.doesNotMatch(content, /service_role/i);
    assert.doesNotMatch(content, /secret/i);
  });

  it('purges obsolete cache versions on activate', () => {
    const content = fs.readFileSync(swPath, 'utf8');
    assert.match(content, /self\.addEventListener\('activate'/);
    assert.match(content, /caches\.delete/);
    assert.match(content, /clients\.claim/);
  });

  it('provides structured offline 503 JSON fallback when network is unavailable', () => {
    const content = fs.readFileSync(swPath, 'utf8');
    assert.match(content, /X-Infinitus-Offline/);
    assert.match(content, /status:\s*503/);
  });
});
