/**
 * Skeleton Loading Placeholder (Principle C: Interface Feedback)
 * Provides smooth, non-distracting loading states with mathematically aligned corner radii
 * and dual Paper/Ink theme harmony.
 */
export default function Skeleton({
  className = '',
  variant = 'rectangular',
  nestedRadius = false,
  ...props
}) {
  const variantClasses = {
    rectangular: nestedRadius ? 'nested-r-2xl-p2' : 'rounded-xl',
    circular: 'rounded-full',
    text: 'rounded-md h-4 w-full',
    card: 'rounded-2xl',
  }[variant] || 'rounded-xl';

  return (
    <div
      aria-hidden="true"
      className={`skeleton-shimmer select-none pointer-events-none border border-fg/5 ${variantClasses} ${className}`}
      {...props}
    />
  );
}
