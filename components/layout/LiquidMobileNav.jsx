'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Link from 'next/link';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'framer-motion';
import { useNavigationMotion } from '@/components/ui/NavigationMotionProvider';
import {
  applyRubberBand,
  clamp,
  computeConcentricDeformedRadii,
  CONCENTRIC_DOCK_METRICS,
  findClosestSlotIndex,
  getRouteIndex,
  stepLiquidMembrane,
} from '@/lib/liquidNav';
import { playClick, triggerHaptic } from '@/lib/soundEffects';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const DRAG_ACTIVATION_PX = 5;

/**
 * Apple-inspired Liquid Glass floating mobile navigation capsule.
 *
 * Physics architecture:
 * - Zero React re-renders per drag frame: 60/120fps motion updates drive Framer MotionValues
 *   inside a requestAnimationFrame spring simulation.
 * - Asymmetric dual-edge membrane: leading edge tracks velocity with snappy response while
 *   trailing edge exhibits viscous lag, producing natural horizontal elongation and
 *   volume-preserving vertical compression.
 * - Concentric border-radius geometry: resting pill radius equals outerRadius - border - inset.
 */
export default function LiquidMobileNav({ items, pathname, onPrefetch }) {
  const prefersReducedMotion = useReducedMotion();
  const motionCtx = useNavigationMotion();
  const navigateWithMotion = motionCtx?.navigateWithMotion;

  const activeRouteIndex = useMemo(() => {
    const idx = getRouteIndex(pathname);
    return idx >= 0 ? idx : 0;
  }, [pathname]);

  const [hoveredIndex, setHoveredIndex] = useState(activeRouteIndex);
  const [isDraggingState, setIsDraggingState] = useState(false);
  const [slotsReady, setSlotsReady] = useState(false);

  const trackRef = useRef(null);
  const itemRefs = useRef([]);
  const slotsRef = useRef([]);
  const activeRouteIndexRef = useRef(activeRouteIndex);
  const hoveredIndexRef = useRef(hoveredIndex);
  const targetIndexRef = useRef(activeRouteIndex);
  const rafRef = useRef(null);
  const lastFrameTimeRef = useRef(0);
  const suppressClickRef = useRef(false);
  const suppressTimerRef = useRef(null);

  // Gesture tracking state (refs only -> zero per-frame React state updates)
  const gestureRef = useRef({
    isPointerDown: false,
    isDragging: false,
    pointerId: null,
    startClientX: 0,
    lastClientX: 0,
    lastTime: 0,
    pointerVx: 0, // smoothed px/ms
    pointerCenterX: 0,
    grabOffset: 0,
    downSlotIndex: 0,
  });

  // Physics membrane state
  const physicsRef = useRef({
    left: 0,
    right: 56,
    vLeft: 0,
    vRight: 0,
    scaleY: 1,
    vScaleY: 0,
    settled: true,
  });

  // 60fps MotionValues bound directly to DOM styles
  const pillLeft = useMotionValue(0);
  const pillWidth = useMotionValue(56);
  const pillScaleY = useMotionValue(1);
  const pillSkewX = useMotionValue(0);
  const rTopLeft = useMotionValue(CONCENTRIC_DOCK_METRICS.restInnerRadius);
  const rTopRight = useMotionValue(CONCENTRIC_DOCK_METRICS.restInnerRadius);
  const rBottomRight = useMotionValue(CONCENTRIC_DOCK_METRICS.restInnerRadius);
  const rBottomLeft = useMotionValue(CONCENTRIC_DOCK_METRICS.restInnerRadius);
  const specularPercent = useMotionValue(50);
  const glowShiftX = useMotionValue(0);
  const glowIntensity = useMotionValue(0.68);
  const dockShiftX = useMotionValue(0);
  const dockScale = useMotionValue(1);

  const borderRadiusValue = useTransform(
    [rTopLeft, rTopRight, rBottomRight, rBottomLeft],
    ([tl, tr, br, bl]) =>
      `${tl.toFixed(1)}px ${tr.toFixed(1)}px ${br.toFixed(1)}px ${bl.toFixed(1)}px`
  );

  const specularBg = useTransform(specularPercent, (pct) => {
    const clampedPct = clamp(pct, 12, 88);
    return `radial-gradient(64% 85% at ${clampedPct.toFixed(1)}% 24%, rgba(255, 255, 255, 0.55) 0%, rgba(255, 165, 92, 0.16) 45%, transparent 100%)`;
  });

  // Keep refs synchronized with active route
  useEffect(() => {
    activeRouteIndexRef.current = activeRouteIndex;
  }, [activeRouteIndex]);

  const setHoveredSafe = useCallback((nextIdx) => {
    if (hoveredIndexRef.current !== nextIdx) {
      hoveredIndexRef.current = nextIdx;
      setHoveredIndex(nextIdx);
    }
  }, []);

  // Measure horizontal bounds of each tab item inside the capsule track
  const measureSlots = useCallback(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return [];

    const measured = items.map((_, idx) => {
      const el = itemRefs.current[idx];
      if (!el) return { left: idx * 54, width: 54 };
      return {
        left: el.offsetLeft,
        width: el.offsetWidth,
      };
    });

    slotsRef.current = measured;
    return measured;
  }, [items]);

  const applyVisualValues = useCallback(
    (state, totalTrackWidth) => {
      const width = Math.max(26, state.right - state.left);
      const center = state.left + width / 2;

      pillLeft.set(state.left);
      pillWidth.set(width);
      pillScaleY.set(prefersReducedMotion ? 1 : state.scaleY);

      const trackHeight = trackRef.current?.offsetHeight || 0;
      const concentricRest =
        trackHeight > 0 ? trackHeight / 2 : CONCENTRIC_DOCK_METRICS.restInnerRadius;

      if (prefersReducedMotion) {
        rTopLeft.set(concentricRest);
        rTopRight.set(concentricRest);
        rBottomRight.set(concentricRest);
        rBottomLeft.set(concentricRest);
        pillSkewX.set(0);
        specularPercent.set(50);
        dockShiftX.set(0);
        glowShiftX.set(0);
        return;
      }

      const radii = computeConcentricDeformedRadii({
        velocityPxPerMs: state.edgeVelocityPxPerMs || 0,
        stretchPx: state.stretchPx || 0,
        restRadius: concentricRest,
      });

      rTopLeft.set(radii.topLeft);
      rTopRight.set(radii.topRight);
      rBottomRight.set(radii.bottomRight);
      rBottomLeft.set(radii.bottomLeft);

      const vx = state.edgeVelocityPxPerMs || 0;
      pillSkewX.set(clamp(vx * 3.6, -5.5, 5.5));
      specularPercent.set(clamp(50 + vx * 24, 15, 85));

      if (totalTrackWidth > 0) {
        const norm = clamp(center / totalTrackWidth, 0, 1);
        glowShiftX.set((norm - 0.5) * 44);
        motionCtx?.liquidFocusX?.set(norm);
      }
    },
    [
      prefersReducedMotion,
      pillLeft,
      pillWidth,
      pillScaleY,
      rTopLeft,
      rTopRight,
      rBottomRight,
      rBottomLeft,
      pillSkewX,
      specularPercent,
      dockShiftX,
      glowShiftX,
      motionCtx,
    ]
  );

  // Physics animation loop (runs only while dragging or settling, then sleeps!)
  const startAnimationLoop = useCallback(() => {
    if (rafRef.current !== null) return;
    lastFrameTimeRef.current = performance.now();

    const tick = (now) => {
      const dtMs = now - lastFrameTimeRef.current;
      lastFrameTimeRef.current = now;

      const slots = slotsRef.current;
      const trackWidth = trackRef.current?.offsetWidth || 0;
      const g = gestureRef.current;
      const targetSlot = slots[targetIndexRef.current] || slots[0];

      if (!targetSlot) {
        rafRef.current = null;
        return;
      }

      if (prefersReducedMotion) {
        const next = {
          left: targetSlot.left,
          right: targetSlot.left + targetSlot.width,
          vLeft: 0,
          vRight: 0,
          scaleY: 1,
          vScaleY: 0,
          edgeVelocityPxPerMs: 0,
          stretchPx: 0,
          settled: true,
        };
        physicsRef.current = next;
        applyVisualValues(next, trackWidth);
        dockShiftX.set(0);
        glowIntensity.set(0.68);
        rafRef.current = null;
        return;
      }

      // Decay smoothed velocity subtly when pointer pauses while still held down
      if (g.isDragging && now - g.lastTime > 28) {
        g.pointerVx *= 0.78;
      }

      const nextState = stepLiquidMembrane(physicsRef.current, {
        isDragging: g.isDragging,
        pointerCenterX: g.pointerCenterX,
        pointerVx: g.pointerVx,
        targetLeft: targetSlot.left,
        targetRight: targetSlot.left + targetSlot.width,
        dtMs,
      });

      physicsRef.current = nextState;
      applyVisualValues(nextState, trackWidth);

      // Subtle Apple capsule inertia & underglow coordination
      if (g.isDragging) {
        const firstCenter = slots[0].left + slots[0].width / 2;
        const lastCenter =
          slots[slots.length - 1].left + slots[slots.length - 1].width / 2;
        let boundaryPush = 0;
        if (g.pointerCenterX < firstCenter) {
          boundaryPush = (g.pointerCenterX - firstCenter) * 0.18;
        } else if (g.pointerCenterX > lastCenter) {
          boundaryPush = (g.pointerCenterX - lastCenter) * 0.18;
        }
        const momentumShift = clamp(g.pointerVx * 2.2 + boundaryPush, -4.5, 4.5);
        dockShiftX.set(dockShiftX.get() * 0.65 + momentumShift * 0.35);
        glowIntensity.set(clamp(0.75 + Math.abs(g.pointerVx) * 0.25, 0.75, 1));
      } else {
        const nextDockShift = dockShiftX.get() * 0.82;
        dockShiftX.set(Math.abs(nextDockShift) < 0.05 ? 0 : nextDockShift);
        const curGlow = glowIntensity.get();
        glowIntensity.set(0.68 + (curGlow - 0.68) * 0.86);
      }

      if (g.isDragging || !nextState.settled) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        dockShiftX.set(0);
        glowIntensity.set(0.68);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyVisualValues, dockShiftX, glowIntensity, prefersReducedMotion]);

  // Initial measurement + ResizeObserver to handle viewport/orientation changes cleanly
  useIsomorphicLayoutEffect(() => {
    const slots = measureSlots();
    const activeSlot = slots[activeRouteIndex] || slots[0];

    if (activeSlot) {
      physicsRef.current = {
        left: activeSlot.left,
        right: activeSlot.left + activeSlot.width,
        vLeft: 0,
        vRight: 0,
        scaleY: 1,
        vScaleY: 0,
        edgeVelocityPxPerMs: 0,
        stretchPx: 0,
        settled: true,
      };
      targetIndexRef.current = activeRouteIndex;
      setHoveredSafe(activeRouteIndex);
      applyVisualValues(physicsRef.current, trackRef.current?.offsetWidth || 0);
      setSlotsReady(true);
    }

    const trackEl = trackRef.current;
    if (!trackEl || typeof ResizeObserver === 'undefined') return undefined;

    const ro = new ResizeObserver(() => {
      const updatedSlots = measureSlots();
      const targetSlot = updatedSlots[targetIndexRef.current];
      if (!targetSlot) return;

      if (!gestureRef.current.isDragging) {
        if (physicsRef.current.settled) {
          physicsRef.current.left = targetSlot.left;
          physicsRef.current.right = targetSlot.left + targetSlot.width;
          applyVisualValues(physicsRef.current, trackEl.offsetWidth);
        } else {
          startAnimationLoop();
        }
      }
    });

    ro.observe(trackEl);
    return () => ro.disconnect();
  }, [measureSlots, applyVisualValues, startAnimationLoop, setHoveredSafe]);

  // Synchronize liquid target when pathname changes externally (clicks, back/forward, command palette)
  useEffect(() => {
    const slots = slotsRef.current.length ? slotsRef.current : measureSlots();
    const targetSlot = slots[activeRouteIndex];

    targetIndexRef.current = activeRouteIndex;
    setHoveredSafe(activeRouteIndex);

    if (!targetSlot || gestureRef.current.isDragging) return;

    if (prefersReducedMotion) {
      physicsRef.current = {
        left: targetSlot.left,
        right: targetSlot.left + targetSlot.width,
        vLeft: 0,
        vRight: 0,
        scaleY: 1,
        vScaleY: 0,
        edgeVelocityPxPerMs: 0,
        stretchPx: 0,
        settled: true,
      };
      applyVisualValues(physicsRef.current, trackRef.current?.offsetWidth || 0);
      return;
    }

    // Wake spring smoothly from current position/velocity (fully interruptible)
    physicsRef.current.settled = false;
    startAnimationLoop();
  }, [
    activeRouteIndex,
    measureSlots,
    prefersReducedMotion,
    applyVisualValues,
    startAnimationLoop,
    setHoveredSafe,
  ]);

  // Cleanup animation frame & timers on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (suppressTimerRef.current) {
        clearTimeout(suppressTimerRef.current);
      }
    };
  }, []);

  const commitDestination = useCallback(
    (targetIdx, { fromDrag = false } = {}) => {
      const clampedIdx = clamp(targetIdx, 0, items.length - 1);
      const targetItem = items[clampedIdx];
      if (!targetItem) return;

      targetIndexRef.current = clampedIdx;
      setHoveredSafe(clampedIdx);
      physicsRef.current.settled = false;

      if (!prefersReducedMotion) {
        // Gentle droplet settle pulse on dock capsule
        animate(dockScale, [0.988, 1.006, 1], { duration: 0.28, ease: [0.22, 1, 0.36, 1] });
        motionCtx?.liquidEnergy &&
          animate(motionCtx.liquidEnergy, 0, { duration: 0.38, ease: [0.22, 1, 0.36, 1] });
      }

      startAnimationLoop();

      if (clampedIdx !== activeRouteIndexRef.current) {
        triggerHaptic('medium');
        playClick();
        if (navigateWithMotion) {
          navigateWithMotion(targetItem.href, { leadMs: fromDrag ? 30 : 60 });
        }
      }
    },
    [items, setHoveredSafe, prefersReducedMotion, dockScale, motionCtx, startAnimationLoop, navigateWithMotion]
  );

  // Pointer gesture handlers
  const handlePointerDown = useCallback(
    (e) => {
      if (e.button && e.button !== 0) return;
      const trackEl = trackRef.current;
      if (!trackEl) return;

      const slots = measureSlots();
      if (!slots.length) return;

      const rect = trackEl.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const curCenter = (physicsRef.current.left + physicsRef.current.right) / 2;
      const activeSlot = slots[targetIndexRef.current] || slots[0];
      const grabbedActivePill = Math.abs(localX - curCenter) <= activeSlot.width * 0.72;

      const g = gestureRef.current;
      g.isPointerDown = true;
      g.isDragging = false;
      g.pointerId = e.pointerId;
      g.startClientX = e.clientX;
      g.lastClientX = e.clientX;
      g.lastTime = performance.now();
      g.pointerVx = 0;
      g.grabOffset = grabbedActivePill ? localX - curCenter : 0;
      g.pointerCenterX = localX - g.grabOffset;
      g.downSlotIndex = findClosestSlotIndex(localX, slots, 0, 0);

      // Prefetch hovered route on touch
      const downItem = items[g.downSlotIndex];
      if (downItem && downItem.href && onPrefetch) {
        onPrefetch(downItem.href);
      }

      if (!prefersReducedMotion) {
        animate(dockScale, 0.99, { duration: 0.12 });
      }
    },
    [measureSlots, items, onPrefetch, prefersReducedMotion, dockScale]
  );

  const handlePointerMove = useCallback(
    (e) => {
      const g = gestureRef.current;
      if (!g.isPointerDown) return;

      const trackEl = trackRef.current;
      const slots = slotsRef.current;
      if (!trackEl || !slots.length) return;

      const now = performance.now();
      const dxTotal = e.clientX - g.startClientX;

      if (!g.isDragging && Math.abs(dxTotal) >= DRAG_ACTIVATION_PX) {
        g.isDragging = true;
        suppressClickRef.current = true;
        setIsDraggingState(true);
        try {
          trackEl.setPointerCapture(e.pointerId);
        } catch {}
        triggerHaptic('light');
        startAnimationLoop();
      }

      const dt = Math.max(4, now - g.lastTime);
      const instVx = (e.clientX - g.lastClientX) / dt;
      g.pointerVx = g.pointerVx * 0.58 + clamp(instVx, -3.5, 3.5) * 0.42;
      g.lastClientX = e.clientX;
      g.lastTime = now;

      if (!g.isDragging) return;

      // Smoothly decay initial non-active tap grabOffset so finger catches the droplet organically
      g.grabOffset *= 0.85;

      const rect = trackEl.getBoundingClientRect();
      const rawCenterX = e.clientX - rect.left - g.grabOffset;

      const minCenter = slots[0].left + slots[0].width / 2;
      const maxCenter =
        slots[slots.length - 1].left + slots[slots.length - 1].width / 2;
      const clampedCenter = applyRubberBand(rawCenterX, minCenter, maxCenter, 0.24);
      g.pointerCenterX = clampedCenter;

      // Update live hovered item smoothly as droplet glides over slots & prefetch ahead
      const liveIdx = findClosestSlotIndex(clampedCenter, slots, 0, 0);
      if (liveIdx !== hoveredIndexRef.current) {
        setHoveredSafe(liveIdx);
        targetIndexRef.current = liveIdx;
        triggerHaptic('light');
        const hoveredItem = items[liveIdx];
        if (hoveredItem && onPrefetch) {
          onPrefetch(hoveredItem.href);
        }
      }

      if (motionCtx?.liquidEnergy && !prefersReducedMotion) {
        motionCtx.liquidEnergy.set(clamp(0.45 + Math.abs(g.pointerVx) * 0.35, 0.45, 1));
      }
    },
    [startAnimationLoop, setHoveredSafe, motionCtx, prefersReducedMotion, items, onPrefetch]
  );

  const finishDragGesture = useCallback(
    (e, cancelled = false) => {
      const g = gestureRef.current;
      if (!g.isPointerDown) return;

      const trackEl = trackRef.current;
      if (trackEl && g.pointerId !== null) {
        try {
          if (trackEl.hasPointerCapture?.(g.pointerId)) {
            trackEl.releasePointerCapture(g.pointerId);
          }
        } catch {}
      }

      const wasDragging = g.isDragging;
      const dragDelta = Math.abs((e?.clientX ?? g.lastClientX) - g.startClientX);
      const finalVx = g.pointerVx;
      const finalCenter = g.pointerCenterX;

      g.isPointerDown = false;
      g.isDragging = false;
      g.pointerId = null;

      if (wasDragging) {
        setIsDraggingState(false);
      }

      if (!prefersReducedMotion) {
        animate(dockScale, 1, { duration: 0.22, ease: [0.22, 1, 0.36, 1] });
      }

      if (cancelled) {
        // Restore cleanly to current active page without accidental navigation
        targetIndexRef.current = activeRouteIndexRef.current;
        setHoveredSafe(activeRouteIndexRef.current);
        physicsRef.current.settled = false;
        if (motionCtx?.liquidEnergy) {
          animate(motionCtx.liquidEnergy, 0, { duration: 0.25 });
        }
        startAnimationLoop();
        if (suppressTimerRef.current) clearTimeout(suppressTimerRef.current);
        suppressTimerRef.current = setTimeout(() => {
          suppressClickRef.current = false;
        }, 80);
        return;
      }

      if (wasDragging) {
        const slots = slotsRef.current;
        // Prevent accidental navigation from jittery micro-drag (< 8px & low velocity)
        const targetIdx =
          dragDelta < 8 && Math.abs(finalVx) < 0.22
            ? activeRouteIndexRef.current
            : findClosestSlotIndex(finalCenter, slots, finalVx, 85);

        commitDestination(targetIdx, { fromDrag: true });

        if (suppressTimerRef.current) clearTimeout(suppressTimerRef.current);
        suppressTimerRef.current = setTimeout(() => {
          suppressClickRef.current = false;
        }, 80);
      }
    },
    [
      prefersReducedMotion,
      dockScale,
      setHoveredSafe,
      motionCtx,
      startAnimationLoop,
      commitDestination,
    ]
  );

  const highlightedIndex = hoveredIndex;

  return (
    <nav
      aria-label="Mobile Navigation"
      data-mobile-nav="true"
      className="fixed inset-x-3 bottom-3 sm:inset-x-6 sm:bottom-4 z-40 block md:hidden max-w-[430px] mx-auto"
      style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {/* Dynamic Ambient Under-Glow synced with droplet position & velocity */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1.5 rounded-full bg-gradient-to-r from-sunset-orange/25 via-sunset-orange/45 to-sunset-orange/25 blur-xl -z-10"
        style={{
          x: prefersReducedMotion ? 0 : glowShiftX,
          opacity: prefersReducedMotion ? 0.55 : glowIntensity,
        }}
      />

      {/* Floating Warm Ivory / Translucent Liquid Glass Pill Capsule */}
      <motion.div
        style={{
          x: prefersReducedMotion ? 0 : dockShiftX,
          scale: prefersReducedMotion ? 1 : dockScale,
        }}
        className="relative rounded-full border border-white/55 dark:border-white/15 bg-[#FAF5EB]/90 dark:bg-[#0B1522]/90 backdrop-blur-2xl shadow-[0_14px_36px_rgba(20,36,56,0.16),0_3px_14px_rgba(255,122,26,0.16),inset_0_1.5px_2px_rgba(255,255,255,0.75)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45),0_2px_14px_rgba(255,122,26,0.18),inset_0_1px_1.5px_rgba(255,255,255,0.28)] px-1.5 py-1.5 will-change-transform"
      >
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={(e) => finishDragGesture(e, false)}
          onPointerCancel={(e) => finishDragGesture(e, true)}
          data-dragging={isDraggingState ? 'true' : 'false'}
          data-hovered-index={highlightedIndex}
          className="relative flex items-center justify-between touch-none select-none"
        >
          {/* Physics-Driven Liquid Glass Indicator Droplet */}
          <motion.div
            aria-hidden="true"
            data-liquid-indicator="true"
            style={{
              left: pillLeft,
              width: pillWidth,
              scaleY: pillScaleY,
              skewX: pillSkewX,
              borderRadius: borderRadiusValue,
              opacity: slotsReady ? 1 : 0,
            }}
            className="pointer-events-none absolute top-0 bottom-0 z-0 overflow-hidden border border-sunset-orange/45 dark:border-sunset-orange/40 bg-gradient-to-b from-sunset-orange/28 via-sunset-orange/14 to-sunset-orange/6 dark:from-sunset-orange/36 dark:via-sunset-orange/20 dark:to-sunset-orange/8 shadow-[inset_0_1.5px_2px_rgba(255,255,255,0.72),inset_0_-1px_2px_rgba(255,122,26,0.22),0_4px_14px_rgba(255,122,26,0.26)] will-change-transform"
          >
            {/* Dynamic refractive specular caustic inside liquid droplet */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{ background: specularBg }}
            />
          </motion.div>

          {items.map((item, idx) => {
            const isCurrentRoute = idx === activeRouteIndex;
            const isHighlighted = idx === highlightedIndex;
            const Icon = item.icon;

            return (
              <Link
                key={item.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                href={item.href}
                prefetch={true}
                aria-current={isCurrentRoute ? 'page' : undefined}
                draggable={false}
                onClick={(e) => {
                  if (suppressClickRef.current) {
                    e.preventDefault();
                    return;
                  }
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
                    return;
                  }
                  if (navigateWithMotion) {
                    e.preventDefault();
                    commitDestination(idx, { fromDrag: false });
                  }
                }}
                className={`relative z-10 flex flex-1 flex-col items-center justify-center py-1 px-0.5 rounded-full min-h-[48px] select-none transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunset-orange ${
                  isHighlighted ? 'text-[#D94E00] dark:text-sunset-orange' : 'text-muted hover:text-fg'
                }`}
              >
                {/* Fallback SSR pill prior to layout slot measurement */}
                {!slotsReady && isCurrentRoute && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full border border-sunset-orange/45 bg-sunset-orange/20"
                  />
                )}

                <span
                  className={`relative z-10 flex h-5 w-5 items-center justify-center transition-transform duration-200 ${
                    isHighlighted
                      ? 'scale-110 -translate-y-0.5 drop-shadow-[0_2px_6px_rgba(255,122,26,0.42)]'
                      : 'scale-100 translate-y-0'
                  }`}
                >
                  <Icon className="h-[17px] w-[17px]" />
                </span>
                <span
                  className={`relative z-10 text-[9.5px] sm:text-[10px] tracking-tight mt-0.5 transition-all duration-200 ${
                    isHighlighted
                      ? 'font-bold text-[#D94E00] dark:text-sunset-orange scale-[1.03]'
                      : 'font-medium text-muted'
                  }`}
                >
                  {item.navLabel}
                </span>
              </Link>
            );
          })}
        </div>
      </motion.div>
    </nav>
  );
}
