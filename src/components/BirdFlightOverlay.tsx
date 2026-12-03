import React, { useEffect, useRef } from 'react';
import {
  FLIGHT_DURATION_MS,
  VORTEX_MOTES,
  VORTEX_RIBBONS,
  VORTEX_STREAKS,
  projectMascotTern,
  sampleFlightFrame,
  type FlightFrameState,
  type FlightPhase,
  type Point2D,
  type RectBox,
  type StageCameraState,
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
  /** Live DOM viewport stage container synchronized at 60fps with the 3D portal camera. */
  stageRef: React.RefObject<HTMLDivElement | null>;
  /** Called once at Phase 3 opaque midpoint so App can swap the underlying view silently. */
  onCommitRoute: (flightId: number) => void;
  /** Called when the tern settles onto the destination top-right perch. */
  onPerchHandover: (flightId: number) => void;
  /** Called at t=1.0 when the overlay finishes cleanly. */
  onComplete: (flightId: number) => void;
  /** Queries the freshly mounted destination screen's top-right mascot perch rect. */
  measureDestPerch: () => RectBox | null;
}

const VORTEX_TEX_SIZE = 896;
const VORTEX_TEX_CENTER = VORTEX_TEX_SIZE * 0.5;
const VORTEX_TEX_RADIUS = VORTEX_TEX_SIZE * 0.492;

/**
 * Applies GPU-light transform & opacity directly to the live DOM viewport stage
 * inside requestAnimationFrame (zero React re-renders and zero redundant writes).
 */
function applyStageCamera(
  el: HTMLDivElement | null,
  stage: StageCameraState | null,
  lastModeRef?: { current: StageCameraState['mode'] | null }
) {
  if (!el) return;
  if (!stage || stage.mode === 'settled') {
    if (lastModeRef && lastModeRef.current === 'settled' && stage) return;
    el.style.willChange = '';
    el.style.visibility = '';
    el.style.transformOrigin = '';
    el.style.transform = '';
    el.style.opacity = '';
    if (lastModeRef) lastModeRef.current = stage ? 'settled' : null;
    return;
  }

  if (stage.mode === 'hidden') {
    // Runs ONCE at t=0.275 to completely free the GPU compositor during the tunnel
    if (lastModeRef && lastModeRef.current === 'hidden') return;
    el.style.visibility = 'hidden';
    el.style.opacity = '0';
    el.style.transform = '';
    if (lastModeRef) lastModeRef.current = 'hidden';
    return;
  }

  el.style.visibility = '';
  el.style.willChange = 'transform, opacity';
  el.style.transformOrigin = `${stage.originX.toFixed(1)}px ${stage.originY.toFixed(1)}px`;
  el.style.transform = `translate3d(${stage.translateX.toFixed(2)}px, ${stage.translateY.toFixed(2)}px, 0) rotate(${stage.rotateDeg.toFixed(3)}deg) scale(${stage.scale.toFixed(4)})`;
  el.style.opacity = stage.opacity.toFixed(3);
  if (lastModeRef) lastModeRef.current = stage.mode;
}

/**
 * Feathers the outer perimeter of a pre-baked circular vortex canvas so it blooms
 * outward from the tapped card center as a silky soft-edged iris with ZERO ctx.clip().
 */
function applySoftCircularEdgeFeather(
  ctx: CanvasRenderingContext2D,
  size: number,
  opaqueStop: number
) {
  const cx = size * 0.5;
  const r = size * 0.5;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-in';
  const mask = ctx.createRadialGradient(cx, cx, r * opaqueStop, cx, cx, r);
  mask.addColorStop(0, 'rgba(0, 0, 0, 1)');
  mask.addColorStop(0.55, 'rgba(0, 0, 0, 0.72)');
  mask.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = mask;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();
}

/**
 * Punches a soft-feathered transparent central aperture through a pre-baked warp tunnel
 * canvas so the glowing miniature destination cards shine cleanly through the end of the tunnel.
 */
function applyHollowCenterAperture(
  ctx: CanvasRenderingContext2D,
  size: number,
  clearStop: number,
  opaqueStop: number
) {
  const cx = size * 0.5;
  const r = size * 0.5;
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  const hole = ctx.createRadialGradient(cx, cx, r * clearStop, cx, cx, r * opaqueStop);
  hole.addColorStop(0, 'rgba(0, 0, 0, 1)');
  hole.addColorStop(0.52, 'rgba(0, 0, 0, 0.72)');
  hole.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = hole;
  ctx.beginPath();
  ctx.arc(cx, cx, r * opaqueStop, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws converging calligraphic tunnel ribs radiating outward from the hollow tunnel mouth
 * with gentle spiral curvature so the walls read as a deep 3D cylindrical warp tunnel.
 */
function paintWarpTunnelRibs(
  ctx: CanvasRenderingContext2D,
  layer: 'back' | 'front',
  cx: number,
  cy: number,
  reach: number,
  twistScale: number,
  angleOffset: number
) {
  const steps = 24;
  for (let i = 0; i < VORTEX_RIBBONS.length; i++) {
    const rib = VORTEX_RIBBONS[i];
    if (rib.layer !== layer) continue;

    const halfWidth = rib.angularWidth * 0.52;
    const ribTwist = rib.twist * twistScale;
    ctx.beginPath();

    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const r = reach * (0.11 + 0.89 * Math.pow(u, 1.38));
      const taper = 0.34 + 0.66 * Math.pow(u, 0.88);
      const theta =
        rib.baseAngle + angleOffset + ribTwist * Math.pow(u, 0.66) - halfWidth * taper;
      const px = cx + Math.cos(theta) * r;
      const py = cy + Math.sin(theta) * r;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }

    for (let s = steps; s >= 0; s--) {
      const u = s / steps;
      const r = reach * (0.11 + 0.89 * Math.pow(u, 1.38));
      const taper = 0.34 + 0.66 * Math.pow(u, 0.88);
      const theta =
        rib.baseAngle + angleOffset + ribTwist * Math.pow(u, 0.66) + halfWidth * taper;
      const px = cx + Math.cos(theta) * r;
      const py = cy + Math.sin(theta) * r;
      ctx.lineTo(px, py);
    }

    ctx.closePath();
    ctx.fillStyle = rib.color;
    ctx.fill();

    if (rib.highlight) {
      ctx.beginPath();
      for (let s = 1; s <= steps; s++) {
        const u = s / steps;
        const r = reach * (0.11 + 0.89 * Math.pow(u, 1.38));
        const theta = rib.baseAngle + angleOffset + ribTwist * Math.pow(u, 0.66);
        const px = cx + Math.cos(theta) * r;
        const py = cy + Math.sin(theta) * r;
        if (s === 1) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.34)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
  }
}

/**
 * Bakes all 4 hollow circular high-resolution GPU warp tunnel layers ONCE off the critical path:
 *  1. Hollow Tunnel Wall: deep cylindrical perspective shading + converging calligraphic ribs
 *     + backlit sunlit inner lip + transparent center mouth for the gleaming destination cards
 *  2-4. Three Staggered Hollow Warp Sleeves: ribbed architectural tunnel rings, converging
 *     streaks & velocity motes that rocket exponentially past the viewer without ever blocking
 *     the destination cards shining ahead!
 */
function bakeHollowWarpTunnelCanvases(
  wallCanvas: HTMLCanvasElement | null,
  sleeveACanvas: HTMLCanvasElement | null,
  sleeveBCanvas: HTMLCanvasElement | null,
  sleeveCCanvas: HTMLCanvasElement | null
) {
  const size = VORTEX_TEX_SIZE;
  const c = VORTEX_TEX_CENTER;
  const reach = VORTEX_TEX_RADIUS;

  // ── Layer 1: Hollow Outer Warp Tunnel Wall ──
  if (wallCanvas) {
    wallCanvas.width = size;
    wallCanvas.height = size;
    const ctx = wallCanvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, size, size);

      // True tunnel depth shading: sunlit warm parchment near the distant card opening,
      // deepening into rich atmospheric teal-slate tunnel walls toward the outer perimeter
      const wallGrad = ctx.createRadialGradient(c, c, reach * 0.12, c, c, reach);
      wallGrad.addColorStop(0, '#FFFDF7');
      wallGrad.addColorStop(0.22, '#F7EFE0');
      wallGrad.addColorStop(0.48, '#DECDB4');
      wallGrad.addColorStop(0.76, '#A3B0A8');
      wallGrad.addColorStop(1, '#264E5D');
      ctx.fillStyle = wallGrad;
      ctx.beginPath();
      ctx.arc(c, c, reach, 0, Math.PI * 2);
      ctx.fill();

      // Deep converging longitudinal ribs (gentle cylindrical swirl instead of flat pinwheel)
      paintWarpTunnelRibs(ctx, 'back', c, c, reach * 0.99, 0.56, 0);
      ctx.save();
      ctx.globalAlpha = 0.72;
      paintWarpTunnelRibs(ctx, 'front', c, c, reach * 0.98, 0.44, 0.14);
      ctx.restore();

      // Subtle concentric perspective depth shadow bands echoing tunnel curvature
      const depthBands = [0.24, 0.37, 0.54, 0.74];
      for (let i = 0; i < depthBands.length; i++) {
        const r = reach * depthBands[i];
        ctx.strokeStyle =
          i % 2 === 0 ? 'rgba(255, 250, 240, 0.42)' : 'rgba(20, 50, 68, 0.22)';
        ctx.lineWidth = 2.0 + i * 1.1;
        ctx.beginPath();
        ctx.arc(c, c, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Luminous warm sunlit halo hugging the inner lip so destination cards appear backlit
      const lipGlow = ctx.createRadialGradient(c, c, reach * 0.11, c, c, reach * 0.34);
      lipGlow.addColorStop(0, 'rgba(255, 253, 248, 0.96)');
      lipGlow.addColorStop(0.32, 'rgba(252, 245, 232, 0.74)');
      lipGlow.addColorStop(0.65, 'rgba(217, 88, 38, 0.16)');
      lipGlow.addColorStop(1, 'rgba(248, 242, 231, 0)');
      ctx.fillStyle = lipGlow;
      ctx.beginPath();
      ctx.arc(c, c, reach * 0.34, 0, Math.PI * 2);
      ctx.fill();

      // Punch the soft hollow center mouth (0..12.5% 100% clear, 12.5..20.5% feathered lip)
      applyHollowCenterAperture(ctx, size, 0.125, 0.205);
      // Soft outer bloom feather so Phase 2 entry opens cleanly with zero clip edges
      applySoftCircularEdgeFeather(ctx, size, 0.85);
    }
  }

  // ── Layers 2-4: Three Staggered Hollow Exponential Warp Sleeves ──
  const paintWarpSleeve = (
    canvas: HTMLCanvasElement | null,
    angleOffset: number,
    accentColor: string
  ) => {
    if (!canvas) return;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, size, size);

    // 1. Sculpted architectural tunnel rings rushing forward along the sleeve
    const ringRadii = [0.24, 0.41, 0.62, 0.83];
    for (let i = 0; i < ringRadii.length; i++) {
      const r = reach * ringRadii[i];
      // Soft shadow underside for 3D ribbed relief
      ctx.strokeStyle = 'rgba(18, 44, 62, 0.28)';
      ctx.lineWidth = 3.2 + i * 1.4;
      ctx.beginPath();
      ctx.ellipse(c, c, r * 1.03, r * 0.97, angleOffset + i * 0.48, 0, Math.PI * 2);
      ctx.stroke();

      // Sunlit warm parchment or sage-accent inner highlight ring
      ctx.strokeStyle =
        i % 2 === 0 ? 'rgba(255, 251, 242, 0.72)' : accentColor;
      ctx.lineWidth = 1.8 + i * 0.75;
      ctx.beginPath();
      ctx.ellipse(c, c, r * 1.02, r * 0.98, angleOffset + i * 0.48, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 2. Bold radial hyperspace warp needles streaking straight along the tunnel walls
    ctx.lineCap = 'round';
    for (let i = 0; i < VORTEX_STREAKS.length; i++) {
      const st = VORTEX_STREAKS[i];
      const uTail = 0.2 + st.phaseOffset * 0.44;
      const uHead = Math.min(0.92, uTail + 0.16 + st.lengthFactor * 0.72);
      const rTail = reach * uTail;
      const rHead = reach * uHead;
      const twistTail = st.angle + angleOffset + 0.34 * Math.pow(uTail, 0.75);
      const twistHead = st.angle + angleOffset + 0.34 * Math.pow(uHead, 0.75);

      ctx.globalAlpha = 0.74;
      ctx.strokeStyle = st.color;
      ctx.lineWidth = st.width * 1.55;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(twistTail) * rTail, c + Math.sin(twistTail) * rTail);
      ctx.lineTo(c + Math.cos(twistHead) * rHead, c + Math.sin(twistHead) * rHead);
      ctx.stroke();
    }

    // 3. Orbiting warp-speed velocity motes embedded along the tunnel wall
    for (let i = 0; i < VORTEX_MOTES.length; i++) {
      const mote = VORTEX_MOTES[i];
      if (i % 2 !== 0) continue;
      const u = 0.24 + mote.phaseOffset * 0.64;
      const r = reach * u;
      const theta = mote.angle + angleOffset + 0.42 * Math.pow(u, 0.7);
      const mx = c + Math.cos(theta) * r;
      const my = c + Math.sin(theta) * r;
      const dotRadius = Math.max(2.2, mote.radius * (0.55 + u * 1.1));

      ctx.globalAlpha = 0.82;
      ctx.fillStyle = mote.color;
      ctx.beginPath();
      ctx.arc(mx, my, dotRadius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Guarantee a clean hollow center so approaching destination cards stay crystal clear!
    applyHollowCenterAperture(ctx, size, 0.16, 0.24);
    applySoftCircularEdgeFeather(ctx, size, 0.8);
  };

  paintWarpSleeve(sleeveACanvas, 0, 'rgba(140, 165, 145, 0.56)');
  paintWarpSleeve(sleeveBCanvas, 1.05, 'rgba(217, 88, 38, 0.44)');
  paintWarpSleeve(sleeveCCanvas, 2.1, 'rgba(34, 93, 88, 0.52)');
}

/**
 * Draws anatomy-true swept-back lower peripheral wing shoulders (Spruce Teal left,
 * Midnight Navy right) as seen from inside the Arctic tern's own eyes:
 *   • Roots tuck low near the bottom-left and bottom-right shoulder zones (behind/below our eyes)
 *   • Curved sickle leading edges arc gracefully OUTWARD and BACKWARD off the left & right edges
 *   • Concave trailing edge leaves bright sky visible underneath so wings read as suspended airfoils
 *   • ZERO ctx.clip() passes (eliminates GPU stencil flushes when wings appear)
 */
function drawPeripheralShoulderWings(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  frame: FlightFrameState
): { leftTip: Point2D; rightTip: Point2D } | null {
  const fp = frame.fpWings;
  if (fp.alpha <= 0.005) return null;

  const minDim = Math.min(w, h);
  const shoulderRootSpan = Math.min(w * 0.27, minDim * 0.31);
  const crestHeight = Math.min(h * 0.165, 146);

  const renderShoulderWing = (side: -1 | 1): Point2D => {
    const isLeft = side < 0;
    const bankLift = side * Math.sin(fp.bankRad) * h * 0.11;
    const flapLift = -fp.flap * h * 0.052;
    const tuckDown = fp.pullForward * h * 0.2;

    const rootLeadX = isLeft ? shoulderRootSpan : w - shoulderRootSpan;
    const rootLeadY = h + 24 + tuckDown;

    const carpalX = isLeft ? shoulderRootSpan * 0.56 : w - shoulderRootSpan * 0.56;
    const carpalY =
      h - crestHeight * 0.88 + bankLift * 0.72 + flapLift * 0.82 + tuckDown;

    const outerX = isLeft ? -48 : w + 48;
    const outerLeadY =
      h - crestHeight * 1.46 + bankLift * 1.25 + flapLift * 1.38 + tuckDown;

    const chordDepth = Math.min(crestHeight * 0.84, 118);
    const outerTrailY = outerLeadY + chordDepth;

    const rootTrailX = isLeft ? shoulderRootSpan * 0.42 : w - shoulderRootSpan * 0.42;
    const rootTrailY = h + 38 + tuckDown;

    const leadCtrl1X = isLeft ? shoulderRootSpan * 0.88 : w - shoulderRootSpan * 0.88;
    const leadCtrl1Y =
      h - crestHeight * 0.44 + bankLift * 0.42 + flapLift * 0.45 + tuckDown;

    const leadCtrl2X = isLeft ? shoulderRootSpan * 0.18 : w - shoulderRootSpan * 0.18;
    const leadCtrl2Y =
      h - crestHeight * 1.24 + bankLift * 1.06 + flapLift * 1.16 + tuckDown;

    const trailCtrlX = isLeft ? shoulderRootSpan * 0.24 : w - shoulderRootSpan * 0.24;
    const trailCtrlY =
      outerTrailY + chordDepth * 0.22 + bankLift * 0.55 + flapLift * 0.45;

    ctx.save();
    ctx.globalAlpha = fp.alpha;

    // Soft atmospheric underside shadow separating the suspended wing from the vortex behind it
    ctx.save();
    ctx.translate(0, 8);
    ctx.globalAlpha = fp.alpha * 0.16;
    ctx.beginPath();
    ctx.moveTo(rootLeadX, rootLeadY);
    ctx.quadraticCurveTo(leadCtrl1X, leadCtrl1Y, carpalX, carpalY);
    ctx.quadraticCurveTo(leadCtrl2X, leadCtrl2Y, outerX, outerLeadY);
    ctx.lineTo(outerX, outerTrailY);
    ctx.quadraticCurveTo(trailCtrlX, trailCtrlY, rootTrailX, rootTrailY);
    ctx.closePath();
    ctx.fillStyle = '#142B3E';
    ctx.fill();
    ctx.restore();

    // Primary airfoil wing blade silhouette
    ctx.beginPath();
    ctx.moveTo(rootLeadX, rootLeadY);
    ctx.quadraticCurveTo(leadCtrl1X, leadCtrl1Y, carpalX, carpalY);
    ctx.quadraticCurveTo(leadCtrl2X, leadCtrl2Y, outerX, outerLeadY);
    ctx.lineTo(outerX, outerTrailY);
    ctx.quadraticCurveTo(trailCtrlX, trailCtrlY, rootTrailX, rootTrailY);
    ctx.closePath();

    const grad = ctx.createLinearGradient(
      rootLeadX,
      carpalY,
      outerX,
      outerLeadY + chordDepth * 0.4
    );
    if (isLeft) {
      grad.addColorStop(0, '#32897D');
      grad.addColorStop(0.48, '#23695F');
      grad.addColorStop(1, '#15443E');
    } else {
      grad.addColorStop(0, '#2B567C');
      grad.addColorStop(0.48, '#1B3A56');
      grad.addColorStop(1, '#102436');
    }
    ctx.fillStyle = grad;
    ctx.fill();

    // Upper covert plumage highlight band curving outward inside silhouette (zero ctx.clip!)
    const insetSign = isLeft ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(rootLeadX + insetSign * 8, rootLeadY + 6);
    ctx.quadraticCurveTo(leadCtrl1X + insetSign * 6, leadCtrl1Y + 10, carpalX, carpalY + 10);
    ctx.quadraticCurveTo(leadCtrl2X, leadCtrl2Y + 10, outerX, outerLeadY + 10);
    ctx.lineTo(outerX, outerLeadY + chordDepth * 0.46);
    ctx.quadraticCurveTo(carpalX, carpalY + chordDepth * 0.46, rootTrailX - insetSign * 12, rootTrailY);
    ctx.closePath();
    ctx.fillStyle = isLeft
      ? 'rgba(130, 206, 194, 0.15)'
      : 'rgba(116, 166, 210, 0.15)';
    ctx.fill();

    // Two delicate swept feather-contour ribs echoing the Odyssey icon's curved grace
    ctx.strokeStyle = 'rgba(250, 244, 232, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rootLeadX + insetSign * 18, h + 16 + tuckDown);
    ctx.quadraticCurveTo(
      carpalX + insetSign * 4,
      carpalY + chordDepth * 0.34,
      outerX,
      outerLeadY + chordDepth * 0.42
    );
    ctx.stroke();

    ctx.strokeStyle = 'rgba(250, 244, 232, 0.15)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(rootTrailX - insetSign * 8, h + 22 + tuckDown);
    ctx.quadraticCurveTo(
      carpalX + insetSign * 4,
      carpalY + chordDepth * 0.64,
      outerX,
      outerLeadY + chordDepth * 0.74
    );
    ctx.stroke();

    // Crisp sunlit warm-parchment leading-edge highlight sweeping outward
    ctx.beginPath();
    ctx.moveTo(rootLeadX, rootLeadY);
    ctx.quadraticCurveTo(leadCtrl1X, leadCtrl1Y, carpalX, carpalY);
    ctx.quadraticCurveTo(leadCtrl2X, leadCtrl2Y, outerX, outerLeadY);
    ctx.strokeStyle = 'rgba(255, 252, 244, 0.88)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Subtle crisp trailing-edge rim defining the wing airfoil against the bright sky beneath
    ctx.beginPath();
    ctx.moveTo(outerX, outerTrailY);
    ctx.quadraticCurveTo(trailCtrlX, trailCtrlY, rootTrailX, rootTrailY);
    ctx.strokeStyle = 'rgba(248, 242, 231, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();

    return {
      x: isLeft ? 8 : w - 8,
      y: outerLeadY + 14,
    };
  };

  const leftTip = renderShoulderWing(-1);
  const rightTip = renderShoulderWing(1);
  return { leftTip, rightTip };
}

/**
 * Draws silky slipstream ribbons trailing cleanly off the active wingtips.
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
      ctx.strokeStyle = `rgba(253, 250, 243, ${(alpha * frac * 0.54).toFixed(3)})`;
      ctx.lineWidth = 0.9 + frac * 2.6;
      ctx.stroke();
    }
    ctx.restore();
  };

  drawRibbon(leftTrail);
  drawRibbon(rightTrail);
}

/**
 * Traces a silky C1-continuous closed quadratic-midpoint Bezier path while keeping
 * designated vertices (wingtips, beak tip, swallowtail prongs) razor-sharp.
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
 * Renders Odyssey's smooth curved app-icon Arctic tern using a compact pre-allocated
 * offscreen bounding-box buffer whenever translucent (zero X-ray part overlap AND
 * zero full-viewport bitmap copies!).
 */
function drawMascotTern(
  ctx: CanvasRenderingContext2D,
  frame: FlightFrameState,
  birdBuffer: HTMLCanvasElement,
  birdBufferCtx: CanvasRenderingContext2D | null,
  dpr: number
): { leftWingTip: Point2D; rightWingTip: Point2D } | null {
  if (frame.birdOpacity <= 0.005) return null;

  const { parts, leftWingTip, rightWingTip, eyeAccent } = projectMascotTern(frame);

  // 1. Tight velvety 5-pass feathered silhouette drop shadow (zero ctx.filter)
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

  const paintSolidAnatomy = (
    target: CanvasRenderingContext2D,
    offsetX: number,
    offsetY: number
  ) => {
    target.save();
    target.translate(offsetX, offsetY);
    target.globalAlpha = 1;
    target.lineJoin = 'round';
    target.lineCap = 'round';

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      target.beginPath();
      traceSmoothClosedPath(target, part.points, part.sharpIndices);

      const dx = part.gradEnd.x - part.gradStart.x;
      const dy = part.gradEnd.y - part.gradStart.y;
      if (Math.hypot(dx, dy) > 1.5) {
        const grad = target.createLinearGradient(
          part.gradStart.x,
          part.gradStart.y,
          part.gradEnd.x,
          part.gradEnd.y
        );
        grad.addColorStop(0, part.colorStart);
        grad.addColorStop(0.55, part.colorMid);
        grad.addColorStop(1, part.colorEnd);
        target.fillStyle = grad;
      } else {
        target.fillStyle = part.colorMid;
      }
      target.fill();

      if (part.strokeStyle && part.strokeWidth > 0) {
        target.strokeStyle = part.strokeStyle;
        target.lineWidth = part.strokeWidth;
        target.stroke();
      }
    }

    if (eyeAccent) {
      target.save();
      target.globalAlpha = eyeAccent.alpha;
      target.fillStyle = '#FAF4E8';
      target.beginPath();
      target.arc(eyeAccent.x, eyeAccent.y, eyeAccent.r, 0, Math.PI * 2);
      target.fill();
      target.restore();
    }

    target.restore();
  };

  // 2. When translucent, composite through compact pre-allocated 512x512 bounding box
  if (frame.birdOpacity < 0.99 && birdBufferCtx) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < parts.length; i++) {
      const pts = parts[i].points;
      for (let j = 0; j < pts.length; j++) {
        const pt = pts[j];
        if (pt.x < minX) minX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y > maxY) maxY = pt.y;
      }
    }
    const pad = 12;
    const boxX = Math.floor(minX - pad);
    const boxY = Math.floor(minY - pad);
    const boxW = Math.max(32, Math.ceil(maxX - minX + pad * 2));
    const boxH = Math.max(32, Math.ceil(maxY - minY + pad * 2));

    const maxPx = birdBuffer.width;
    const bufScale = Math.min(dpr, maxPx / Math.max(boxW, boxH));
    const drawW = Math.max(1, Math.round(boxW * bufScale));
    const drawH = Math.max(1, Math.round(boxH * bufScale));

    birdBufferCtx.setTransform(1, 0, 0, 1, 0, 0);
    birdBufferCtx.clearRect(0, 0, drawW + 2, drawH + 2);
    birdBufferCtx.setTransform(bufScale, 0, 0, bufScale, 0, 0);
    paintSolidAnatomy(birdBufferCtx, -boxX, -boxY);

    ctx.save();
    ctx.globalAlpha = frame.birdOpacity;
    ctx.drawImage(
      birdBuffer,
      0,
      0,
      drawW,
      drawH,
      boxX,
      boxY,
      boxW,
      boxH
    );
    ctx.restore();
    return { leftWingTip, rightWingTip };
  }

  paintSolidAnatomy(ctx, 0, 0);
  return { leftWingTip, rightWingTip };
}

/**
 * Full-viewport fixed GPU-composited flight overlay orchestrating Odyssey's 5.4-second
 * bird-POV portal flight:
 *  - Pre-bakes 4 crisp circular vortex layers ONCE on mount (warm GPU textures before first tap!)
 *  - Opens tapped card through a clip-free soft glowing portal bloom (zero ctx.clip())
 *  - Spins, banks, and zooms the multi-layer vortex purely on the GPU compositor
 *  - Uses an ultra-light foreground canvas solely for outward shoulder wings & sculpted app-icon tern
 *  - Guards arrival with a permanent one-way vortex shutdown latch & warm sunlit mist crossfade
 */
export const BirdFlightOverlay: React.FC<BirdFlightOverlayProps> = ({
  flight,
  stageRef,
  onCommitRoute,
  onPerchHandover,
  onComplete,
  measureDestPerch,
}) => {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const vortexGroupRef = useRef<HTMLDivElement | null>(null);
  const wallCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sleeveARef = useRef<HTMLCanvasElement | null>(null);
  const sleeveBRef = useRef<HTMLCanvasElement | null>(null);
  const sleeveCRef = useRef<HTMLCanvasElement | null>(null);
  const bloomHaloRef = useRef<HTMLDivElement | null>(null);
  const sunlitMistRef = useRef<HTMLDivElement | null>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const bakedRef = useRef(false);
  const birdBufferRef = useRef<HTMLCanvasElement | null>(null);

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

  // Pre-bake the hollow warp tunnel wall & 3 exponential warp sleeves ONCE during idle mount
  useEffect(() => {
    const runBake = () => {
      if (bakedRef.current) return;
      bakeHollowWarpTunnelCanvases(
        wallCanvasRef.current,
        sleeveARef.current,
        sleeveBRef.current,
        sleeveCRef.current
      );
      bakedRef.current = true;
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(runBake, { timeout: 250 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(runBake, 90);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const overlayEl = overlayRef.current;
    const vortexGroupEl = vortexGroupRef.current;
    const bloomHaloEl = bloomHaloRef.current;
    const sunlitMistEl = sunlitMistRef.current;
    const fgCanvas = fgCanvasRef.current;

    const resetOverlayHidden = () => {
      if (overlayEl) {
        delete overlayEl.dataset.flightPhase;
        overlayEl.style.visibility = 'hidden';
        overlayEl.style.opacity = '0';
      }
      if (vortexGroupEl) {
        vortexGroupEl.style.visibility = 'hidden';
        vortexGroupEl.style.opacity = '0';
      }
      if (bloomHaloEl) {
        bloomHaloEl.style.visibility = 'hidden';
        bloomHaloEl.style.opacity = '0';
      }
      if (sunlitMistEl) {
        sunlitMistEl.style.visibility = 'hidden';
        sunlitMistEl.style.opacity = '0';
      }
      if (fgCanvas) {
        const fgCtx = fgCanvas.getContext('2d');
        fgCtx?.clearRect(0, 0, fgCanvas.width, fgCanvas.height);
      }
    };

    if (!flight) {
      applyStageCamera(stageRef.current, null);
      resetOverlayHidden();
      return;
    }

    // Ensure pre-baked textures exist immediately if user tapped within first 90ms
    if (!bakedRef.current) {
      bakeHollowWarpTunnelCanvases(
        wallCanvasRef.current,
        sleeveARef.current,
        sleeveBRef.current,
        sleeveCRef.current
      );
      bakedRef.current = true;
    }

    if (!fgCanvas || !overlayEl) return;
    const fgCtx = fgCanvas.getContext('2d');
    if (!fgCtx) return;

    if (!birdBufferRef.current) {
      const buf = document.createElement('canvas');
      buf.width = 512;
      buf.height = 512;
      birdBufferRef.current = buf;
    }
    const birdBuffer = birdBufferRef.current;
    const birdBufferCtx = birdBuffer.getContext('2d');

    const wallEl = wallCanvasRef.current;
    const sleeveEls = [
      sleeveARef.current,
      sleeveBRef.current,
      sleeveCRef.current,
    ];

    const flightId = flight.id;
    let cancelled = false;
    let rafId = 0;
    let routeCommitted = false;
    let framesSinceCommit = 0;
    let handoverTriggered = false;
    let cachedDestPerch: RectBox | null = null;
    let lastReportedPhase: FlightPhase = 'departing';
    let lastRafTimestamp: number | null = null;
    let elapsedMs = 0;

    // One-way vortex shutdown latch: once GPU warp layers clear at t=0.77,
    // they can NEVER re-appear or flash on the newly arrived screen!
    let hasEnteredVortex = false;
    let vortexExited = false;
    let fgDirty = true;
    const lastStageModeRef: { current: StageCameraState['mode'] | null } = {
      current: null,
    };

    const leftTrail: Point2D[] = [];
    const rightTrail: Point2D[] = [];
    let lastTrailSource: 'bird' | 'fp' | null = null;
    const MAX_TRAIL_POINTS = 12;

    overlayEl.style.visibility = 'visible';
    overlayEl.style.opacity = '1';
    overlayEl.dataset.flightPhase = 'departing';

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let lastVw = 0;
    let lastVh = 0;
    let displayDiameter = 1200;
    let haloDiameter = 520;

    const syncViewportGeometry = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (vw !== lastVw || vh !== lastVh) {
        lastVw = vw;
        lastVh = vh;

        const targetW = Math.max(1, Math.round(vw * dpr));
        const targetH = Math.max(1, Math.round(vh * dpr));
        if (fgCanvas.width !== targetW || fgCanvas.height !== targetH) {
          fgCanvas.width = targetW;
          fgCanvas.height = targetH;
        }

        // Size circular GPU textures so the hollow inner mouth frames the 0.14x destination cards
        // cleanly while the outer opaque wall covers all 4 corners even during ±22° S-curve banking!
        const diag = Math.hypot(vw, vh);
        displayDiameter = Math.ceil(diag * 1.72);
        haloDiameter = Math.ceil(diag * 0.62);
        const pxSize = `${displayDiameter}px`;
        for (const el of [wallEl, ...sleeveEls]) {
          if (el) {
            el.style.width = pxSize;
            el.style.height = pxSize;
          }
        }
        if (bloomHaloEl) {
          bloomHaloEl.style.width = `${haloDiameter}px`;
          bloomHaloEl.style.height = `${haloDiameter}px`;
        }
      }
      fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { width: vw, height: vh };
    };

    const drawAtProgress = (rawT: number) => {
      const viewport = syncViewportGeometry();

      if (routeCommitted && !cachedDestPerch) {
        framesSinceCommit += 1;
        if (framesSinceCommit >= 2 && rawT >= 0.85) {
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

      // One-way warp tunnel shutdown latch
      if (frame.vortexAlpha > 0.5) {
        hasEnteredVortex = true;
      } else if (hasEnteredVortex && frame.vortexAlpha <= 0.002) {
        vortexExited = true;
      }

      // Synchronize underlying DOM stage (gentle <=1.24x departure -> hidden -> 0.14x..1.0x warp!)
      applyStageCamera(stageRef.current, frame.stage, lastStageModeRef);

      // Update phase attribute directly on DOM (zero mid-flight React re-renders)
      if (frame.phase !== lastReportedPhase) {
        lastReportedPhase = frame.phase;
        overlayEl.dataset.flightPhase = frame.phase;
      }

      if (frame.shouldCommitRoute && !routeCommitted) {
        routeCommitted = true;
        callbacksRef.current.onCommitRoute(flightId);
      }

      if (!frame.destPerchEmpty && !handoverTriggered) {
        handoverTriggered = true;
        callbacksRef.current.onPerchHandover(flightId);
      }

      // 1. Pre-rendered hollow GPU warp tunnel wall & 3 exponential warp sleeves
      if (vortexGroupEl) {
        if (vortexExited) {
          if (vortexGroupEl.style.visibility !== 'hidden') {
            vortexGroupEl.style.visibility = 'hidden';
            vortexGroupEl.style.opacity = '0';
          }
        } else if (frame.vortexAlpha <= 0.002) {
          // Keep GPU textures warm at opacity 0 during t=0..0.14 so bloom opens with ZERO upload hitch
          if (vortexGroupEl.style.visibility !== 'visible') {
            vortexGroupEl.style.visibility = 'visible';
          }
          if (vortexGroupEl.style.opacity !== '0') {
            vortexGroupEl.style.opacity = '0';
          }
        } else {
          if (vortexGroupEl.style.visibility !== 'visible') {
            vortexGroupEl.style.visibility = 'visible';
          }
          vortexGroupEl.style.opacity = frame.vortexAlpha.toFixed(3);

          const vl = frame.vortexLayers;
          const halfD = displayDiameter * 0.5;
          const tx = (frame.vanishingPoint.x - halfD).toFixed(2);
          const ty = (frame.vanishingPoint.y - halfD).toFixed(2);

          if (wallEl) {
            wallEl.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${vl.wallRotateRad.toFixed(4)}rad) scale(${vl.wallScale.toFixed(4)})`;
          }
          for (let i = 0; i < 3; i++) {
            const sEl = sleeveEls[i];
            const sleeve = vl.sleeves[i];
            if (sEl && sleeve) {
              sEl.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${sleeve.rotateRad.toFixed(4)}rad) scale(${sleeve.scale.toFixed(4)})`;
              sEl.style.opacity = sleeve.alpha.toFixed(3);
            }
          }
        }
      }

      // 2. Warm luminous portal core sealing the pinhole during t=0.31 swap, then parting
      //    at t=0.33..0.43 to reveal the glowing destination cards waiting at the end of the tunnel!
      if (bloomHaloEl) {
        const haloAlpha = frame.vortexLayers.bloomHaloAlpha;
        if (vortexExited || haloAlpha <= 0.004) {
          if (bloomHaloEl.style.visibility !== 'hidden') {
            bloomHaloEl.style.visibility = 'hidden';
            bloomHaloEl.style.opacity = '0';
          }
        } else {
          if (bloomHaloEl.style.visibility !== 'visible') {
            bloomHaloEl.style.visibility = 'visible';
          }
          const halfH = haloDiameter * 0.5;
          const hx = (frame.vanishingPoint.x - halfH).toFixed(2);
          const hy = (frame.vanishingPoint.y - halfH).toFixed(2);
          const haloScale = (0.42 + frame.vortexLayers.bloomScale * 0.62).toFixed(4);
          bloomHaloEl.style.transform = `translate3d(${hx}px, ${hy}px, 0) scale(${haloScale})`;
          bloomHaloEl.style.opacity = haloAlpha.toFixed(3);
        }
      }

      // 3. Delicate hollow-center sunlit rim atmosphere softening the final tunnel exit
      //    (never obscures the approaching destination cards; clears strictly before settle!)
      if (sunlitMistEl) {
        if (frame.sunlitMistAlpha <= 0.002) {
          if (sunlitMistEl.style.visibility !== 'hidden') {
            sunlitMistEl.style.visibility = 'hidden';
            sunlitMistEl.style.opacity = '0';
          }
        } else {
          if (sunlitMistEl.style.visibility !== 'visible') {
            sunlitMistEl.style.visibility = 'visible';
          }
          sunlitMistEl.style.opacity = frame.sunlitMistAlpha.toFixed(3);
        }
      }

      // 4. Ultra-light foreground canvas (ONLY shoulder wings, edge slipstreams & 3D tern!)
      const hasFgWork =
        frame.fpWings.alpha > 0.005 ||
        frame.birdOpacity > 0.005 ||
        (frame.slipstreamAlpha > 0.01 && leftTrail.length > 0);

      if (hasFgWork) {
        fgCtx.globalCompositeOperation = 'source-over';
        fgCtx.clearRect(0, 0, viewport.width, viewport.height);
        fgDirty = true;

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
          drawWingtipSlipstreams(fgCtx, leftTrail, rightTrail, frame.slipstreamAlpha);
        }

        const fpTips = drawPeripheralShoulderWings(
          fgCtx,
          viewport.width,
          viewport.height,
          frame
        );
        const birdTips = drawMascotTern(fgCtx, frame, birdBuffer, birdBufferCtx, dpr);

        const trailSource: 'bird' | 'fp' | null = fpTips
          ? 'fp'
          : birdTips
            ? 'bird'
            : null;
        if (trailSource !== lastTrailSource) {
          leftTrail.length = 0;
          rightTrail.length = 0;
          lastTrailSource = trailSource;
        }

        const activeLeft = fpTips?.leftTip ?? birdTips?.leftWingTip ?? null;
        const activeRight = fpTips?.rightTip ?? birdTips?.rightWingTip ?? null;
        if (activeLeft && activeRight && frame.slipstreamAlpha > 0.01) {
          leftTrail.push({ x: activeLeft.x, y: activeLeft.y });
          rightTrail.push({ x: activeRight.x, y: activeRight.y });
          if (leftTrail.length > MAX_TRAIL_POINTS) leftTrail.shift();
          if (rightTrail.length > MAX_TRAIL_POINTS) rightTrail.shift();
        } else if (leftTrail.length > 0) {
          leftTrail.length = 0;
          rightTrail.length = 0;
        }
      } else if (fgDirty) {
        fgCtx.clearRect(0, 0, viewport.width, viewport.height);
        fgDirty = false;
      }
    };

    const cancelAudio = playFlightAudioSequence(
      FLIGHT_DURATION_MS,
      flight.soundMuted
    );

    drawAtProgress(0);

    const renderTick = (now: number) => {
      if (cancelled) return;
      if (lastRafTimestamp === null) {
        lastRafTimestamp = now;
      } else {
        const dt = Math.min(40, Math.max(0, now - lastRafTimestamp));
        lastRafTimestamp = now;
        elapsedMs += dt;
      }
      const rawT = Math.min(1, elapsedMs / FLIGHT_DURATION_MS);

      drawAtProgress(rawT);

      if (rawT >= 1) {
        applyStageCamera(stageRef.current, null);
        resetOverlayHidden();
        callbacksRef.current.onComplete(flightId);
        return;
      }

      rafId = window.requestAnimationFrame(renderTick);
    };

    rafId = window.requestAnimationFrame(renderTick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      cancelAudio();
      applyStageCamera(stageRef.current, null);
      resetOverlayHidden();
    };
  }, [flight, stageRef]);

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      style={{ visibility: 'hidden', opacity: 0 }}
    >
      {/* Pre-rendered hollow GPU warp tunnel wall + 3 staggered exponential warp sleeves */}
      <div
        ref={vortexGroupRef}
        className="pointer-events-none absolute inset-0"
        style={{ visibility: 'hidden', opacity: 0, willChange: 'opacity' }}
      >
        <canvas
          ref={wallCanvasRef}
          className="pointer-events-none absolute left-0 top-0"
          style={{ transformOrigin: '50% 50%', willChange: 'transform' }}
        />
        <canvas
          ref={sleeveARef}
          className="pointer-events-none absolute left-0 top-0"
          style={{ transformOrigin: '50% 50%', willChange: 'transform, opacity' }}
        />
        <canvas
          ref={sleeveBRef}
          className="pointer-events-none absolute left-0 top-0"
          style={{ transformOrigin: '50% 50%', willChange: 'transform, opacity' }}
        />
        <canvas
          ref={sleeveCRef}
          className="pointer-events-none absolute left-0 top-0"
          style={{ transformOrigin: '50% 50%', willChange: 'transform, opacity' }}
        />
      </div>

      {/* Luminous warm portal core sealing the pinhole during route swap, then parting to unveil cards */}
      <div
        ref={bloomHaloRef}
        className="pointer-events-none absolute left-0 top-0 rounded-full"
        style={{
          visibility: 'hidden',
          opacity: 0,
          transformOrigin: '50% 50%',
          willChange: 'transform, opacity',
          background:
            'radial-gradient(circle, rgba(255,253,248,1) 0%, rgba(252,246,235,0.96) 44%, rgba(217,88,38,0.34) 72%, rgba(217,88,38,0) 100%)',
        }}
      />

      {/* Hollow-center sunlit rim atmosphere softening the tunnel exit without hiding cards */}
      <div
        ref={sunlitMistRef}
        className="pointer-events-none absolute inset-0"
        style={{
          visibility: 'hidden',
          opacity: 0,
          willChange: 'opacity',
          background:
            'radial-gradient(circle at 50% 48%, rgba(255,253,248,0) 0%, rgba(255,253,248,0) 34%, rgba(250,244,232,0.56) 68%, rgba(244,236,224,0.88) 100%)',
        }}
      />

      {/* Ultra-light foreground canvas exclusively for outward shoulder wings & sculpted 3D tern */}
      <canvas
        ref={fgCanvasRef}
        className="pointer-events-none absolute inset-0 block h-full w-full"
      />
    </div>
  );
};
