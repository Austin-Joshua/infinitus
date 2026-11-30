'use client';

import { useState, Fragment } from 'react';
import { motion } from 'framer-motion';
import { EASE, introDelay } from '@/lib/motion';

const container = (stagger, delay) => ({
  hidden: {},
  show: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const piece = {
  hidden: { y: '110%' },
  show: { y: '0%', transition: { duration: 0.16, ease: EASE.out } },
};

/**
 * Text that rises into place from below a mask, one word (or letter) at a time.
 * `onView` waits until it approaches the viewport; otherwise it plays on mount, after the intro.
 * Screen readers get the plain text once; the animated pieces are hidden from them.
 */
export default function SplitText({
  text,
  as = 'span',
  by = 'word',
  className = '',
  pieceClassName = '',
  stagger,
  delay = 0,
  onView = false,
}) {
  const [start] = useState(() => delay + (onView ? 0 : introDelay()));
  const Component = motion[as] ?? motion.span;
  const pieces = by === 'char' ? [...text] : text.split(' ');
  const trigger = onView
    ? { whileInView: 'show', viewport: { once: true, margin: '250px 0px 50px 0px' } }
    : { animate: 'show' };

  return (
    <Component
      className={className}
      variants={container(stagger ?? (by === 'char' ? 0.008 : 0.01), start)}
      initial="hidden"
      {...trigger}
    >
      <span className="sr-only">{text}</span>
      {pieces.map((p, i) => (
        <Fragment key={i}>
          <span aria-hidden="true" className="-my-[0.15em] inline-block overflow-hidden py-[0.15em] align-bottom">
            <motion.span variants={piece} className={`inline-block ${pieceClassName}`}>
              {p}
            </motion.span>
          </span>
          {by === 'word' && i < pieces.length - 1 && ' '}
        </Fragment>
      ))}
    </Component>
  );
}
