import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BUDGETS,
  formatKb,
  findImages,
  analyzeBuildChunks,
  runBudgetCheck,
} from '../scripts/check-budget.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const NEXT_DIR = path.join(ROOT, '.next');
const PUBLIC_DIR = path.join(ROOT, 'public');

test('performanceBudget: budget constants adhere to Phase 4 directive', () => {
  assert.equal(BUDGETS.MAX_SHARED_JS_GZIP_BYTES, 120 * 1024);
  assert.equal(BUDGETS.MAX_ROUTE_JS_GZIP_BYTES, 60 * 1024);
  assert.equal(BUDGETS.MAX_IMAGE_BYTES, 1.5 * 1024 * 1024);
});

test('performanceBudget: formatKb formats numbers with 1 decimal place', () => {
  assert.equal(formatKb(1024), '1.0 kB');
  assert.equal(formatKb(1536), '1.5 kB');
  assert.equal(formatKb(103 * 1024), '103.0 kB');
});

test('performanceBudget: findImages scans public directory and reports valid images', () => {
  const images = findImages(PUBLIC_DIR);
  assert.ok(images.length > 0, 'public directory should contain image assets');

  for (const img of images) {
    assert.ok(img.path, 'image should have absolute path');
    assert.ok(img.relativePath, 'image should have relativePath');
    assert.ok(typeof img.sizeBytes === 'number' && img.sizeBytes > 0, 'image should have positive sizeBytes');
  }
});

test('performanceBudget: analyzeBuildChunks extracts rootMainFiles and route breakdown', () => {
  const build = analyzeBuildChunks(NEXT_DIR);

  assert.ok(Array.isArray(build.sharedChunks) && build.sharedChunks.length > 0, 'sharedChunks should be non-empty');
  assert.ok(build.sharedGzipBytes > 50 * 1024 && build.sharedGzipBytes < 120 * 1024, 'sharedGzipBytes should be within realistic 50-120 kB window');
  assert.ok(Array.isArray(build.routeResults) && build.routeResults.length > 0, 'routeResults should be non-empty');

  // Verify key routes are analyzed
  const routeLabels = build.routeResults.map((r) => r.label);
  assert.ok(routeLabels.some((l) => l.includes('Home')));
  assert.ok(routeLabels.some((l) => l.includes('About')));
  assert.ok(routeLabels.some((l) => l.includes('Events')));
  assert.ok(routeLabels.some((l) => l.includes('Team')));
});

test('performanceBudget: runBudgetCheck passes against current production build and assets', () => {
  const report = runBudgetCheck({ nextDir: NEXT_DIR, publicDir: PUBLIC_DIR });

  assert.equal(report.passed, true, 'Current build and public assets should pass all budgets');
  assert.equal(report.violations.length, 0, 'There should be 0 budget violations');
});

test('performanceBudget: runBudgetCheck detects simulated budget violations', () => {
  // Test simulated failure when budgets are set unnaturally low
  const strictReport = runBudgetCheck({
    nextDir: NEXT_DIR,
    publicDir: PUBLIC_DIR,
    budgets: {
      MAX_SHARED_JS_GZIP_BYTES: 10 * 1024, // 10 kB (should fail)
      MAX_ROUTE_JS_GZIP_BYTES: 1024,      // 1 kB (should fail)
      MAX_IMAGE_BYTES: 1024,              // 1 kB (should fail)
    },
  });

  assert.equal(strictReport.passed, false, 'Simulated low budgets should fail');
  assert.ok(
    strictReport.violations.some((v) => v.type === 'SHARED_JS_BUDGET'),
    'Should report shared JS violation'
  );
  assert.ok(
    strictReport.violations.some((v) => v.type === 'ROUTE_JS_BUDGET'),
    'Should report route JS violation'
  );
  assert.ok(
    strictReport.violations.some((v) => v.type === 'IMAGE_BUDGET'),
    'Should report image budget violation'
  );
});
