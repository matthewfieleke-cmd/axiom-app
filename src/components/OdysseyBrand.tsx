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
    {/* Primary curved expedition path forming the letter O with symmetric NE portal */}
    <path
      d="M 26.37 13.80 A 10.6 10.6 0 1 1 18.20 5.63"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    {/* Inner compass meridian arc aligned to the upper radial bearing */}
    <path
      d="M 10.95 20.55 A 6.8 6.8 0 0 1 17.41 9.35"
      stroke={monochrome ? 'currentColor' : 'var(--odyssey-teal, #0F766E)'}
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeOpacity={monochrome ? 0.5 : 0.92}
    />
    {/* Single waypoint centered cleanly on the -45 deg trajectory */}
    <circle
      cx="23.5"
      cy="8.5"
      r="2.9"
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
