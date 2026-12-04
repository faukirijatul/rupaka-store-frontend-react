import { useId } from "react";

export interface LogoProps {
  /** Extra classes for the outer flex wrapper. */
  className?: string;
  /** Size classes for the gradient mark, e.g. "h-9 w-9". */
  markClassName?: string;
  /** Typography classes for the "Rupaka" wordmark. */
  textClassName?: string;
}

/**
 * Rupaka brand lockup: the blue gradient "R" mark (same artwork as
 * `public/favicon.svg`) followed by the wordmark. The mark is decorative —
 * the visible wordmark provides the accessible name.
 */
const Logo = ({
  className = "",
  markClassName = "h-9 w-9",
  textClassName = "text-2xl font-bold",
}: LogoProps) => {
  // Gradients are referenced by id, so keep them unique when the logo is
  // rendered more than once on a page (header + footer).
  const gradientId = `rupaka-logo-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <svg
        className={`shrink-0 ${markClassName}`}
        viewBox="0 0 64 64"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="14" fill={`url(#${gradientId})`} />
        <path
          d="M20 45V19h11.6c5.1 0 8.4 2.7 8.4 7.1 0 3.2-1.6 5.5-4.4 6.5l5.6 12.4h-5.6l-4.9-11.4h-5.1V45H20zm5.6-15.7h5.5c2.2 0 3.6-1.2 3.6-3.1 0-2-1.4-3.1-3.6-3.1h-5.5v6.2z"
          fill="#ffffff"
        />
      </svg>
      <span className={`tracking-tight ${textClassName}`}>Rupaka</span>
    </span>
  );
};

export default Logo;
