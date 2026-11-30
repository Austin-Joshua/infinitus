'use client';

import IntroCurtain from '@/components/layout/IntroCurtain';
import PageTransitionShell from '@/components/ui/PageTransitionShell';

/**
 * Universal route template.
 * - Plays the opening curtain only on first visit or landing-page refresh (via IntroCurtain).
 * - Coordinates directional fluid page exit/entrance synchronized with LiquidMobileNav & Desktop Nav.
 * - Renders main content fully visible in server HTML.
 */
export default function Template({ children }) {
  return (
    <>
      <IntroCurtain />
      <PageTransitionShell>{children}</PageTransitionShell>
    </>
  );
}
