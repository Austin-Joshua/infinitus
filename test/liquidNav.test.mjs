import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  applyRubberBand,
  computeConcentricDeformedRadii,
  computeConcentricInnerRadius,
  computeNavigationDirection,
  CONCENTRIC_DOCK_METRICS,
  findClosestSlotIndex,
  getRouteIndex,
  stepLiquidMembrane,
} from '../lib/liquidNav.js';

describe('Apple Liquid Navigation Physics & Concentric Geometry', () => {
  it('computes directional navigation polarity for forward, backward, and nested routes', () => {
    assert.equal(getRouteIndex('/'), 0);
    assert.equal(getRouteIndex('/about'), 1);
    assert.equal(getRouteIndex('/events/ramanujan-reimagined'), 2);
    assert.equal(getRouteIndex('/contact'), 5);

    assert.equal(computeNavigationDirection('/', '/about'), 1);
    assert.equal(computeNavigationDirection('/about', '/contact'), 1);
    assert.equal(computeNavigationDirection('/contact', '/'), -1);
    assert.equal(computeNavigationDirection('/gallery', '/events'), -1);
    assert.equal(computeNavigationDirection('/events', '/events/number-hunt'), 1);
    assert.equal(computeNavigationDirection('/events/number-hunt', '/events'), -1);
    assert.equal(computeNavigationDirection('/team', '/team'), 0);
  });

  it('calculates exact concentric inner border radius from outer pill metrics', () => {
    assert.equal(computeConcentricInnerRadius(62, 1, 6), 24);
    assert.equal(CONCENTRIC_DOCK_METRICS.restInnerRadius, 24);
    assert.equal(computeConcentricInnerRadius(20, 4, 8), 0);
  });

  it('deforms corner radii symmetrically for forward vs backward velocity and rests cleanly', () => {
    const rest = computeConcentricDeformedRadii({ velocityPxPerMs: 0, stretchPx: 0 });
    assert.deepEqual(rest, { topLeft: 24, bottomLeft: 24, topRight: 24, bottomRight: 24 });

    const fwd = computeConcentricDeformedRadii({ velocityPxPerMs: 1.0, stretchPx: 14 });
    const rev = computeConcentricDeformedRadii({ velocityPxPerMs: -1.0, stretchPx: 14 });

    // Forward tightens right nose; backward mirrors exact same radii onto left nose
    assert.ok(fwd.topRight < fwd.topLeft);
    assert.equal(fwd.topRight, fwd.bottomRight);
    assert.equal(rev.topLeft, fwd.topRight);
    assert.equal(rev.bottomLeft, fwd.bottomRight);
    assert.equal(rev.topRight, fwd.topLeft);
  });

  it('applies damped rubber-band resistance outside dock track bounds', () => {
    assert.equal(applyRubberBand(100, 30, 300, 0.25), 100);
    assert.equal(applyRubberBand(10, 30, 300, 0.25), 25);
    assert.equal(applyRubberBand(320, 30, 300, 0.25), 305);
  });

  it('stretches leading edge ahead of trailing edge cleanly in both directions and settles', () => {
    const start = {
      left: 0,
      right: 60,
      vLeft: 0,
      vRight: 0,
      scaleY: 1,
      vScaleY: 0,
      settled: true,
    };

    // Simulate 8 frames (~133ms) of rapid forward drag
    let fwd = start;
    for (let f = 1; f <= 8; f += 1) {
      fwd = stepLiquidMembrane(fwd, {
        isDragging: true,
        pointerCenterX: 30 + f * 16,
        pointerVx: 1.1,
        targetLeft: 0,
        targetRight: 60,
        dtMs: 16,
      });
    }
    assert.ok(fwd.right - fwd.left > 60, 'Expected horizontal elongation during forward drag');
    assert.ok(fwd.scaleY < 1, 'Expected volume-preserving vertical compression during stretch');

    // Simulate symmetric backward drag from slot 3
    let rev = { left: 180, right: 240, vLeft: 0, vRight: 0, scaleY: 1, vScaleY: 0, settled: true };
    for (let f = 1; f <= 8; f += 1) {
      rev = stepLiquidMembrane(rev, {
        isDragging: true,
        pointerCenterX: 210 - f * 16,
        pointerVx: -1.1,
        targetLeft: 180,
        targetRight: 240,
        dtMs: 16,
      });
    }
    assert.ok(rev.right - rev.left > 60, 'Expected horizontal elongation during backward drag');
    assert.ok(rev.scaleY < 1, 'Expected vertical compression during backward stretch');

    // Release & settle onto slot 2 (120..180)
    let settling = fwd;
    for (let f = 0; f < 90 && !settling.settled; f += 1) {
      settling = stepLiquidMembrane(settling, {
        isDragging: false,
        targetLeft: 120,
        targetRight: 180,
        dtMs: 16,
      });
    }
    assert.equal(settling.settled, true);
    assert.equal(settling.left, 120);
    assert.equal(settling.right, 180);
    assert.equal(settling.scaleY, 1);
  });

  it('snaps to closest slot with bounded velocity projection', () => {
    const slots = [0, 1, 2, 3, 4, 5].map((i) => ({ left: i * 60, width: 60 }));
    // Center right at 85 (halfway between slot 1 center 90 and slot 0 center 30)
    assert.equal(findClosestSlotIndex(85, slots, 0, 85), 1);
    // Slow pointer at 52 stays on slot 0 (center 30), fast forward flick carries to slot 1 (center 90)
    assert.equal(findClosestSlotIndex(52, slots, 0, 85), 0);
    assert.equal(findClosestSlotIndex(52, slots, 0.9, 85), 1);
    // Fast reverse flick from 68 carries back to slot 0
    assert.equal(findClosestSlotIndex(68, slots, -0.9, 85), 0);
  });
});
