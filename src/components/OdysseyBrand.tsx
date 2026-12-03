import React, { useState } from 'react';

const MASCOT_SOURCES = [
  {
    src: './assets/aistudio/IMG_2224_4ae1ba9a.jpeg',
    scaleClass: 'scale-[1.275]',
  },
  {
    src: './apple-touch-icon.png?v=3',
    scaleClass: 'scale-100',
  },
] as const;

interface OdysseyMascotProps {
  className?: string;
  alt?: string;
}

/**
 * Odyssey's Arctic tern & sage-ring emblem.
 * Uses relative paths (`./`) so the mascot loads reliably both at domain root
 * and under subpath hosts such as GitHub Pages, falling back to the cropped
 * mascot icon PNG before ever falling back to the vector mark.
 */
export const OdysseyMascot: React.FC<OdysseyMascotProps> = ({
  className = 'h-10 w-10',
  alt = 'Odyssey mascot',
}) => {
  const [sourceIndex, setSourceIndex] = useState(0);
  const current = MASCOT_SOURCES[sourceIndex];

  if (!current) {
    return (
      <span
        aria-hidden={!alt}
        className={`inline-flex items-center justify-center rounded-[22%] border border-[#B8A88E] bg-[#EFE3D2] text-[#16364E] ${className}`}
      >
        <OdysseyIcon className="h-[68%] w-[68%]" />
      </span>
    );
  }

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[22%] bg-[#EFE3D2] shadow-[0_1px_2px_rgba(22,54,78,0.12)] ring-1 ring-[#CBBCA4]/70 ${className}`}
    >
      <img
        src={current.src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setSourceIndex((idx) => idx + 1)}
        className={`h-full w-full ${current.scaleClass} object-cover object-center select-none pointer-events-none`}
      />
    </span>
  );
};

interface OdysseyIconProps {
  className?: string;
  monochrome?: boolean;
  ariaLabel?: string;
}

/**
 * Compact geometric vector mark fallback (open sage-and-navy ring with vermilion waypoint).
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
    <path
      d="M 26.37 13.80 A 10.6 10.6 0 1 1 18.20 5.63"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
    />
    <path
      d="M 10.95 20.55 A 6.8 6.8 0 0 1 17.41 9.35"
      stroke={monochrome ? 'currentColor' : 'var(--odyssey-teal, #225D58)'}
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeOpacity={monochrome ? 0.5 : 0.92}
    />
    <circle
      cx="23.5"
      cy="8.5"
      r="2.9"
      fill={monochrome ? 'currentColor' : 'var(--odyssey-amber, #D95826)'}
    />
  </svg>
);

interface OdysseyWordmarkProps {
  className?: string;
  showMascot?: boolean;
  mascotClassName?: string;
}

/**
 * Odyssey editorial lockup pairing the Arctic tern mascot emblem with Fraunces display typography.
 */
export const OdysseyWordmark: React.FC<OdysseyWordmarkProps> = ({
  className = 'text-xl',
  showMascot = true,
  mascotClassName = 'h-9 w-9',
}) => (
  <span className="inline-flex items-center gap-2.5">
    {showMascot && <OdysseyMascot className={mascotClassName} alt="" />}
    <span
      className={`font-display font-bold tracking-[-0.02em] text-[#16364E] ${className}`}
    >
      Odyssey
    </span>
  </span>
);
