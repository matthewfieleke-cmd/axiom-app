import React, { useEffect, useRef, useState } from 'react';
import {
  FLIGHT_DURATION_MS,
  VORTEX_MOTES,
  VORTEX_RIBBONS,
  projectMascotTern,
  sampleFlightFrame,
  type FlightFrameState,
  type FlightPhase,
  type Point2D,
  type RectBox,
} from '../engine/birdFlightMath';
import { playFlightAudioSequence } from '../engine/flightAudio';

export interface ActiveFlightRequest {
  id: number;
  fromPerch: RectBox;
  targetCard: RectBox;
  soundMuted: boolean;
}

interface BirdFlightOverlayProps {
  flight: ActiveFlightRequest | null;
  /** Called once at Act 3 opaque midpoint so App can swap the underlying view silently. */
  onCommitRoute: (flightId: number) => void;
  /** Called when the tern approaches the destination perch and crossfades into the badge. */
  onPerchHandover: (flightId: number) => void;
  /** Called at t=1.0 when the overlay finishes cleanly. */
  onComplete: (flightId: number) => void;
  /** Queries the freshly mounted destination screen's top-right mascot perch rect. */
  measureDestPerch: () => RectBox | null;
}

/**
 * Draws the high-resolution swirling Odyssey ribbon vortex using 36-step curved
 * calligraphic paths, radial atmospheric depth gradients, feathered portal rim,
 * and multi-depth orbiting circular motes.
 */
function drawVortexLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frame: FlightFrameState
) {
  if (frame.vortexAlpha <= 0.002) return;

  const maxDim = Math.hypot(w, h);
  const vp = frame.vanishingPoint;
  const reach = maxDim * 0.96;

  ctx.save();
  ctx.globalAlpha = frame.vortexAlpha;

  // Act 2: radial portal blooming outward smoothly from the tapped card center
  let portalRadius = 0;
  const isPortalClipping = frame.phase === 'portal' && frame.portalExpand < 1.36;
  if (isPortalClipping) {
    portalRadius = Math.max(24, frame.portalExpand * maxDim);
    ctx.beginPath();
    ctx.arc(frame.portalOrigin.x, frame.portalOrigin.y, portalRadius, 0, Math.PI * 2);
    ctx.clip();
  }

  // Gentle forward glide zoom-through during Act 4 emergence
  if (frame.exitReveal > 0) {
    const zoom = 1 + frame.exitReveal * 0.12;
    ctx.translate(vp.x, vp.y);
    ctx.scale(zoom, zoom);
    ctx.translate(-vp.x, -vp.y);
  }

  // Warm parchment base with luminous vanishing-point center gradient
  const bgGrad = ctx.createRadialGradient(
    vp.x,
    vp.y,
    6,
    vp.x,
    vp.y,
    Math.max(w, h) * 0.72
  );
  bgGrad.addColorStop(0, '#FFFDF8');
  bgGrad.addColorStop(0.24, '#F8F2E7');
  bgGrad.addColorStop(0.68, '#F3EBDC');
  bgGrad.addColorStop(1, '#EBE0CE');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(-w * 0.2, -h * 0.2, w * 1.4, h * 1.4);

  // High-resolution 36-sample calligraphic logarithmic-spiral tapered ribbons
  const steps = 36;
  for (let i = 0; i < VORTEX_RIBBONS.length; i++) {
    const rib = VORTEX_RIBBONS[i];
    const pulse = 1 + Math.sin(frame.vortexTravel * 1.35 + rib.id * 0.85) * 0.065;
    const halfWidth = rib.angularWidth * 0.5 * pulse;

    ctx.beginPath();

    // Outer edge: from vanishing eye outward to beyond viewport corners
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const r = 6 + reach * Math.pow(u, 1.46);
      const taper = Math.pow(u, 0.86);
      const theta =
        rib.baseAngle +
        frame.vortexSpin +
        rib.twist * Math.pow(u, 0.72) -
        halfWidth * taper;
      const px = vp.x + Math.cos(theta) * r;
      const py = vp.y + Math.sin(theta) * r;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }

    // Inner return edge: from perimeter back into the luminous eye
    for (let s = steps; s >= 0; s--) {
      const u = s / steps;
      const r = 6 + reach * Math.pow(u, 1.46);
      const taper = Math.pow(u, 0.86);
      const theta =
        rib.baseAngle +
        frame.vortexSpin +
        rib.twist * Math.pow(u, 0.72) +
        halfWidth * taper;
      const px = vp.x + Math.cos(theta) * r;
      const py = vp.y + Math.sin(theta) * r;
      ctx.lineTo(px, py);
    }

    ctx.closePath();

    // Radial atmospheric depth gradient: sunlit pastel mist near eye -> rich ink at edges
    const ribGrad = ctx.createRadialGradient(vp.x, vp.y, 12, vp.x, vp.y, reach * 0.72);
    ribGrad.addColorStop(0, rib.innerColor);
    ribGrad.addColorStop(0.32, rib.color);
    ribGrad.addColorStop(1, rib.color);
    ctx.fillStyle = ribGrad;
    ctx.fill();

    // Delicate warm-parchment calligraphic pinstripe along major ribbons
    if (rib.highlight) {
      ctx.beginPath();
      for (let s = 2; s <= steps; s++) {
        const u = s / steps;
        const r = 8 + reach * Math.pow(u, 1.46);
        const theta =
          rib.baseAngle +
          frame.vortexSpin +
          rib.twist * Math.pow(u, 0.72);
        const px = vp.x + Math.cos(theta) * r;
        const py = vp.y + Math.sin(theta) * r;
        if (s === 2) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(248, 242, 231, 0.52)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }

  // Orbiting circular velocity motes with subtle depth-fade & crisp silhouette
  for (let i = 0; i < VORTEX_MOTES.length; i++) {
    const mote = VORTEX_MOTES[i];
    const u = (mote.phaseOffset + frame.vortexTravel * mote.speed * 0.2) % 1;
    const r = 12 + reach * Math.pow(u, 1.54);
    const theta =
      mote.angle +
      frame.vortexSpin * 0.94 +
      mote.orbitTwist * Math.pow(u, 0.74);
    const mx = vp.x + Math.cos(theta) * r;
    const my = vp.y + Math.sin(theta) * r;

    const dotRadius = Math.max(1.2, mote.radius * (0.24 + u * 1.18));
    const fadeIn = Math.min(1, u * 4.2);
    const fadeOut = u > 0.88 ? (1 - u) / 0.12 : 1;

    ctx.save();
    ctx.globalAlpha = frame.vortexAlpha * fadeIn * fadeOut * 0.92;
    ctx.fillStyle = mote.color;
    ctx.beginPath();
    ctx.arc(mx, my, dotRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Luminous atmospheric mist at the tunnel vanishing point
  const centerWash = ctx.createRadialGradient(vp.x, vp.y, 0, vp.x, vp.y, 64);
  centerWash.addColorStop(0, 'rgba(255, 253, 248, 0.96)');
  centerWash.addColorStop(0.45, 'rgba(248, 242, 231, 0.58)');
  centerWash.addColorStop(1, 'rgba(248, 242, 231, 0)');
  ctx.fillStyle = centerWash;
  ctx.beginPath();
  ctx.arc(vp.x, vp.y, 64, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Soft warm rim halo along the expanding portal boundary during Act 2
  if (isPortalClipping && portalRadius > 24) {
    ctx.save();
    ctx.globalAlpha = frame.vortexAlpha * (1 - Math.min(1, frame.portalExpand * 0.72)) * 0.65;
    ctx.strokeStyle = '#FBF7F0';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(frame.portalOrigin.x, frame.portalOrigin.y, portalRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Draws silky wingtip slipstream ribbons trailing behind the Arctic tern during POV flight.
 */
function drawWingtipSlipstreams(
  ctx: CanvasRenderingContext2D,
  leftTrail: Point2D[],
  rightTrail: Point2D[],
  alpha: number
) {
  if (alpha <= 0.01) return;

  const drawRibbon = (pts: Point2D[]) => {
    if (pts.length < 3) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < pts.length; i++) {
      const frac = i / (pts.length - 1);
      ctx.beginPath();
      ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
      ctx.lineTo(pts[i].x, pts[i].y);
      ctx.strokeStyle = `rgba(253, 250, 243, ${(alpha * frac * 0.55).toFixed(3)})`;
      ctx.lineWidth = 0.8 + frac * 2.8;
      ctx.stroke();
    }
    ctx.restore();
  };

  drawRibbon(leftTrail);
  drawRibbon(rightTrail);
}

/**
 * Traces a silky C1-continuous closed quadratic-midpoint Bezier path while keeping
 * designated vertices (wingtips, beak tip, swallowtail prongs) razor-sharp like
 * the Odyssey woodblock app icon.
 */
function traceSmoothClosedPath(
  ctx: CanvasRenderingContext2D,
  points: readonly Point2D[],
  sharpIndices: readonly number[]
) {
  const n = points.length;
  if (n < 3) return;

  const sharp = new Set(sharpIndices);
  const last = points[n - 1];
  const first = points[0];
  const startX = sharp.has(0) ? first.x : (last.x + first.x) * 0.5;
  const startY = sharp.has(0) ? first.y : (last.y + first.y) * 0.5;

  ctx.moveTo(startX, startY);

  for (let i = 0; i < n; i++) {
    const curr = points[i];
    const nextIdx = (i + 1) % n;
    const next = points[nextIdx];
    const midX = (curr.x + next.x) * 0.5;
    const midY = (curr.y + next.y) * 0.5;

    if (sharp.has(i)) {
      if (sharp.has(nextIdx)) {
        ctx.lineTo(next.x, next.y);
      } else {
        ctx.lineTo(midX, midY);
      }
    } else if (sharp.has(nextIdx)) {
      ctx.quadraticCurveTo(curr.x, curr.y, next.x, next.y);
    } else {
      ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
    }
  }

  ctx.closePath();
}

/**
 * Renders Odyssey's smooth curved app-icon Arctic tern (Spruce Teal & Midnight Navy
 * sickle wings, warm cream breast & negative-space swooshes, vibrant terracotta beak,
 * slender forked swallowtail) plus a silky 5-pass feathered drop shadow over UI cards.
 */
function drawMascotTern(
  ctx: CanvasRenderingContext2D,
  frame: FlightFrameState
): { leftWingTip: Point2D; rightWingTip: Point2D } | null {
  if (frame.birdOpacity <= 0.005) return null;

  const { parts, leftWingTip, rightWingTip, eyeAccent } = projectMascotTern(frame);

  // 1. Silky 5-pass feathered silhouette drop shadow (zero ctx.filter -> 60fps & zero Skia artifacts)
  if (frame.shadowAlpha > 0.004) {
    const spreadBias = (frame.shadowSpread - 1) * 0.22;
    const layers = [
      { dx: 3, dy: frame.shadowOffsetY, scale: 0.98 + spreadBias, weight: 0.3 },
      { dx: 4, dy: frame.shadowOffsetY + 2, scale: 1.01 + spreadBias, weight: 0.24 },
      { dx: 5, dy: frame.shadowOffsetY + 4, scale: 1.04 + spreadBias, weight: 0.17 },
      { dx: 6, dy: frame.shadowOffsetY + 6, scale: 1.07 + spreadBias, weight: 0.1 },
      { dx: 7, dy: frame.shadowOffsetY + 8, scale: 1.1 + spreadBias, weight: 0.05 },
    ];
    for (const layer of layers) {
      ctx.save();
      ctx.globalAlpha = frame.shadowAlpha * frame.birdOpacity * layer.weight;
      ctx.translate(frame.birdPos.x + layer.dx, frame.birdPos.y + layer.dy);
      ctx.scale(layer.scale, layer.scale);
      ctx.translate(-frame.birdPos.x, -frame.birdPos.y);
      ctx.fillStyle = '#18334A';
      ctx.beginPath();
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (!part.castsShadow) continue;
        traceSmoothClosedPath(ctx, part.points, part.sharpIndices);
      }
      ctx.fill();
      ctx.restore();
    }
  }

  // 2. Smooth curved modernist vector plumage (depth-sorted back-to-front)
  ctx.save();
  ctx.globalAlpha = frame.birdOpacity;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    ctx.beginPath();
    traceSmoothClosedPath(ctx, part.points, part.sharpIndices);

    const dx = part.gradEnd.x - part.gradStart.x;
    const dy = part.gradEnd.y - part.gradStart.y;
    if (Math.hypot(dx, dy) > 1.5) {
      const grad = ctx.createLinearGradient(
        part.gradStart.x,
        part.gradStart.y,
        part.gradEnd.x,
        part.gradEnd.y
      );
      grad.addColorStop(0, part.colorStart);
      grad.addColorStop(0.55, part.colorMid);
      grad.addColorStop(1, part.colorEnd);
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = part.colorMid;
    }
    ctx.fill();

    if (part.strokeStyle && part.strokeWidth > 0) {
      ctx.strokeStyle = part.strokeStyle;
      ctx.lineWidth = part.strokeWidth;
      ctx.stroke();
    }
  }

  // Subtle warm-parchment eye accent on the sleek navy crown (visible in 3/4 profile)
  if (eyeAccent) {
    ctx.save();
    ctx.globalAlpha = frame.birdOpacity * eyeAccent.alpha;
    ctx.fillStyle = '#FAF4E8';
    ctx.beginPath();
    ctx.arc(eyeAccent.x, eyeAccent.y, eyeAccent.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();

  return { leftWingTip, rightWingTip };
}

/**
 * Full-viewport fixed Retina canvas orchestrating the 2.85-second 3D origami tern
 * lift-off, dive, chase-POV swirling ribbon flight, and top-right perch landing.
 */
export const BirdFlightOverlay: React.FC<BirdFlightOverlayProps> = ({
  flight,
  onCommitRoute,
  onPerchHandover,
  onComplete,
  measureDestPerch,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activePhase, setActivePhase] = useState<FlightPhase>('departing');

  const callbacksRef = useRef({
    onCommitRoute,
    onPerchHandover,
    onComplete,
    measureDestPerch,
  });
  callbacksRef.current = {
    onCommitRoute,
    onPerchHandover,
    onComplete,
    measureDestPerch,
  };

  useEffect(() => {
    if (!flight) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const flightId = flight.id;
    let cancelled = false;
    let rafId = 0;
    let routeCommitted = false;
    let framesSinceCommit = 0;
    let handoverTriggered = false;
    let cachedDestPerch: RectBox | null = null;
    let lastReportedPhase: FlightPhase = 'departing';
    let firstRafTimestamp: number | null = null;

    // Rolling wingtip slipstream history for tunnel flight polish
    const leftTrail: Point2D[] = [];
    const rightTrail: Point2D[] = [];
    const MAX_TRAIL_POINTS = 14;

    setActivePhase('departing');

    const syncCanvasSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const targetW = Math.max(1, Math.round(vw * dpr));
      const targetH = Math.max(1, Math.round(vh * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width: vw, height: vh };
    };

    const drawAtProgress = (rawT: number) => {
      const viewport = syncCanvasSize();

      // Wait 2 frames after route commit so React has mounted the destination top-right perch
      if (routeCommitted && !cachedDestPerch) {
        framesSinceCommit += 1;
        if (framesSinceCommit >= 2) {
          cachedDestPerch = callbacksRef.current.measureDestPerch();
        }
      }

      const frame = sampleFlightFrame(
        rawT,
        viewport,
        flight.fromPerch,
        flight.targetCard,
        cachedDestPerch
      );

      if (frame.phase !== lastReportedPhase) {
        lastReportedPhase = frame.phase;
        setActivePhase(frame.phase);
      }

      if (frame.shouldCommitRoute && !routeCommitted) {
        routeCommitted = true;
        callbacksRef.current.onCommitRoute(flightId);
      }

      if (!frame.destPerchEmpty && !handoverTriggered) {
        handoverTriggered = true;
        callbacksRef.current.onPerchHandover(flightId);
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, viewport.width, viewport.height);
      drawVortexLayer(ctx, viewport.width, viewport.height, frame);

      // Drift existing slipstream points gently outward away from the vanishing point
      if (frame.slipstreamAlpha > 0.01) {
        const vp = frame.vanishingPoint;
        for (const p of leftTrail) {
          p.x += (p.x - vp.x) * 0.075;
          p.y += (p.y - vp.y) * 0.075 + 2.4;
        }
        for (const p of rightTrail) {
          p.x += (p.x - vp.x) * 0.075;
          p.y += (p.y - vp.y) * 0.075 + 2.4;
        }
        drawWingtipSlipstreams(ctx, leftTrail, rightTrail, frame.slipstreamAlpha);
      }

      const tips = drawMascotTern(ctx, frame);
      if (tips && frame.slipstreamAlpha > 0.01) {
        leftTrail.push({ x: tips.leftWingTip.x, y: tips.leftWingTip.y });
        rightTrail.push({ x: tips.rightWingTip.x, y: tips.rightWingTip.y });
        if (leftTrail.length > MAX_TRAIL_POINTS) leftTrail.shift();
        if (rightTrail.length > MAX_TRAIL_POINTS) rightTrail.shift();
      } else if (leftTrail.length > 0) {
        leftTrail.length = 0;
        rightTrail.length = 0;
      }
    };

    const cancelAudio = playFlightAudioSequence(
      FLIGHT_DURATION_MS,
      flight.soundMuted
    );

    // Paint initial pose immediately on tap, then anchor smooth clock on first rAF frame
    drawAtProgress(0);

    const renderTick = (now: number) => {
      if (cancelled) return;
      if (firstRafTimestamp === null) {
        firstRafTimestamp = now;
      }
      const elapsed = Math.max(0, now - firstRafTimestamp);
      const rawT = Math.min(1, elapsed / FLIGHT_DURATION_MS);

      drawAtProgress(rawT);

      if (rawT < 1) {
        rafId = window.requestAnimationFrame(renderTick);
      } else {
        callbacksRef.current.onComplete(flightId);
      }
    };

    rafId = window.requestAnimationFrame(renderTick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      cancelAudio();
    };
  }, [flight]);

  if (!flight) return null;

  return (
    <div
      data-testid="bird-flight-overlay"
      data-flight-phase={activePhase}
      aria-hidden="true"
      className="fixed inset-0 z-50 pointer-events-none select-none overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
};
