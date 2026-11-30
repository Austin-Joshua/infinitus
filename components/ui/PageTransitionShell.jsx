'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useNavigationMotion } from '@/components/ui/NavigationMotionProvider';

/**
 * Coordinates fluid page exit and entrance choreography synchronized with
 * the Apple-inspired liquid navigation system.
 *
 * - On initial SSR load (direction === 0, phase === 'idle'), renders with zero
 *   transform/blur overhead to protect LCP and visual-regression snapshots.
 * - During route switches, exits gently in the opposite direction of travel and
 *   enters smoothly along the gesture vector.
 * - Clears inline transforms/filters once settled so descendant fixed/sticky layers
 *   never inherit an unwanted containing block.
 */
export default function PageTransitionShell({ children }) {
  const motionCtx = useNavigationMotion();
  const prefersReducedMotion = useReducedMotion();

  const phase = motionCtx?.transitionPhase ?? 'idle';
  const direction = motionCtx?.direction ?? 0;

  const isEntering = !prefersReducedMotion && phase === 'entering' && direction !== 0;
  const isExiting = !prefersReducedMotion && phase === 'exiting';

  const [hasSettled, setHasSettled] = useState(!isEntering);

  useEffect(() => {
    if (isEntering) {
      setHasSettled(false);
    }
  }, [isEntering]);

  const initialProps = isEntering
    ? {
        opacity: 0.14,
        x: direction * 18,
        scale: 0.992,
        filter: 'blur(3px)',
      }
    : false;

  const animateProps = isExiting
    ? {
        opacity: 0.25,
        x: direction ? -direction * 14 : 0,
        scale: 0.992,
        filter: 'blur(2.5px)',
      }
    : {
        opacity: 1,
        x: 0,
        scale: 1,
        filter: 'blur(0px)',
      };

  const clearLayerStyle =
    !isExiting && !isEntering && hasSettled
      ? { transform: 'none', filter: 'none' }
      : undefined;

  return (
    <motion.main
      id="main"
      tabIndex={-1}
      data-transition-phase={phase}
      data-transition-direction={direction}
      initial={initialProps}
      animate={animateProps}
      transition={
        isExiting
          ? { duration: 0.11, ease: [0.4, 0, 1, 1] }
          : { duration: 0.26, ease: [0.22, 1, 0.36, 1] }
      }
      onAnimationComplete={() => {
        if (!isExiting) {
          setHasSettled(true);
        }
      }}
      style={clearLayerStyle}
      className={`relative focus:outline-none ${!isEntering && !isExiting ? 'page-in' : ''}`}
    >
      {children}
    </motion.main>
  );
}
