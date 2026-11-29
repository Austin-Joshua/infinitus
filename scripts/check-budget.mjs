/**
 * INFINITUS Performance Budget Checker
 * Workstream B — Phase 4
 *
 * Enforces production performance budgets:
 * 1. Shared First Load JS (gzip): <= 120 kB (verified baseline ~100.6 kB / Next.js 103 kB)
 * 2. Individual Route Page Unique JS (gzip): <= 60 kB per route
 * 3. Public Image Assets: <= 1.5 MB uncompressed per file
 *
 * Usage:
 *   node scripts/check-budget.mjs
 *   npm run check:budget
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const NEXT_DIR = path.join(ROOT, '.next');
const PUBLIC_DIR = path.join(ROOT, 'public');

export const BUDGETS = {
  // Shared First Load JS (gzip) in bytes (120 kB)
  MAX_SHARED_JS_GZIP_BYTES: 120 * 1024,
  // Per-route unique JS beyond common layout (gzip) in bytes (60 kB)
  MAX_ROUTE_JS_GZIP_BYTES: 60 * 1024,
  // Individual image asset limit in bytes (1.5 MB)
  MAX_IMAGE_BYTES: 1.5 * 1024 * 1024,
};

/**
 * Format bytes to human readable kB
 */
export function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} kB`;
}

/**
 * Get gzip size of a file
 */
export function getGzipSize(filePath) {
  if (!fs.existsSync(filePath)) return 0;
  const buffer = fs.readFileSync(filePath);
  return zlib.gzipSync(buffer).length;
}

/**
 * Recursively find image files in a directory
 */
export function findImages(dir) {
  const imageExts = new Set(['.webp', '.png', '.jpg', '.jpeg', '.svg', '.gif', '.avif']);
  const images = [];

  function walk(currentDir) {
    if (!fs.existsSync(currentDir)) return;
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (imageExts.has(ext)) {
          const stats = fs.statSync(fullPath);
          images.push({
            path: fullPath,
            relativePath: path.relative(ROOT, fullPath).replace(/\\/g, '/'),
            sizeBytes: stats.size,
          });
        }
      }
    }
  }

  walk(dir);
  return images;
}

/**
 * Analyze Next.js app build chunks
 */
export function analyzeBuildChunks(nextDir = NEXT_DIR) {
  const appManifestPath = path.join(nextDir, 'app-build-manifest.json');
  const buildManifestPath = path.join(nextDir, 'build-manifest.json');

  if (!fs.existsSync(appManifestPath) || !fs.existsSync(buildManifestPath)) {
    throw new Error(
      `Next.js build manifests not found in ${nextDir}. Please run 'npm run build' first.`
    );
  }

  const appManifest = JSON.parse(fs.readFileSync(appManifestPath, 'utf-8'));
  const buildManifest = JSON.parse(fs.readFileSync(buildManifestPath, 'utf-8'));
  const pages = appManifest.pages || {};

  // 1. Shared First Load JS (Next.js rootMainFiles)
  const sharedChunks = (buildManifest.rootMainFiles || []).filter((c) => c.endsWith('.js'));
  let sharedGzipBytes = 0;
  const chunkDetails = [];

  for (const chunk of sharedChunks) {
    const chunkPath = path.join(nextDir, chunk);
    const gzipSize = getGzipSize(chunkPath);
    sharedGzipBytes += gzipSize;
    chunkDetails.push({ chunk, gzipSize });
  }

  // 2. Common root layout chunks
  const layoutChunks = new Set(pages['/layout'] || []);

  // Primary public user-facing routes
  const primaryRoutes = [
    { route: '/page', label: 'Home (/)' },
    { route: '/about/page', label: 'About (/about)' },
    { route: '/events/page', label: 'Events (/events)' },
    { route: '/team/page', label: 'Team (/team)' },
    { route: '/gallery/page', label: 'Gallery (/gallery)' },
    { route: '/contact/page', label: 'Contact (/contact)' },
    { route: '/events/[id]/page', label: 'Event Detail (/events/[id])' },
  ].filter((item) => pages[item.route]);

  // Analyze per-route unique JS chunks (beyond the shared layout)
  const routeResults = [];
  for (const item of primaryRoutes) {
    const routeChunks = pages[item.route].filter((c) => c.endsWith('.js'));
    const uniqueChunks = routeChunks.filter((c) => !layoutChunks.has(c));
    let routeGzipBytes = 0;

    for (const chunk of uniqueChunks) {
      const chunkPath = path.join(nextDir, chunk);
      routeGzipBytes += getGzipSize(chunkPath);
    }

    routeResults.push({
      route: item.route,
      label: item.label,
      gzipBytes: routeGzipBytes,
      chunkCount: uniqueChunks.length,
      chunks: uniqueChunks,
    });
  }

  return {
    sharedChunks,
    sharedGzipBytes,
    chunkDetails,
    routeResults,
  };
}

/**
 * Run the budget evaluation
 */
export function runBudgetCheck(options = {}) {
  const budgets = { ...BUDGETS, ...options.budgets };
  const nextDir = options.nextDir || NEXT_DIR;
  const publicDir = options.publicDir || PUBLIC_DIR;

  const violations = [];
  const results = {};

  // 1. Build Chunks Check
  try {
    const buildAnalysis = analyzeBuildChunks(nextDir);
    results.build = buildAnalysis;

    if (buildAnalysis.sharedGzipBytes > budgets.MAX_SHARED_JS_GZIP_BYTES) {
      violations.push({
        type: 'SHARED_JS_BUDGET',
        message: `Shared First Load JS exceeds budget: ${formatKb(buildAnalysis.sharedGzipBytes)} > limit of ${formatKb(budgets.MAX_SHARED_JS_GZIP_BYTES)}`,
        actual: buildAnalysis.sharedGzipBytes,
        limit: budgets.MAX_SHARED_JS_GZIP_BYTES,
      });
    }

    for (const routeData of buildAnalysis.routeResults) {
      if (routeData.gzipBytes > budgets.MAX_ROUTE_JS_GZIP_BYTES) {
        violations.push({
          type: 'ROUTE_JS_BUDGET',
          message: `Route '${routeData.label}' unique JS exceeds budget: ${formatKb(routeData.gzipBytes)} > limit of ${formatKb(budgets.MAX_ROUTE_JS_GZIP_BYTES)}`,
          actual: routeData.gzipBytes,
          limit: budgets.MAX_ROUTE_JS_GZIP_BYTES,
          route: routeData.label,
        });
      }
    }
  } catch (err) {
    violations.push({
      type: 'BUILD_MANIFEST_ERROR',
      message: err.message,
    });
  }

  // 2. Image Assets Check
  const images = findImages(publicDir);
  results.images = {
    totalScanned: images.length,
    largestImage: images.slice().sort((a, b) => b.sizeBytes - a.sizeBytes)[0] || null,
  };

  for (const img of images) {
    if (img.sizeBytes > budgets.MAX_IMAGE_BYTES) {
      violations.push({
        type: 'IMAGE_BUDGET',
        message: `Image '${img.relativePath}' exceeds size limit: ${formatKb(img.sizeBytes)} > limit of ${formatKb(budgets.MAX_IMAGE_BYTES)}`,
        actual: img.sizeBytes,
        limit: budgets.MAX_IMAGE_BYTES,
        file: img.relativePath,
      });
    }
  }

  return {
    passed: violations.length === 0,
    violations,
    results,
    budgets,
  };
}

// CLI Execution
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log('\n=== INFINITUS Performance Budget Verification (Phase 4) ===\n');

  const report = runBudgetCheck();

  if (report.results.build) {
    const { sharedGzipBytes, routeResults } = report.results.build;
    console.log('1. Client JavaScript Budgets:');
    console.log(
      `   • Shared First Load JS (gzip): ${formatKb(sharedGzipBytes)} [Limit: ${formatKb(report.budgets.MAX_SHARED_JS_GZIP_BYTES)}] -> ${sharedGzipBytes <= report.budgets.MAX_SHARED_JS_GZIP_BYTES ? 'PASS ✓' : 'FAIL ✗'}`
    );

    console.log('\n   Route-Specific Unique Client JS (gzip):');
    for (const r of routeResults) {
      const pass = r.gzipBytes <= report.budgets.MAX_ROUTE_JS_GZIP_BYTES;
      console.log(
        `     - ${r.label.padEnd(28)}: ${formatKb(r.gzipBytes).padStart(8)} [Limit: ${formatKb(report.budgets.MAX_ROUTE_JS_GZIP_BYTES)}] -> ${pass ? 'PASS ✓' : 'FAIL ✗'}`
      );
    }
  }

  if (report.results.images) {
    const { totalScanned, largestImage } = report.results.images;
    console.log('\n2. Public Image Asset Budgets:');
    console.log(`   • Total public images scanned: ${totalScanned}`);
    if (largestImage) {
      console.log(
        `   • Largest image: ${largestImage.relativePath} (${formatKb(largestImage.sizeBytes)}) [Limit: ${formatKb(report.budgets.MAX_IMAGE_BYTES)}] -> ${largestImage.sizeBytes <= report.budgets.MAX_IMAGE_BYTES ? 'PASS ✓' : 'FAIL ✗'}`
      );
    }
  }

  console.log('\n-----------------------------------------------------------');
  if (report.passed) {
    console.log('✔ All performance budgets passed successfully!\n');
    process.exit(0);
  } else {
    console.error('✖ Performance budget violations detected:');
    for (const v of report.violations) {
      console.error(`  - [${v.type}] ${v.message}`);
    }
    console.error('');
    process.exit(1);
  }
}
