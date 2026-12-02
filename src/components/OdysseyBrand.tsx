import React from 'react';

interface OdysseyIconProps {
  className?: string;
  /** Render monochrome (uses currentColor for both path and waypoint) */
  monochrome?: boolean;
  /** Optional accessible label; omit when decorative */
  ariaLabel?: string;
}

/**
 * Odyssey compact brand mark:
 * An open curved expedition path forming the letter "O" with a single amber waypoint.
 * Designed to stay crisp and recognizable at 16px favicon scale and in monochrome.
 */
export const OdysseyIcon: React.FC<OdysseyIconProps> = ({
  className = 'h-7 w-7',
  monochrome = false,
  ariaLabel,
}) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role={ariaLabel ? 'img' : undefined}
    aria-label={ariaLabel}
    aria-hidden={ariaLabel ? undefined : true}
  >
    {/* Subtle outer meridian tick ring for atlas feel at larger sizes, crisp at 16px */}
    <path
      d="M 24.3 9.2 A 10.7 10.7 0 1 0 26.7 16.3"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    {/* Fine inner compass arc echoing scale exploration */}
    <path
      d="M 10.4 20.6 A 6.8 6.8 0 0 1 13.8 9.6"
      stroke={monochrome ? 'currentColor' : 'var(--odyssey-teal, #0F766E)'}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeOpacity={monochrome ? 0.5 : 0.9}
    />
    {/* Single waypoint anchored on the open upper-right trajectory */}
    <circle
      cx="24.8"
      cy="10.8"
      r="3.2"
      fill={monochrome ? 'currentColor' : 'var(--odyssey-amber, #D97706)'}
    />
  </svg>
);

interface OdysseyWordmarkProps {
  className?: string;
  monochrome?: boolean;
}

/**
 * Odyssey editorial wordmark:
 * Replaces the capital "O" with the curved-path-and-waypoint mark,
 * paired with Fraunces editorial typography for "dyssey".
 */
export const OdysseyWordmark: React.FC<OdysseyWordmarkProps> = ({
  className = '',
  monochrome = false,
}) => (
  <span
    className={`inline-flex items-baseline font-display font-bold tracking-[-0.02em] text-[#10253A] dark:text-[#F2EFE7] ${className}`}
  >
    <span className="sr-only">Odyssey</span>
    <span aria-hidden="true" className="inline-flex items-center">
      <OdysseyIcon
        monochrome={monochrome}
        className="mr-[0.02em] h-[0.96em] w-[0.96em] translate-y-[0.07em] shrink-0"
      />
      <span>dyssey</span>
    </span>
  </span>
);
