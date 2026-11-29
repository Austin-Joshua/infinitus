import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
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

/**
 * Creates a deterministic mock Next.js build fixture in a temporary directory.
 * Allows unit tests to verify manifest parsing and budget calculations in pre-build CI phases.
 */
function createMockNextBuild() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'next-budget-mock-'));
  const chunksDir = path.join(tmpDir, 'static', 'chunks');
  fs.mkdirSync(chunksDir, { recursive: true });

  // Create mock chunks with deterministic sizes
  fs.writeFileSync(path.join(chunksDir, 'main.js'), Buffer.alloc(60 * 1024, 'm'));
  fs.writeFileSync(path.join(chunksDir, 'page-home.js'), Buffer.alloc(15 * 1024, 'h'));
  fs.writeFileSync(path.join(chunksDir, 'page-about.js'), Buffer.alloc(10 * 1024, 'a'));
  fs.writeFileSync(path.join(chunksDir, 'page-events.js'), Buffer.alloc(12 * 1024, 'e'));
  fs.writeFileSync(path.join(chunksDir, 'page-team.js'), Buffer.alloc(8 * 1024, 't'));

  const appBuildManifest = {
    pages: {
      '/page': ['static/chunks/main.js', 'static/chunks/page-home.js'],
      '/about/page': ['static/chunks/main.js', 'static/chunks/page-about.js'],
      '/events/page': ['static/chunks/main.js', 'static/chunks/page-events.js'],
      '/team/page': ['static/chunks/main.js', 'static/chunks/page-team.js'],
    },
  };

  const buildManifest = {
    rootMainFiles: ['static/chunks/main.js'],
  };

  fs.writeFileSync(
    path.join(tmpDir, 'app-build-manifest.json'),
    JSON.stringify(appBuildManifest, null, 2)
  );
  fs.writeFileSync(
    path.join(tmpDir, 'build-manifest.json'),
    JSON.stringify(buildManifest, null, 2)
  );

  return {
    dir: tmpDir,
    cleanup: () => {
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      } catch {
        // ignore cleanup errors
      }
    },
  };
}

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
  const mock = createMockNextBuild();
  try {
    const build = analyzeBuildChunks(mock.dir);

    assert.ok(Array.isArray(build.sharedChunks) && build.sharedChunks.length > 0, 'sharedChunks should be non-empty');
    assert.ok(build.sharedGzipBytes > 0 && build.sharedGzipBytes < 120 * 1024, 'sharedGzipBytes should be within realistic window');
    assert.ok(Array.isArray(build.routeResults) && build.routeResults.length > 0, 'routeResults should be non-empty');

    // Verify key routes are analyzed
    const routeLabels = build.routeResults.map((r) => r.label);
    assert.ok(routeLabels.some((l) => l.includes('Home')));
    assert.ok(routeLabels.some((l) => l.includes('About')));
    assert.ok(routeLabels.some((l) => l.includes('Events')));
    assert.ok(routeLabels.some((l) => l.includes('Team')));
  } finally {
    mock.cleanup();
  }
});

test('performanceBudget: runBudgetCheck passes against valid build and public assets', () => {
  const hasRealBuild =
    fs.existsSync(path.join(NEXT_DIR, 'build-manifest.json')) &&
    fs.existsSync(path.join(NEXT_DIR, 'app-build-manifest.json'));

  const testDir = hasRealBuild ? NEXT_DIR : createMockNextBuild().dir;
  const isMock = !hasRealBuild;

  try {
    const report = runBudgetCheck({ nextDir: testDir, publicDir: PUBLIC_DIR });

    assert.equal(report.passed, true, 'Valid build and public assets should pass all budgets');
    assert.equal(report.violations.length, 0, 'There should be 0 budget violations');
  } finally {
    if (isMock) {
      try {
        fs.rmSync(testDir, { recursive: true, force: true });
      } catch {
        // ignore
      }
    }
  }
});

test('performanceBudget: runBudgetCheck detects simulated budget violations', () => {
  const mock = createMockNextBuild();
  try {
    // Test simulated failure when budgets are set unnaturally low
    const strictReport = runBudgetCheck({
      nextDir: mock.dir,
      publicDir: PUBLIC_DIR,
      budgets: {
        MAX_SHARED_JS_GZIP_BYTES: 10, // 10 bytes (should fail)
        MAX_ROUTE_JS_GZIP_BYTES: 10,  // 10 bytes (should fail)
        MAX_IMAGE_BYTES: 10,          // 10 bytes (should fail)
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
  } finally {
    mock.cleanup();
  }
});
