'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { animate, useMotionValue, useReducedMotion } from 'framer-motion';
import { computeNavigationDirection, normalizePathname } from '@/lib/liquidNav';

const NavigationMotionContext = createContext(null);

export function NavigationMotionProvider({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [transitionPhase, setTransitionPhase] = useState('idle'); // 'idle' | 'exiting' | 'entering'
  const [direction, setDirection] = useState(0);
  const [pendingHref, setPendingHref] = useState(null);

  // Shared high-frequency ambient energy (0 = at rest, 1 = peak drag/transition energy)
  // Updated via MotionValue so consumers can animate 60fps glow/depth without React re-renders.
  const liquidEnergy = useMotionValue(0);
  const liquidFocusX = useMotionValue(0.5); // Normalized 0..1 position across dock/viewport

  const prevPathRef = useRef(normalizePathname(pathname));
  const programmaticTargetRef = useRef(null);
  const exitTimerRef = useRef(null);
  const safetyTimerRef = useRef(null);
  const enterTimerRef = useRef(null);

  const clearAllTimers = useCallback(() => {
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    if (enterTimerRef.current) {
      clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
  }, []);

  // Coordinate route arrival (both programmatic nav and browser back/forward or card links)
  useEffect(() => {
    const cleanCurrent = normalizePathname(pathname);
    const prevClean = prevPathRef.current;

    if (cleanCurrent === prevClean) {
      return;
    }

    clearAllTimers();

    const dir =
      programmaticTargetRef.current && programmaticTargetRef.current.href === cleanCurrent
        ? programmaticTargetRef.current.direction
        : computeNavigationDirection(prevClean, cleanCurrent);

    programmaticTargetRef.current = null;
    prevPathRef.current = cleanCurrent;

    setDirection(dir);
    setPendingHref(null);
    setTransitionPhase(prefersReducedMotion ? 'idle' : 'entering');

    if (!prefersReducedMotion) {
      animate(liquidEnergy, 0.55, { duration: 0.08 });
      enterTimerRef.current = setTimeout(() => {
        setTransitionPhase('idle');
        animate(liquidEnergy, 0, { duration: 0.35, ease: [0.22, 1, 0.36, 1] });
      }, 280);
    } else {
      liquidEnergy.set(0);
    }
  }, [pathname, prefersReducedMotion, clearAllTimers, liquidEnergy]);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  /**
   * Initiate a fluid coordinated navigation:
   * triggers restrained exit motion immediately alongside route prefetch + push.
   */
  const navigateWithMotion = useCallback(
    (targetHref, options = {}) => {
      const cleanTarget = normalizePathname(targetHref);
      const cleanCurrent = normalizePathname(pathname);

      if (cleanTarget === cleanCurrent) {
        return;
      }

      clearAllTimers();

      const computedDir =
        typeof options.directionOverride === 'number'
          ? options.directionOverride
          : computeNavigationDirection(cleanCurrent, cleanTarget);

      programmaticTargetRef.current = {
        href: cleanTarget,
        direction: computedDir,
      };

      setDirection(computedDir);
      setPendingHref(cleanTarget);

      if (prefersReducedMotion) {
        setTransitionPhase('idle');
        router.push(targetHref);
        return;
      }

      setTransitionPhase('exiting');
      animate(liquidEnergy, 0.9, { duration: 0.12 });

      try {
        router.prefetch(targetHref);
      } catch {}

      const leadMs = typeof options.leadMs === 'number' ? options.leadMs : 60;
      exitTimerRef.current = setTimeout(() => {
        router.push(targetHref);
      }, leadMs);

      // Guard: restore idle if route swap is cancelled/same-URL interrupted
      safetyTimerRef.current = setTimeout(() => {
        setTransitionPhase('idle');
        setPendingHref(null);
        animate(liquidEnergy, 0, { duration: 0.25 });
      }, 1200);
    },
    [pathname, prefersReducedMotion, router, clearAllTimers, liquidEnergy]
  );

  const value = useMemo(
    () => ({
      pathname,
      transitionPhase,
      direction,
      pendingHref,
      liquidEnergy,
      liquidFocusX,
      navigateWithMotion,
    }),
    [pathname, transitionPhase, direction, pendingHref, liquidEnergy, liquidFocusX, navigateWithMotion]
  );

  return (
    <NavigationMotionContext.Provider value={value}>
      {children}
    </NavigationMotionContext.Provider>
  );
}

export function useNavigationMotion() {
  const ctx = useContext(NavigationMotionContext);
  return ctx;
}
