/**
 * Apple-Inspired Liquid Navigation Physics & Concentric Geometry Engine
 *
 * Pure, frame-rate independent (rAF) mathematical primitives for:
 * - Route ordering & directional transition vectors
 * - Dual-edge asymmetric leading/trailing membrane physics
 * - Volume-preserving vertical squish during horizontal stretch
 * - Concentric border-radius geometry calculations (R_inner = R_outer - border - padding)
 * - Velocity-aware magnetic slot snapping & rubber-band boundary resistance
 */

export const NAV_ROUTE_ORDER = ['/', '/about', '/events', '/team', '/gallery', '/contact'];

export const CONCENTRIC_DOCK_METRICS = {
  outerHeight: 62, // 48px track height + 2 * 6px vertical padding + 2 * 1px border
  borderWidth: 1,
  paddingY: 6,
  paddingX: 6,
  // Concentric inner pill radius = (62 / 2) - 1 - 6 = 24px (equals trackHeight / 2)
  get restInnerRadius() {
    return computeConcentricInnerRadius(this.outerHeight, this.borderWidth, this.paddingY);
  },
};

/**
 * Exact concentric inner corner radius:
 * R_inner = max(0, (outerHeight / 2) - borderWidth - paddingY).
 */
export function computeConcentricInnerRadius(outerHeight, borderWidth = 1, paddingY = 6) {
  return Math.max(0, outerHeight / 2 - borderWidth - paddingY);
}

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function normalizePathname(path) {
  if (!path || typeof path !== 'string') return '/';
  const [clean] = path.split(/[?#]/);
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean || '/';
}

/**
 * Resolve navigation index (0..5) for a given pathname, or -1 if outside primary nav.
 */
export function getRouteIndex(pathname, routes = NAV_ROUTE_ORDER) {
  const clean = normalizePathname(pathname);
  for (let i = 0; i < routes.length; i += 1) {
    const href = routes[i];
    if (href === '/') {
      if (clean === '/') return i;
    } else if (clean === href || clean.startsWith(`${href}/`)) {
      return i;
    }
  }
  return -1;
}

/**
 * Compute directional motion polarity (+1 forward, -1 backward, 0 neutral/same)
 * between any two routes or hierarchical subpages.
 */
export function computeNavigationDirection(fromPath, toPath, routes = NAV_ROUTE_ORDER) {
  const fromClean = normalizePathname(fromPath);
  const toClean = normalizePathname(toPath);
  if (fromClean === toClean) return 0;

  const fromIdx = getRouteIndex(fromClean, routes);
  const toIdx = getRouteIndex(toClean, routes);

  if (fromIdx !== -1 && toIdx !== -1 && fromIdx !== toIdx) {
    return toIdx > fromIdx ? 1 : -1;
  }

  // Hierarchical drill-down (e.g., /events -> /events/ramanujan-reimagined)
  if (toClean.startsWith(`${fromClean}/`)) return 1;
  if (fromClean.startsWith(`${toClean}/`)) return -1;

  return 0;
}

/**
 * Elastic rubber-band damping past track edges so boundary hits feel cushioned.
 */
export function applyRubberBand(value, min, max, resistance = 0.24) {
  if (value < min) return min + (value - min) * resistance;
  if (value > max) return max + (value - max) * resistance;
  return value;
}

/**
 * Pick the closest slot index using position + bounded velocity lookahead.
 * Prevents erratic multi-tab jumping while rewarding quick intentional flicks.
 */
export function findClosestSlotIndex(centerX, slots, velocityPxPerMs = 0, projectionMs = 85) {
  if (!Array.isArray(slots) || slots.length === 0) return 0;

  const avgWidth =
    slots.reduce((acc, s) => acc + (s.width || 0), 0) / Math.max(1, slots.length);
  const maxProjection = avgWidth * 0.58;
  const lookaheadOffset = clamp(velocityPxPerMs * projectionMs, -maxProjection, maxProjection);
  const projectedX = centerX + lookaheadOffset;

  let closestIndex = 0;
  let minDistance = Infinity;

  for (let i = 0; i < slots.length; i += 1) {
    const slotCenter = slots[i].left + slots[i].width / 2;
    const dist = Math.abs(projectedX - slotCenter);
    if (dist < minDistance) {
      minDistance = dist;
      closestIndex = i;
    }
  }

  return closestIndex;
}

/**
 * Compute concentric inner corner radii with directional hydrodynamic deformation.
 * At rest (velocity = 0), all four corners match CONCENTRIC_DOCK_METRICS.restInnerRadius.
 */
export function computeConcentricDeformedRadii({
  velocityPxPerMs = 0,
  stretchPx = 0,
  restRadius = CONCENTRIC_DOCK_METRICS.restInnerRadius,
}) {
  const absV = Math.abs(velocityPxPerMs);
  const speedNorm = clamp(absV / 1.4, 0, 1);
  const stretchNorm = clamp(Math.abs(stretchPx) / 28, 0, 1);

  // Leading corners sharpen subtly into a fluid meniscus nose; trailing corners stay full
  const leadTighten = (speedNorm * 3.5 + stretchNorm * 2.0);
  const rLead = clamp(restRadius - leadTighten, Math.max(14, restRadius - 5.5), restRadius);
  const rTrail = clamp(restRadius - speedNorm * 0.8, Math.max(16, restRadius - 1.5), restRadius);

  if (velocityPxPerMs >= 0.02) {
    return {
      topLeft: rTrail,
      bottomLeft: rTrail,
      topRight: rLead,
      bottomRight: rLead,
    };
  }
  if (velocityPxPerMs <= -0.02) {
    return {
      topLeft: rLead,
      bottomLeft: rLead,
      topRight: rTrail,
      bottomRight: rTrail,
    };
  }

  return {
    topLeft: restRadius,
    bottomLeft: restRadius,
    topRight: restRadius,
    bottomRight: restRadius,
  };
}

/**
 * Advance the dual-edge liquid membrane simulation by dtMs.
 * Mutates a shallow copy / returns next state cleanly without allocations in hot paths.
 */
export function stepLiquidMembrane(current, {
  isDragging = false,
  pointerCenterX = 0,
  pointerVx = 0, // px/ms
  targetLeft = 0,
  targetRight = 56,
  dtMs = 16.67,
}) {
  const dt = clamp(dtMs, 4, 32) / 1000;
  const targetWidth = Math.max(24, targetRight - targetLeft);

  let desiredLeft = targetLeft;
  let desiredRight = targetRight;
  let kLeft = 390;
  let dLeft = 24;
  let kRight = 390;
  let dRight = 24;

  if (isDragging) {
    const halfW = targetWidth / 2;
    const stretchLead = clamp(pointerVx * 18, -22, 22);

    if (pointerVx >= 0.015) {
      // Moving forward (right): right edge leads tightly, left edge flows behind
      desiredRight = pointerCenterX + halfW + stretchLead;
      desiredLeft = pointerCenterX - halfW;
      kRight = 680;
      dRight = 36;
      kLeft = 210;
      dLeft = 25;
    } else if (pointerVx <= -0.015) {
      // Moving backward (left): left edge leads tightly, right edge flows behind
      desiredLeft = pointerCenterX - halfW + stretchLead;
      desiredRight = pointerCenterX + halfW;
      kLeft = 680;
      dLeft = 36;
      kRight = 210;
      dRight = 25;
    } else {
      // Held steady: symmetric tight tracking
      desiredLeft = pointerCenterX - halfW;
      desiredRight = pointerCenterX + halfW;
      kLeft = 520;
      dLeft = 32;
      kRight = 520;
      dRight = 32;
    }
  }

  // Semi-implicit Euler spring integration for both horizontal edges
  const aLeft = kLeft * (desiredLeft - current.left) - dLeft * current.vLeft;
  const nextVLeft = current.vLeft + aLeft * dt;
  const nextLeft = current.left + nextVLeft * dt;

  const aRight = kRight * (desiredRight - current.right) - dRight * current.vRight;
  const nextVRight = current.vRight + aRight * dt;
  const nextRight = Math.max(nextLeft + 26, current.right + nextVRight * dt);

  // Volume preservation: compress vertically as horizontal droplet stretches
  const currentWidth = nextRight - nextLeft;
  const stretchRatio = clamp(currentWidth / targetWidth, 0.85, 1.55);
  const desiredScaleY = clamp(1 / Math.pow(stretchRatio, 0.28), 0.87, 1.045);

  const aScaleY = 340 * (desiredScaleY - current.scaleY) - 22 * current.vScaleY;
  const nextVScaleY = current.vScaleY + aScaleY * dt;
  const nextScaleY = clamp(current.scaleY + nextVScaleY * dt, 0.84, 1.07);

  const edgeVelocityAvg = (nextVLeft + nextVRight) / 2000; // px/ms
  const settled =
    !isDragging &&
    Math.abs(nextLeft - targetLeft) < 0.12 &&
    Math.abs(nextRight - targetRight) < 0.12 &&
    Math.abs(nextVLeft) < 0.4 &&
    Math.abs(nextVRight) < 0.4 &&
    Math.abs(nextScaleY - 1) < 0.002;

  if (settled) {
    return {
      left: targetLeft,
      right: targetRight,
      vLeft: 0,
      vRight: 0,
      scaleY: 1,
      vScaleY: 0,
      edgeVelocityPxPerMs: 0,
      stretchPx: 0,
      settled: true,
    };
  }

  return {
    left: nextLeft,
    right: nextRight,
    vLeft: nextVLeft,
    vRight: nextVRight,
    scaleY: nextScaleY,
    vScaleY: nextVScaleY,
    edgeVelocityPxPerMs: isDragging ? pointerVx : edgeVelocityAvg,
    stretchPx: currentWidth - targetWidth,
    settled: false,
  };
}
