import React, { useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  createCuriosityState,
  stepCuriosityState,
  triggerCuriousPerk,
  type CuriosityBehaviorState,
} from '../engine/odieCuriosity';
import {
  getPerchedFootOffsetY,
  renderNaturalisticTern,
} from '../engine/odieTernRig';

interface OdysseyMascotProps {
  className?: string;
  alt?: string;
  /** True while Odie is resting on this perch; false when airborne mid-flight. */
  perched?: boolean;
  /** Marks the currently visible screen's live perch so BirdFlightOverlay can read its exact rect. */
  isActivePerch?: boolean;
  /** Increment to trigger an immediate curious head-cock & subtle wing-shoulder perk (e.g. hover). */
  perkNonce?: number;
  /** Slightly calmer cadence for quiet in-lesson perches so study focus is never disturbed. */
  quiet?: boolean;
}

/**
 * Living Odyssey Perch Tile:
 *   • Recessed warm parchment tile with the sculpted italic sage-green O-ring
 *   • High-DPI overflow-visible canvas rendering Odie via the exact same naturalistic
 *     3D-shaded Arctic tern rig used in flight (zero visual mismatch or fade seam!)
 *   • Continuously alive on his perch: calm breathing, crisp curious head glances,
 *     organic blinks, subtle wing-shoulder settles, and scheduled 20–40s buoyant hops
 *     between the upper crest and lower inner cradle of the sage ring.
 */
export const OdysseyMascot: React.FC<OdysseyMascotProps> = ({
  className = 'h-10 w-10',
  alt = 'Odyssey',
  perched = true,
  isActivePerch = false,
  perkNonce = 0,
  quiet = false,
}) => {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const curiosityRef = useRef<CuriosityBehaviorState | null>(null);
  const lastPerkNonceRef = useRef<number>(perkNonce);
  const wasPerchedRef = useRef<boolean>(perched);

  if (!curiosityRef.current) {
    curiosityRef.current = createCuriosityState('upper', quiet);
  }

  // Trigger an immediate curious head-cock whenever perkNonce increments
  useEffect(() => {
    if (perkNonce > lastPerkNonceRef.current && curiosityRef.current && perched) {
      triggerCuriousPerk(curiosityRef.current);
    }
    lastPerkNonceRef.current = perkNonce;
  }, [perkNonce, perched]);

  // Whenever Odie returns from airborne flight, reset cleanly onto the upper crest
  // and immediately give an observant little post-landing glance (matching video 0:08!)
  useEffect(() => {
    if (perched && !wasPerchedRef.current && curiosityRef.current) {
      curiosityRef.current = createCuriosityState('upper', quiet);
      triggerCuriousPerk(curiosityRef.current);
    }
    wasPerchedRef.current = perched;
  }, [perched, quiet]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let lastTs = 0;
    let disposed = false;

    const syncCanvasSize = () => {
      const rect = host.getBoundingClientRect();
      const badgeSize = Math.max(24, Math.min(rect.width || 40, rect.height || 40));
      // 2.6x overflow canvas gives Odie's crown, tail, and mid-hop flutter ample headroom
      const cssCanvasSize = Math.round(badgeSize * 2.6);
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const targetPx = Math.max(1, Math.round(cssCanvasSize * dpr));
      if (canvas.width !== targetPx || canvas.height !== targetPx) {
        canvas.width = targetPx;
        canvas.height = targetPx;
      }
      return { badgeSize, cssCanvasSize, dpr };
    };

    const drawFrame = (dtMs: number) => {
      if (!curiosityRef.current) return;
      const { badgeSize, cssCanvasSize, dpr } = syncCanvasSize();

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssCanvasSize, cssCanvasSize);

      if (!perched) {
        host.dataset.odieState = 'airborne';
        return;
      }

      const sampled = stepCuriosityState(curiosityRef.current, dtMs, {
        quiet,
        reducedMotion,
      });

      host.dataset.perchSpot = sampled.spot;
      host.dataset.odieState = sampled.isHopping ? 'hopping' : 'idle';

      // Center of the badge sits at the center of the 2.6x canvas
      const pad = (cssCanvasSize - badgeSize) * 0.5;
      const footX = pad + sampled.anchorNx * badgeSize;
      const footY = pad + sampled.anchorNy * badgeSize;

      // Naturalistic standing scale (~72% of badge width, matching video 0:08-0:11)
      const birdScale = badgeSize * 0.44;
      const footOffsetY = getPerchedFootOffsetY(birdScale, sampled.legExtension);

      renderNaturalisticTern(ctx, {
        birdPos: {
          x: footX,
          y: footY - footOffsetY,
        },
        birdScale,
        pose: {
          yaw: sampled.yaw,
          pitch: sampled.pitch,
          roll: sampled.roll,
          flapAngle: sampled.flapAngle,
          midAngle: sampled.midAngle,
          tipAngle: sampled.tipAngle,
          tailSpread: sampled.tailSpread,
          wingFold: sampled.wingFold,
          legExtension: sampled.legExtension,
          headYaw: sampled.headYaw,
          headPitch: sampled.headPitch,
          headRoll: sampled.headRoll,
          blink: sampled.blink,
          breathe: sampled.breathe,
        },
        opacity: 1,
        vortexAlpha: 0,
        shadowAlpha: sampled.isHopping ? 0.16 : 0.08,
        shadowOffsetX: 1,
        shadowOffsetY: sampled.isHopping ? 7 : 3,
        shadowSpread: sampled.isHopping ? 1.12 : 1.0,
      });
    };

    if (!perched) {
      drawFrame(0);
      return;
    }

    if (reducedMotion) {
      drawFrame(0);
      return;
    }

    const tick = (now: number) => {
      if (disposed) return;
      if (document.hidden) {
        lastTs = now;
        rafId = window.requestAnimationFrame(tick);
        return;
      }
      const dtMs = lastTs ? Math.min(64, Math.max(4, now - lastTs)) : 16;
      lastTs = now;
      drawFrame(dtMs);
      rafId = window.requestAnimationFrame(tick);
    };

    drawFrame(0);
    rafId = window.requestAnimationFrame(tick);

    const onVisibility = () => {
      if (!document.hidden) lastTs = 0;
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [perched, quiet]);

  return (
    <span
      ref={hostRef}
      data-odyssey-perch={isActivePerch ? 'active' : undefined}
      data-perched={perched ? 'true' : 'false'}
      data-perch-spot="upper"
      data-odie-state={perched ? 'idle' : 'airborne'}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : 'true'}
      className={`relative inline-flex shrink-0 select-none items-center justify-center overflow-visible ${className}`}
    >
      {/* Sculpted Recessed Parchment Tile + Italic Sage-Green O-Ring Perch */}
      <span
        aria-hidden="true"
        className="pointer-events-none relative h-full w-full overflow-hidden rounded-[22%] border border-[#D8CCB7] bg-gradient-to-br from-[#FBF7EF] via-[#F2E9D9] to-[#E5D9C3] shadow-[inset_0_1.5px_3px_rgba(255,255,255,0.85),inset_0_-1.5px_3px_rgba(22,54,78,0.11),0_1.5px_3px_rgba(22,54,78,0.08)]"
      >
        <svg
          viewBox="0 0 100 100"
          className="h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="odie-sage-ring-grad"
              x1="18%"
              y1="12%"
              x2="86%"
              y2="88%"
            >
              <stop offset="0%" stopColor="#A6BEB2" />
              <stop offset="48%" stopColor="#86A295" />
              <stop offset="100%" stopColor="#698679" />
            </linearGradient>
          </defs>
          {/* Soft ambient shadow cast by the sculpted sage ring onto the parchment tile */}
          <ellipse
            cx="51"
            cy="55"
            rx="21.5"
            ry="29.5"
            transform="rotate(18 51 55)"
            fill="none"
            stroke="#18364A"
            strokeOpacity="0.10"
            strokeWidth="12.5"
          />
          {/* Sculpted italic sage-green O-ring perch (matches odyssey_arctic_tern_v3.mp4) */}
          <ellipse
            cx="50"
            cy="52"
            rx="21.5"
            ry="29.5"
            transform="rotate(18 50 52)"
            fill="none"
            stroke="url(#odie-sage-ring-grad)"
            strokeWidth="10.8"
          />
          {/* Subtle upper-left specular edge along the sage ring */}
          <ellipse
            cx="49.2"
            cy="51.2"
            rx="21.5"
            ry="29.5"
            transform="rotate(18 49.2 51.2)"
            fill="none"
            stroke="#DFECE5"
            strokeOpacity="0.42"
            strokeWidth="1.8"
          />
        </svg>
      </span>

      {/* Live HiDPI Naturalistic Odie Canvas (overflows tile cleanly so crown & hop breathe freely) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 z-10 h-[260%] w-[260%] -translate-x-1/2 -translate-y-1/2"
      />
    </span>
  );
};

interface OdysseyWordmarkProps {
  className?: string;
  mascotClassName?: string;
  /** True while Odie is perched on this wordmark's badge. */
  mascotPerched?: boolean;
  /** Marks this wordmark's badge as the active screen perch. */
  isActivePerch?: boolean;
  /** Increment to trigger an immediate curious head-cock & wing-shoulder perk. */
  mascotPerkNonce?: number;
  /** Optional click handler on Odie's perch badge (e.g. Home scouting loop). */
  onMascotClick?: () => void;
  /** Optional hover handler on Odie's perch badge (triggers curious perk). */
  onMascotHover?: () => void;
  /** Accessible label when Odie's badge is interactive. */
  mascotAriaLabel?: string;
}

export const OdysseyWordmark: React.FC<OdysseyWordmarkProps> = ({
  className = 'text-xl',
  mascotClassName = 'h-9 w-9 sm:h-10 sm:w-10',
  mascotPerched = true,
  isActivePerch = false,
  mascotPerkNonce = 0,
  onMascotClick,
  onMascotHover,
  mascotAriaLabel = 'Fly Odie across Home',
}) => {
  const mascotNode = (
    <OdysseyMascot
      className={mascotClassName}
      alt=""
      perched={mascotPerched}
      isActivePerch={isActivePerch}
      perkNonce={mascotPerkNonce}
    />
  );

  return (
    <span className={`inline-flex items-center gap-2.5 overflow-visible ${className}`}>
      {onMascotClick ? (
        <button
          type="button"
          data-testid="odie-home-perch"
          onClick={onMascotClick}
          onMouseEnter={onMascotHover}
          aria-label={mascotAriaLabel}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center overflow-visible rounded-xl p-0.5 transition-transform duration-150 hover:scale-[1.04] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#225D58]/60"
        >
          {mascotNode}
        </button>
      ) : (
        mascotNode
      )}
      <span className="font-display font-bold leading-none tracking-[-0.025em] text-[#16364E]">
        Odyssey
      </span>
    </span>
  );
};

interface FlightSoundToggleProps {
  muted: boolean;
  onToggle: () => void;
  className?: string;
}

/**
 * Quiet, accessible audio toggle for Odyssey's procedural Arctic tern flight soundscape.
 */
export const FlightSoundToggle: React.FC<FlightSoundToggleProps> = ({
  muted,
  onToggle,
  className = '',
}) => (
  <button
    type="button"
    onClick={onToggle}
    aria-label={muted ? 'Unmute flight sounds' : 'Mute flight sounds'}
    aria-pressed={muted}
    title={muted ? 'Unmute flight sounds' : 'Mute flight sounds'}
    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#476072] transition-colors hover:bg-[#EAE0CE] hover:text-[#16364E] ${className}`}
  >
    {muted ? (
      <VolumeX className="h-4 w-4" aria-hidden="true" />
    ) : (
      <Volume2 className="h-4 w-4" aria-hidden="true" />
    )}
  </button>
);
