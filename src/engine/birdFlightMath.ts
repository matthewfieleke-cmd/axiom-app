/**
 * Pure 3D geometry, soft studio gradient shading, and C2-continuous 5-phase
 * first-person POV portal morph math for Odyssey's app-icon Arctic tern flight.
 *
 * Timeline (4.5s deeply immersive):
 *   Phase 1 (0.00 - 0.22): Lift-off & dive toward tapped card
 *   Phase 2 (0.22 - 0.40): Tapped card zooms open into portal as camera merges into bird's eyes
 *   Phase 3 (0.40 - 0.68): Thrilling first-person banking dive with peripheral teal/navy wingtips
 *                          (destination route silently swaps at t = 0.54 behind 100% opaque vortex)
 *   Phase 4 (0.68 - 0.84): Destination screen emerges and grows out of the glowing tunnel light
 *   Phase 5 (0.78 - 1.00): Peripheral wingtips release forward into full bird sweeping onto badge
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Point2D {
  x: number;
  y: number;
}

export interface RectBox {
  left: number;
  top: number;
  width: number;
  height: number;
}

export type FlightPhase =
  | 'departing'
  | 'portal'
  | 'tunnel'
  | 'emerging'
  | 'arriving';

export interface TernPose {
  /** Rotation around vertical Y axis (radians). 0 = flying into screen (+Z). */
  yaw: number;
  /** Nose pitch around X axis (radians). Negative = dorsal view / diving forward. */
  pitch: number;
  /** Banking roll around forward Z axis (radians). */
  roll: number;
  /** Inner shoulder wing flap angle (radians). */
  flapAngle: number;
  /** Mid-wing covert bend relative to inner wing (radians). */
  midAngle: number;
  /** Swept primary wingtip whip angle relative to mid wing (radians). */
  tipAngle: number;
  /** Tail fan spread factor [0..1] (widens gently during braking flare). */
  tailSpread: number;
}

/** GPU-composited 3D camera transform applied directly to the live DOM viewport stage. */
export interface StageCameraState {
  mode: 'depart' | 'hidden' | 'emerge' | 'settled';
  /** Transform origin in CSS px (tapped card center on departure, viewport center on emergence). */
  originX: number;
  originY: number;
  /** Optical zoom scale (1.0 -> 4.65 on card portal dive; 0.22 -> 1.0 on tunnel emergence). */
  scale: number;
  /** Horizon bank roll in degrees. */
  rotateDeg: number;
  /** Translation offset in CSS px so emerging view stays anchored to the tunnel eye. */
  translateX: number;
  translateY: number;
  /** Stage opacity [0..1]. */
  opacity: number;
}

/** Foreground first-person peripheral wingtips framing the viewport edges during tunnel flight. */
export interface PeripheralWingsState {
  /** Visibility [0..1] of the first-person peripheral Spruce Teal (L) & Midnight Navy (R) wingtips. */
  alpha: number;
  /** Continuous wingbeat lift offset [-1..1]. */
  flap: number;
  /** First-person banking roll (radians) tilting left vs right wingtip naturally. */
  bankRad: number;
  /** Horizontal inward pull [0..1]: 0 = resting wide at edges, 1 = sweeping forward into 3D bird. */
  pullForward: number;
}

/** One staggered hollow circular tunnel sleeve rushing exponentially toward and past the viewer. */
export interface GpuWarpSleeveState {
  rotateRad: number;
  scale: number;
  alpha: number;
}

/** Pure-math GPU transform parameters for the pre-rendered hollow warp tunnel layers. */
export interface GpuVortexLayerState {
  /** Soft circular portal bloom scale expanding from tapped card center (0.18 -> 1.05). */
  bloomScale: number;
  /** Warm terracotta-parchment glowing central core covering the pinhole during swap (0.13..0.43). */
  bloomHaloAlpha: number;
  /** Hollow outer tunnel wall rotation (radians, includes ±22° banking roll). */
  wallRotateRad: number;
  /** Hollow outer tunnel wall scale (tracks destination aperture from 0.18x -> 1.05x -> >6x past corners). */
  wallScale: number;
  /** Three staggered hollow warp sleeves continuously rocketing exponentially past the viewer. */
  sleeves: [GpuWarpSleeveState, GpuWarpSleeveState, GpuWarpSleeveState];
}

export interface FlightFrameState {
  t: number;
  phase: FlightPhase;
  /** Synchronized live DOM stage camera transform. */
  stage: StageCameraState;
  /** Screen-space center of the third-person flying Arctic tern (CSS pixels). */
  birdPos: Point2D;
  /** Pixel scale of the projected third-person tern. */
  birdScale: number;
  /** Opacity of the third-person tern [0..1] (0 during pure first-person tunnel flight). */
  birdOpacity: number;
  /** Articulated 3D pose & continuous wing kinematics. */
  pose: TernPose;
  /** First-person swept-back lower shoulder wings framing our peripheral vision. */
  fpWings: PeripheralWingsState;
  /** Soft ground shadow cast over UI during lift-off and landing [0..0.22]. */
  shadowAlpha: number;
  /** Vertical offset in px of the cast shadow below the bird. */
  shadowOffsetY: number;
  /** Shadow blur spread multiplier based on altitude above UI cards. */
  shadowSpread: number;
  /** Opacity of the pre-rendered GPU vortex layers [0..1] (strictly 0 by t=0.74). */
  vortexAlpha: number;
  /** Pure warm sunlit parchment mist bridging ribbon fade-out and destination card emergence [0..1]. */
  sunlitMistAlpha: number;
  /** Pre-rendered multi-layer GPU vortex transforms (zero per-frame ribbon rasterization). */
  vortexLayers: GpuVortexLayerState;
  /** Screen-space card portal bloom reference rect. */
  portalRect: RectBox;
  /** Corner radius (px) of the card portal reference rect. */
  portalCornerRadius: number;
  /** Always false: clip-free soft radial portal bloom replaces heavy rounded-rect stencil clips. */
  portalClipActive: boolean;
  /** Luminous soft portal bloom halo intensity [0..1] during Phase 2 entry. */
  portalRimAlpha: number;
  /** Normalized radial opening [0..1] of the sunlit tunnel eye during prolonged emergence. */
  exitHoleProgress: number;
  /** Fluid first-person banking horizon roll of the vortex (radians, ~±22 deg). */
  vortexBankRad: number;
  /** Intensity of radial speed-streak needles [0..1] during tunnel glide. */
  speedStreakAlpha: number;
  /** Opacity of delicate edge slipstream ribbons [0..1]. */
  slipstreamAlpha: number;
  /** Screen-space center of the tapped card portal origin. */
  portalOrigin: Point2D;
  /** Screen-space curving vanishing point of the volumetric vortex. */
  vanishingPoint: Point2D;
  /** Accumulated spiral swirl rotation angle (radians). */
  vortexSpin: number;
  /** Accumulated forward travel phase for rings, streaks, and motes. */
  vortexTravel: number;
  /** True once the vortex is 100% opaque and safe to swap the underlying React route. */
  shouldCommitRoute: boolean;
  /** True while the source mascot perch should render as an empty recessed frame. */
  sourcePerchEmpty: boolean;
  /** True while the destination mascot perch should render as an empty recessed frame. */
  destPerchEmpty: boolean;
  /** Progress [0..1] for destination screen arrival settle. */
  destRevealProgress: number;
}

export type MascotPartId =
  | 'tailNavy'
  | 'bodyCream'
  | 'bellyRim'
  | 'leftWingTeal'
  | 'rightWingNavy'
  | 'dorsalNavy'
  | 'beakTerracotta';

export interface ProjectedMascotPart {
  id: MascotPartId;
  /** Closed contour vertices in screen space (rendered via smooth Bezier spline). */
  points: Point2D[];
  /** Vertex indices that should remain crisp pointed cusps (wingtips, beak tip, tail prongs). */
  sharpIndices: number[];
  /** Painter depth sort key (larger = farther into screen, drawn earlier). */
  depth: number;
  /** Smooth directional gradient start point in screen space. */
  gradStart: Point2D;
  /** Smooth directional gradient end point in screen space. */
  gradEnd: Point2D;
  /** Sunlit highlight stop color. */
  colorStart: string;
  /** Core midtone stop color. */
  colorMid: string;
  /** Shaded edge stop color. */
  colorEnd: string;
  /** Optional subtle edge stroke for warm parchment separation or contour definition. */
  strokeStyle: string | null;
  strokeWidth: number;
  /** Whether this part casts into the silhouette drop shadow. */
  castsShadow: boolean;
}

export interface ProjectedMascotTern {
  parts: ProjectedMascotPart[];
  leftWingTip: Point2D;
  rightWingTip: Point2D;
  /** Subtle warm-cream eye accent on the dark navy crown (when visible). */
  eyeAccent: { x: number; y: number; r: number; alpha: number } | null;
}

export interface VortexRibbonSpec {
  id: number;
  baseAngle: number;
  angularWidth: number;
  twist: number;
  color: string;
  innerColor: string;
  layer: 'back' | 'front';
  highlight: boolean;
}

export interface VortexMoteSpec {
  id: number;
  angle: number;
  phaseOffset: number;
  speed: number;
  radius: number;
  color: string;
  orbitTwist: number;
}

export interface SpeedStreakSpec {
  id: number;
  angle: number;
  phaseOffset: number;
  speed: number;
  lengthFactor: number;
  width: number;
  color: string;
}

/** Prolonged, deeply immersive cinematic flight duration (5.4 seconds). */
export const FLIGHT_DURATION_MS = 5400;

/** Normalized 5-phase timeline boundaries across the 5.4-second warp journey. */
export const ACT1_END = 0.20; // 0.00s - 1.08s: Unhurried lift-off & banked dive toward tapped card
export const ACT2_END = 0.30; // 1.08s - 1.62s: Gentle card zoom + soft glowing portal bloom & eye merge
export const ROUTE_SWAP_T = 0.31; // 1.67s: Silent route swap behind 100% opaque glowing portal core
export const ACT3_END = 0.64; // 1.62s - 3.46s: Warp tunnel flight toward glowing miniature destination cards
export const ACT4_END = 0.84; // 3.46s - 4.54s: Tunnel mouth sweeps past edges as 3D VR cards rush to 1.0x
export const LAND_HANDOFF_T = 0.95; // 5.13s: Whisper-soft crossfade into perched top-right mascot badge

export function clamp01(v: number): number {
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  return v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Quintic C2-continuous easing (zero velocity AND zero acceleration at both ends). */
export function smootherstep(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function easeInOutSine(t: number): number {
  const x = clamp01(t);
  return -(Math.cos(Math.PI * x) - 1) * 0.5;
}

export function easeOutQuart(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u * u;
}

export function easeInCubic(t: number): number {
  const x = clamp01(t);
  return x * x * x;
}

export function cubicBezier2D(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  t: number
): Point2D {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

export function rectCenter(r: RectBox): Point2D {
  return {
    x: r.left + r.width * 0.5,
    y: r.top + r.height * 0.5,
  };
}

/**
 * Computes the complete C2-continuous visual, GPU-light DOM-camera, portal, sunlit mist,
 * and anatomy-true swept-back shoulder wing state for any normalized time t in [0..1].
 */
export function sampleFlightFrame(
  rawT: number,
  viewport: { width: number; height: number },
  fromPerch: RectBox,
  targetCard: RectBox,
  toPerch: RectBox | null
): FlightFrameState {
  const t = clamp01(rawT);
  const vw = Math.max(320, viewport.width);
  const vh = Math.max(480, viewport.height);
  const minDim = Math.min(vw, vh);

  const fromCenter = rectCenter(fromPerch);
  const cardCenter = rectCenter(targetCard);
  const fallbackToPerch: RectBox = {
    left: vw - 56,
    top: 12,
    width: 40,
    height: 40,
  };
  const destCenter = rectCenter(toPerch ?? fallbackToPerch);
  const destSize = Math.max(28, (toPerch ?? fallbackToPerch).width);
  const fromSize = Math.max(28, fromPerch.width);

  const dxCard = cardCenter.x - fromCenter.x;
  const bankSign = dxCard >= 0 ? 1 : -1;
  const headingYaw =
    Math.atan2(dxCard, Math.max(90, cardCenter.y - fromCenter.y)) * 0.36;

  // Determine active narrative phase
  let phase: FlightPhase = 'departing';
  if (t >= ACT4_END) {
    phase = 'arriving';
  } else if (t >= ACT3_END) {
    phase = 'emerging';
  } else if (t >= ACT2_END) {
    phase = 'tunnel';
  } else if (t >= ACT1_END) {
    phase = 'portal';
  }

  // ── 1. Unified continuous wingbeat oscillator across all 5.4 seconds ──
  // (~8.6 serene, deliberate wingbeats across takeoff, fluid tunnel glide, and landing flare)
  const wingPhase = t * Math.PI * 17.2;
  const takeoffAmp = 0.58 * (1 - smoothstep(0.16, 0.36, t));
  const glideAmp =
    0.25 * smoothstep(0.24, 0.42, t) * (1 - smoothstep(0.72, 0.94, t));
  const flareAmp =
    0.36 * smoothstep(0.79, 0.87, t) * (1 - smoothstep(0.91, 0.985, t));
  const totalFlapAmp = takeoffAmp + glideAmp + flareAmp;
  const wingDihedral = 0.08 * (1 - smoothstep(0.89, 0.985, t));

  const flapAngle = Math.sin(wingPhase) * totalFlapAmp + wingDihedral;
  const midAngle = Math.sin(wingPhase - 0.48) * totalFlapAmp * 0.46;
  const tipAngle = Math.sin(wingPhase - 0.96) * totalFlapAmp * 0.38;

  // ── 2. Fluid wide banking S-curve (~±22 deg = ±0.385 rad) & curving vanishing point ──
  const tunnelBankEnv =
    smoothstep(0.24, 0.40, t) * (1 - smoothstep(0.62, 0.78, t));
  const bankS = Math.sin(((t - 0.28) / 0.44) * Math.PI * 1.75);
  const vortexBankRad = bankS * 0.385 * tunnelBankEnv * bankSign;

  const vpSteerEnv = smoothstep(0.22, 0.38, t) * (1 - smoothstep(0.60, 0.76, t));
  const vpX =
    lerp(cardCenter.x, vw * 0.5, smoothstep(0.2, 0.36, t)) +
    Math.sin(((t - 0.30) / 0.42) * Math.PI * 1.75) *
      Math.min(vw * 0.14, 58) *
      vpSteerEnv *
      bankSign;
  const vpY =
    lerp(cardCenter.y, vh * 0.47, smoothstep(0.2, 0.36, t)) +
    Math.cos(((t - 0.32) / 0.40) * Math.PI * 1.6) *
      Math.min(vh * 0.05, 38) *
      vpSteerEnv;
  const vanishingPoint: Point2D = { x: vpX, y: vpY };

  // ── 3. Subtle Short Card Departure -> Continuous Warp Approach Toward New Cards! ──
  // Departing screen gently leans in (<=1.24x) and fades by t=0.27; destination screen mounts
  // behind the opaque central glow at t=0.31 and warps continuously from 0.14x -> 1.0x right
  // at the end of the hollow tunnel so the new cards ARE the light at the end of the tunnel!
  let stage: StageCameraState;
  let destApproachScale = 0.14;
  if (t < 0.27) {
    const leanIn = smootherstep(clamp01(t / 0.14));
    const zoomP = smootherstep(clamp01((t - 0.10) / 0.16));
    const departScale = (1 + leanIn * 0.04) * (1 + 0.192 * zoomP); // Subtle peak ~1.24x
    const departRotate = -bankSign * 3.2 * zoomP;
    const departOpacity = 1 - smootherstep(clamp01((t - 0.16) / 0.105));
    stage = {
      mode: 'depart',
      originX: cardCenter.x,
      originY: cardCenter.y,
      scale: departScale,
      rotateDeg: departRotate,
      translateX: 0,
      translateY: 0,
      opacity: departOpacity,
    };
  } else if (t < 0.325) {
    stage = {
      mode: 'hidden',
      originX: vw * 0.5,
      originY: vh * 0.5,
      scale: 0.14,
      rotateDeg: 0,
      translateX: 0,
      translateY: 0,
      opacity: 0,
    };
  } else if (t < 0.845) {
    // True perspective warp approach (t=0.325..0.845): miniature destination cards glow deep
    // inside the hollow tunnel aperture (0.14x) and rush exponentially closer to 1.0x!
    const warpRaw = clamp01((t - 0.325) / 0.52);
    const warpP = smootherstep(Math.pow(warpRaw, 1.38));
    const emergeScale = 0.14 * Math.pow(1 / 0.14, warpP);
    destApproachScale = emergeScale;
    const levelOut = 1 - smootherstep(clamp01((t - 0.66) / 0.185));
    const emergeRotate = ((vortexBankRad * 180) / Math.PI) * 0.58 * levelOut;
    const emergeTx = (vpX - vw * 0.5) * (1 - warpP);
    const emergeTy = (vpY - vh * 0.5) * (1 - warpP);
    const emergeOpacity = smootherstep(clamp01((t - 0.325) / 0.085));
    stage = {
      mode: 'emerge',
      originX: vw * 0.5,
      originY: vh * 0.5,
      scale: emergeScale,
      rotateDeg: emergeRotate,
      translateX: emergeTx,
      translateY: emergeTy,
      opacity: emergeOpacity,
    };
  } else {
    destApproachScale = 1;
    stage = {
      mode: 'settled',
      originX: vw * 0.5,
      originY: vh * 0.5,
      scale: 1,
      rotateDeg: 0,
      translateX: 0,
      translateY: 0,
      opacity: 1,
    };
  }

  // ── 4. Clip-Free Soft Glowing Portal Bloom & Hollow Warp Aperture ──
  // Zero Canvas2D ctx.clip()! Central warm portal core blooms from the card center (0.13..0.29),
  // shields the silent t=0.31 route swap, then parts gently (0.33..0.43) to reveal the glowing
  // miniature destination cards waiting at the end of the hollow tunnel!
  const portalBloomP = smootherstep(clamp01((t - 0.14) / 0.145));
  const bloomScale = lerp(0.18, 1.05, portalBloomP);
  const portalRect: RectBox = {
    left: cardCenter.x - targetCard.width * 0.5 * (1 + portalBloomP * 4.5),
    top: cardCenter.y - targetCard.height * 0.5 * (1 + portalBloomP * 4.5),
    width: targetCard.width * (1 + portalBloomP * 4.5),
    height: targetCard.height * (1 + portalBloomP * 4.5),
  };
  const portalCornerRadius = 16 + portalBloomP * 60;
  const portalClipActive = false;
  const portalRimAlpha =
    smootherstep(clamp01((t - 0.125) / 0.09)) *
    (1 - smootherstep(clamp01((t - 0.33) / 0.105)));

  // ── 5. Hollow Pre-Baked GPU Warp Tunnel vs Soft Rim Atmosphere (Zero-Flash Guarantee!) ──
  // Tunnel walls stay 100% crisp through the warp approach, sweep wide past all 4 corners
  // around the growing cards, and fade cleanly to 0 by t=0.77 (strictly BEFORE settle at 0.845!).
  const vortexAlpha =
    t < 0.14
      ? 0
      : t < 0.24
        ? smootherstep((t - 0.14) / 0.10)
        : t < 0.68
          ? 1
          : t < 0.77
            ? 1 - smootherstep((t - 0.68) / 0.09)
            : 0;

  // Delicate hollow-center sunlit rim atmosphere softens the final tunnel exit (0.62 -> 0.81)
  // without ever blocking the approaching destination cards, clearing strictly before t=0.845!
  const mistRise = smoothstep(0.61, 0.70, t);
  const mistFade = 1 - smoothstep(0.72, 0.81, t);
  const sunlitMistAlpha = mistRise * mistFade;

  const exitHoleProgress =
    t < 0.325 ? 0 : smootherstep(clamp01((t - 0.325) / 0.45));

  const speedStreakAlpha =
    smoothstep(0.28, 0.39, t) * (1 - smoothstep(0.66, 0.76, t));

  const slipstreamAlpha =
    smoothstep(0.36, 0.45, t) * (1 - smoothstep(0.65, 0.74, t));

  // Forward warp velocity & continuous multi-sleeve exponential tunnel rush!
  const speedBoost =
    smoothstep(0.24, 0.44, t) * (1 - smoothstep(0.64, 0.78, t));
  const vortexSpin = t * 3.8 + Math.sin(t * Math.PI * 1.4) * 0.26;
  const vortexTravel = t * 6.4 + speedBoost * 2.6;

  // Hollow tunnel wall expands in exact lockstep with the approaching destination screen so the
  // central transparent mouth hugs the glowing distant cards (0.14x) and then sweeps wide past
  // all 4 viewport corners (>5.8x) as you arrive!
  const apertureMultiplier =
    t < 0.325 ? 1.0 : Math.max(1.0, (destApproachScale / 0.14) * 0.98);
  const wallScale = bloomScale * apertureMultiplier;

  // Three staggered hollow circular tunnel sleeves continuously rocketing exponentially past us!
  const sleeveFadeOut = 1 - smootherstep(clamp01((t - 0.67) / 0.095));
  const makeSleeve = (idx: number): GpuWarpSleeveState => {
    const u = (vortexTravel * 0.36 + idx / 3) % 1;
    // Exponential perspective scale: spawns tightly around the distant destination cards (u=0)
    // and accelerates dramatically past the outer viewport edges (u=1) like true 3D warp flight!
    const baseSpawn = Math.max(0.26, Math.min(1.6, apertureMultiplier * 0.26));
    const scale = bloomScale * baseSpawn * Math.pow(9.6, Math.pow(u, 1.15));
    const envIn = smootherstep(clamp01(u / 0.22));
    const envOut = 1 - smootherstep(clamp01((u - 0.74) / 0.26));
    return {
      rotateRad:
        vortexSpin * (0.44 + idx * 0.13) +
        vortexBankRad * (1.02 + idx * 0.05) +
        idx * 2.0944,
      scale,
      alpha: envIn * envOut * (0.42 + speedStreakAlpha * 0.56) * sleeveFadeOut,
    };
  };

  const vortexLayers: GpuVortexLayerState = {
    bloomScale,
    bloomHaloAlpha: portalRimAlpha,
    wallRotateRad: vortexSpin * 0.52 + vortexBankRad,
    wallScale,
    sleeves: [makeSleeve(0), makeSleeve(1), makeSleeve(2)],
  };

  // ── 6. Third-Person App-Icon Bird & Anatomy-True Outward Shoulder Wings ──
  const act1EndPos: Point2D = {
    x: lerp(cardCenter.x, vw * 0.5, 0.14),
    y: cardCenter.y - 10,
  };
  const act1EndScale = Math.min(minDim * 0.26, 122);
  const act1EndYaw = headingYaw * 0.32;
  const act1EndPitch = -0.76;
  const act1EndRoll = 0.16 * bankSign;

  // POV-release launch point ahead of our eyes at t=0.80 (well after shoulder wings clear!)
  const releaseStartPos: Point2D = {
    x: vw * 0.44,
    y: vh * 0.63,
  };
  const releaseStartScale = Math.min(minDim * 0.33, 148);

  let birdPos: Point2D;
  let birdScale: number;
  let birdOpacity = 1;
  let yaw = 0;
  let pitch = -0.55;
  let roll = 0;
  let shadowAlpha = 0;
  let shadowOffsetY = 14;
  let shadowSpread = 1;
  let tailSpread = 0;

  if (t < ACT1_END) {
    // PHASE 1: Unhurried lift-off & swooping banked dive toward the tapped card
    const p = t / ACT1_END;
    const pathT = smootherstep(p);

    const c1: Point2D = {
      x: fromCenter.x - bankSign * Math.min(vw * 0.15, 68),
      y: fromCenter.y + Math.min(vh * 0.08, 56),
    };
    const c2: Point2D = {
      x: act1EndPos.x + bankSign * Math.min(vw * 0.08, 40),
      y: lerp(fromCenter.y, act1EndPos.y, 0.7) - 24,
    };
    birdPos = cubicBezier2D(fromCenter, c1, c2, act1EndPos, pathT);

    const popArc = Math.sin(p * Math.PI);
    const startScale = fromSize * 0.44;
    const peakBoost = Math.min(minDim * 0.16, 72) * 0.24;
    birdScale = lerp(startScale, act1EndScale, easeInOutSine(p)) + popArc * peakBoost;
    birdOpacity = smoothstep(0.0, 0.08, p);

    yaw = lerp(-0.46 * bankSign, act1EndYaw, smootherstep(p));
    pitch = lerp(-0.46, act1EndPitch, smootherstep(p));
    roll =
      lerp(0, act1EndRoll, smootherstep(p)) +
      Math.sin(p * Math.PI) * 0.38 * bankSign;

    const altitude = Math.sin(Math.min(1, p * 1.04) * Math.PI * 0.92);
    shadowAlpha = 0.21 * altitude;
    shadowOffsetY = lerp(6, 28, popArc);
    shadowSpread = lerp(1.0, 1.18, popArc);
  } else if (t < ACT2_END) {
    // PHASE 2: Camera surges cleanly INTO the back of the bird, morphing into bird's eyes
    const p = (t - ACT1_END) / (ACT2_END - ACT1_END);
    const e = smootherstep(p);
    const surge = Math.pow(e, 1.3);

    birdPos = {
      x: lerp(act1EndPos.x, vw * 0.5, e),
      y: lerp(act1EndPos.y, vh * 0.56, e),
    };
    birdScale = act1EndScale * Math.pow(2.9, surge);

    yaw = lerp(act1EndYaw, 0, e);
    pitch = lerp(act1EndPitch, -0.44, e);
    roll = lerp(act1EndRoll, vortexBankRad * 0.65, e);

    // Dissolves smoothly as it passes our eyes (t=0.22..0.295) strictly BEFORE route swap & wings!
    birdOpacity = 1 - smoothstep(0.22, 0.92, p);

    shadowAlpha = lerp(0.1, 0, smoothstep(0, 0.28, p));
    shadowOffsetY = lerp(22, 8, e);
    shadowSpread = 1.12;
  } else if (t < 0.80) {
    // PHASE 3 & PHASE 4 emergence: Pure First-Person Bird Eyes (we ARE the bird!)
    birdPos = { x: releaseStartPos.x, y: releaseStartPos.y };
    birdScale = releaseStartScale;
    birdOpacity = 0;
    yaw = -0.18;
    pitch = -0.5;
    roll = vortexBankRad * 0.5;
    shadowAlpha = 0;
    shadowOffsetY = 0;
    shadowSpread = 1;
  } else {
    // PHASE 5 (0.80 - 1.00): Bird sweeps forward OUT of our POV across the arrived screen onto top-right badge
    const p = (t - 0.80) / 0.20;
    const flightP = easeOutQuart(clamp01(p / 0.94));

    const c1: Point2D = {
      x: lerp(releaseStartPos.x, destCenter.x, 0.36) + Math.min(vw * 0.14, 60),
      y: lerp(releaseStartPos.y, destCenter.y, 0.4),
    };
    const c2: Point2D = {
      x: destCenter.x - Math.min(vw * 0.16, 66),
      y: destCenter.y + Math.min(vh * 0.1, 58),
    };
    birdPos = cubicBezier2D(releaseStartPos, c1, c2, destCenter, flightP);

    const endScale = destSize * 0.44;
    birdScale =
      releaseStartScale *
      Math.pow(endScale / releaseStartScale, smootherstep(clamp01(p / 0.94)));

    const poseE = smootherstep(p);
    yaw = lerp(-0.18, -0.44, poseE);
    pitch = lerp(-0.5, -0.66, poseE);
    roll = lerp(0.26, -0.14, poseE) * (1 - smoothstep(0.76, 0.97, p));

    tailSpread = Math.sin(clamp01(p / 0.92) * Math.PI) * 0.44;

    const fadeIn = smoothstep(0.0, 0.18, p);
    const fadeOut = 1 - smoothstep(0.78, 0.985, p);
    birdOpacity = fadeIn * fadeOut;

    const landShadowWindow =
      smoothstep(0.14, 0.36, p) * (1 - smoothstep(0.8, 0.97, p));
    shadowAlpha = 0.2 * landShadowWindow;
    shadowOffsetY = lerp(24, 4, flightP);
    shadowSpread = lerp(1.18, 1.0, flightP);
  }

  // Anatomy-true swept-back lower peripheral shoulder wings (Spruce Teal L / Midnight Navy R):
  // Glide effortlessly UP from below the bottom corners with quintic C2 easing (0.34..0.46)
  // AFTER portal clip, DOM zoom, and 3D bird dissolve have 100% finished — zero hitch or pop!
  const fpFadeIn = smootherstep(clamp01((t - 0.34) / 0.115));
  const fpFadeOut = 1 - smootherstep(clamp01((t - 0.675) / 0.095));
  const fpEntryTuck = 1 - smootherstep(clamp01((t - 0.34) / 0.135));
  const fpExitTuck = smootherstep(clamp01((t - 0.67) / 0.10));
  const fpWings: PeripheralWingsState = {
    alpha: fpFadeIn * fpFadeOut,
    flap: (Math.sin(wingPhase) * 0.52 + Math.sin(wingPhase * 0.5) * 0.14) * fpFadeIn,
    bankRad: vortexBankRad,
    pullForward: clamp01(fpEntryTuck + fpExitTuck),
  };

  const shouldCommitRoute = t >= ROUTE_SWAP_T;
  const sourcePerchEmpty = !shouldCommitRoute;
  const destPerchEmpty = t < LAND_HANDOFF_T;
  const destRevealProgress = smoothstep(0.65, 0.845, t);

  return {
    t,
    phase,
    stage,
    birdPos,
    birdScale,
    birdOpacity,
    pose: {
      yaw,
      pitch,
      roll,
      flapAngle,
      midAngle,
      tipAngle,
      tailSpread,
    },
    fpWings,
    shadowAlpha,
    shadowOffsetY,
    shadowSpread,
    vortexAlpha,
    sunlitMistAlpha,
    vortexLayers,
    portalRect,
    portalCornerRadius,
    portalClipActive,
    portalRimAlpha,
    exitHoleProgress,
    vortexBankRad,
    speedStreakAlpha,
    slipstreamAlpha,
    portalOrigin: cardCenter,
    vanishingPoint,
    vortexSpin,
    vortexTravel,
    shouldCommitRoute,
    sourcePerchEmpty,
    destPerchEmpty,
    destRevealProgress,
  };
}

interface SpineStation {
  z: number;
  y: number;
  rx: number;
  ry: number;
}

/** Rotates a local 3D vector by roll (Z), pitch (X), then yaw (Y). */
export function rotateVec3(v: Vec3, pose: Pick<TernPose, 'yaw' | 'pitch' | 'roll'>): Vec3 {
  const cr = Math.cos(pose.roll);
  const sr = Math.sin(pose.roll);
  const x1 = v.x * cr - v.y * sr;
  const y1 = v.x * sr + v.y * cr;
  const z1 = v.z;

  const cp = Math.cos(pose.pitch);
  const sp = Math.sin(pose.pitch);
  const x2 = x1;
  const y2 = y1 * cp - z1 * sp;
  const z2 = y1 * sp + z1 * cp;

  const cy = Math.cos(pose.yaw);
  const sy = Math.sin(pose.yaw);
  return {
    x: x2 * cy + z2 * sy,
    y: y2,
    z: -x2 * sy + z2 * cy,
  };
}

function rgbLit(base: [number, number, number], factor: number, warmLift = 0): string {
  const r = Math.max(0, Math.min(255, Math.round(base[0] * factor + warmLift * 1.1)));
  const g = Math.max(0, Math.min(255, Math.round(base[1] * factor + warmLift * 0.95)));
  const b = Math.max(0, Math.min(255, Math.round(base[2] * factor + warmLift * 0.7)));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Builds a smooth 3D sickle wing contour matching the Odyssey app icon's sweeping
 * modernist curves, articulated fluidly across inner, mid, and primary tip angles.
 */
function buildSickleWing3D(
  side: -1 | 1,
  flapAngle: number,
  midAngle: number,
  tipAngle: number
): { outline: Vec3[]; tipIndex: number; wingTip: Vec3; rootCenter: Vec3; normal: Vec3 } {
  const samples = 8;
  const spanLen = 1.44;
  const du = 1 / samples;

  // Root hugs close outside the sleek cream shoulder swoosh for the icon's signature curved negative space
  let curX = side * 0.185;
  let curY = 0.06;

  const leadPts: Vec3[] = [];
  const trailPts: Vec3[] = [];

  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    if (i > 0) {
      const uMid = (i - 0.5) / samples;
      const bend =
        flapAngle +
        midAngle * smoothstep(0.16, 0.72, uMid) +
        tipAngle * smoothstep(0.48, 1.0, uMid);
      curX += side * (spanLen * du) * Math.cos(bend);
      curY += spanLen * du * Math.sin(bend);
    }

    // Sweeping scythe leading edge + graceful concave trailing edge meeting at needle-sharp tip
    const zLead = 0.3 + 0.24 * Math.sin(u * Math.PI * 0.72) - 0.84 * Math.pow(u, 1.72);
    const chord =
      0.62 * Math.pow(Math.max(0, 1 - u), 0.88) * (0.85 + 0.28 * Math.sin(u * Math.PI));
    const zTrail = zLead - chord;

    // Gentle aerodynamic dorsal camber across the chord
    const camberLift = 0.04 * (1 - u);
    leadPts.push({ x: curX, y: curY + camberLift, z: zLead });
    if (i < samples) {
      trailPts.push({ x: curX, y: curY - camberLift * 0.35, z: zTrail });
    }
  }

  // Smooth 3-point curved inner crescent hugging the warm parchment swoosh channel
  const crescentUpper: Vec3 = { x: side * 0.205, y: 0.075, z: 0.16 };
  const crescentMid: Vec3 = { x: side * 0.23, y: 0.055, z: 0.01 };
  const crescentLower: Vec3 = { x: side * 0.195, y: 0.035, z: -0.14 };

  const outline: Vec3[] = [
    ...leadPts,
    ...trailPts.reverse(),
    crescentLower,
    crescentMid,
    crescentUpper,
  ];
  const tipIndex = samples; // Razor-sharp outer wingtip
  const wingTip = leadPts[samples];
  const rootCenter = crescentMid;

  // Approximate local wing dorsal normal for soft directional gradient lift
  const midLead = leadPts[4];
  const midTrail = trailPts[Math.max(0, trailPts.length - 4)];
  const e1 = { x: wingTip.x - rootCenter.x, y: wingTip.y - rootCenter.y, z: wingTip.z - rootCenter.z };
  const e2 = { x: midTrail.x - midLead.x, y: midTrail.y - midLead.y, z: midTrail.z - midLead.z };
  let nx = e1.y * e2.z - e1.z * e2.y;
  let ny = e1.z * e2.x - e1.x * e2.z;
  let nz = e1.x * e2.y - e1.y * e2.x;
  const nLen = Math.hypot(nx, ny, nz) || 1;
  nx /= nLen;
  ny /= nLen;
  nz /= nLen;
  if (ny < 0) {
    nx = -nx;
    ny = -ny;
    nz = -nz;
  }

  return { outline, tipIndex, wingTip, rootCenter, normal: { x: nx, y: ny, z: nz } };
}

/**
 * Projects a smooth 3D elliptical-section anatomical tube (fuselage, dorsal mantle,
 * or tapered beak) directly into a plump, seam-free 2D silhouette that never collapses
 * edge-on at any camera angle.
 */
function projectEllipticalTube2D(
  stations: readonly SpineStation[],
  pose: Pick<TernPose, 'yaw' | 'pitch' | 'roll'>,
  projectPoint: (v: Vec3) => Point2D,
  scale: number,
  cameraDist: number,
  sharpTipStart = false,
  sharpTipEnd = false
): {
  points: Point2D[];
  sharpIndices: number[];
  depth: number;
  gradStart: Point2D;
  gradEnd: Point2D;
} {
  const eX = rotateVec3({ x: 1, y: 0, z: 0 }, pose);
  const eY = rotateVec3({ x: 0, y: 1, z: 0 }, pose);

  const rotatedSpine = stations.map((s) => rotateVec3({ x: 0, y: s.y, z: s.z }, pose));
  const projectedSpine = rotatedSpine.map(projectPoint);

  const leftSide: Point2D[] = [];
  const rightSide: Point2D[] = [];
  let depthSum = 0;

  for (let i = 0; i < stations.length; i++) {
    const st = stations[i];
    const rv = rotatedSpine[i];
    const p = projectedSpine[i];
    depthSum += rv.z;

    const prev = projectedSpine[Math.max(0, i - 1)];
    const next = projectedSpine[Math.min(stations.length - 1, i + 1)];
    let tx = next.x - prev.x;
    let ty = next.y - prev.y;
    const tLen = Math.hypot(tx, ty);
    if (tLen > 1e-4) {
      tx /= tLen;
      ty /= tLen;
    } else {
      tx = 0;
      ty = -1;
    }

    // Screen-space perpendicular normal to spine tangent
    const nx = -ty;
    const ny = tx;

    // Exact projected semi-width of the 3D (rx * eX, ry * eY) cross-section ellipse along (nx, ny)
    // Note: screen Y is inverted (-v.y), so eX_screen = (eX.x, -eX.y)
    const projX = st.rx * (eX.x * nx - eX.y * ny);
    const projY = st.ry * (eY.x * nx - eY.y * ny);
    const denom = Math.max(1.2, cameraDist + rv.z);
    const persp = cameraDist / denom;
    const halfW = Math.hypot(projX, projY) * scale * persp;

    leftSide.push({ x: p.x + nx * halfW, y: p.y + ny * halfW });
    rightSide.push({ x: p.x - nx * halfW, y: p.y - ny * halfW });
  }

  const points: Point2D[] = [];
  const sharpIndices: number[] = [];

  if (sharpTipStart) {
    sharpIndices.push(0);
    points.push(projectedSpine[0]);
    for (let i = 1; i < stations.length - (sharpTipEnd ? 1 : 0); i++) {
      points.push(leftSide[i]);
    }
  } else {
    for (let i = 0; i < stations.length - (sharpTipEnd ? 1 : 0); i++) {
      points.push(leftSide[i]);
    }
  }

  if (sharpTipEnd) {
    sharpIndices.push(points.length);
    points.push(projectedSpine[stations.length - 1]);
  }

  const startRev = stations.length - 1 - (sharpTipEnd ? 1 : 0);
  const endRev = sharpTipStart ? 1 : 0;
  for (let i = startRev; i >= endRev; i--) {
    points.push(rightSide[i]);
  }

  return {
    points,
    sharpIndices,
    depth: depthSum / stations.length,
    gradStart: projectedSpine[0],
    gradEnd: projectedSpine[stations.length - 1],
  };
}

/**
 * Projects Odyssey's living app-icon Arctic tern into depth-sorted smooth curved
 * modernist silhouettes: Spruce Teal left wing, Deep Midnight Navy right wing,
 * sleek navy crown/mantle & forked swallowtail, warm parchment cream chest &
 * negative-space swoosh channels, and vibrant terracotta-orange beak.
 */
export function projectMascotTern(
  frame: Pick<FlightFrameState, 'birdPos' | 'birdScale' | 'pose' | 'vortexAlpha'>
): ProjectedMascotTern {
  const cameraDist = 4.8;
  const scale = frame.birdScale;
  const { x: cx, y: cy } = frame.birdPos;
  const pose = frame.pose;

  // Warm upper-left studio sun direction for gentle sculptural light modulation
  const keyX = -0.45;
  const keyY = 0.72;
  const keyZ = -0.52;

  const projectPoint = (v: Vec3): Point2D => {
    const denom = Math.max(1.2, cameraDist + v.z);
    const persp = cameraDist / denom;
    return {
      x: cx + v.x * scale * persp,
      y: cy - v.y * scale * persp,
    };
  };

  // Exact Odyssey app icon color palette (sampled directly from mascot emblem)
  const SPRUCE_TEAL: [number, number, number] = [35, 100, 91]; // #23645B (left wing)
  const MIDNIGHT_NAVY: [number, number, number] = [26, 53, 78]; // #1A354E (right wing, crown, mantle, tail)
  const WARM_CREAM: [number, number, number] = [247, 240, 226]; // #F7F0E2 (throat, breast, swoosh core)
  const TERRACOTTA_BEAK: [number, number, number] = [217, 90, 43]; // #D95A2B (iconic orange beak)
  const WARM_SAND: [number, number, number] = [198, 180, 154]; // #C6B49A (subtle lower belly contour)

  // Inside the swirling vortex, a subtle warm parchment separation rim keeps dark plumage crisp
  const haloAlpha = 0.24 + frame.vortexAlpha * 0.56;
  const vortexRimStroke = `rgba(248, 242, 231, ${haloAlpha.toFixed(2)})`;
  const vortexRimWidth = 0.8 + frame.vortexAlpha * 1.1;

  const parts: ProjectedMascotPart[] = [];

  // ── 1. Slender deeply forked curved Midnight Navy swallowtail ──
  const ts = pose.tailSpread;
  const tailOutline3D: Vec3[] = [
    { x: -0.095, y: 0.01, z: -0.34 },
    { x: -0.19 - ts * 0.07, y: -0.02, z: -0.82 },
    { x: -0.32 - ts * 0.15, y: -0.055, z: -1.3 }, // index 2: sharp left tail prong
    { x: -0.135 - ts * 0.06, y: -0.028, z: -0.92 },
    { x: -0.042 - ts * 0.02, y: -0.01, z: -0.71 },
    { x: 0, y: 0.0, z: -0.66 }, // center graceful arch notch
    { x: 0.042 + ts * 0.02, y: -0.01, z: -0.71 },
    { x: 0.135 + ts * 0.06, y: -0.028, z: -0.92 },
    { x: 0.32 + ts * 0.15, y: -0.055, z: -1.3 }, // index 8: sharp right tail prong
    { x: 0.19 + ts * 0.07, y: -0.02, z: -0.82 },
    { x: 0.095, y: 0.01, z: -0.34 },
  ];
  const tailRot = tailOutline3D.map((v) => rotateVec3(v, pose));
  const tailDepth =
    tailRot.reduce((acc, v) => acc + v.z, 0) / tailRot.length + 0.16; // tuck root cleanly under cream rump
  parts.push({
    id: 'tailNavy',
    points: tailRot.map(projectPoint),
    sharpIndices: [2, 8],
    depth: tailDepth,
    gradStart: projectPoint(tailRot[0]),
    gradEnd: projectPoint(tailRot[2]),
    colorStart: rgbLit(MIDNIGHT_NAVY, 1.18, 6),
    colorMid: rgbLit(MIDNIGHT_NAVY, 1.0),
    colorEnd: rgbLit(MIDNIGHT_NAVY, 0.8),
    strokeStyle: vortexRimStroke,
    strokeWidth: vortexRimWidth * 0.85,
    castsShadow: true,
  });

  // ── 2. Sleek Warm Parchment Cream throat, breast & negative-space swoosh core ──
  const creamBodyStations: SpineStation[] = [
    { z: 0.77, y: 0.08, rx: 0.036, ry: 0.036 },
    { z: 0.62, y: 0.095, rx: 0.09, ry: 0.088 },
    { z: 0.44, y: 0.045, rx: 0.135, ry: 0.125 },
    { z: 0.22, y: 0.005, rx: 0.195, ry: 0.15 },
    { z: 0.0, y: -0.005, rx: 0.185, ry: 0.135 },
    { z: -0.22, y: -0.005, rx: 0.135, ry: 0.095 },
    { z: -0.39, y: 0.0, rx: 0.078, ry: 0.05 },
    { z: -0.5, y: 0.0, rx: 0.018, ry: 0.016 },
  ];
  const creamBody = projectEllipticalTube2D(
    creamBodyStations,
    pose,
    projectPoint,
    scale,
    cameraDist,
    false,
    true
  );
  parts.push({
    id: 'bodyCream',
    points: creamBody.points,
    sharpIndices: creamBody.sharpIndices,
    depth: creamBody.depth + 0.03,
    gradStart: creamBody.gradStart,
    gradEnd: creamBody.gradEnd,
    colorStart: rgbLit(WARM_CREAM, 1.03),
    colorMid: rgbLit(WARM_CREAM, 0.99),
    colorEnd: rgbLit(WARM_CREAM, 0.92),
    strokeStyle: 'rgba(196, 176, 148, 0.34)',
    strokeWidth: 0.7,
    castsShadow: true,
  });

  // ── 3. Subtle warm sandstone belly contour rim (echoes the app icon's tan under-arc) ──
  const bellyRimStations: SpineStation[] = [
    { z: 0.54, y: -0.02, rx: 0.055, ry: 0.035 },
    { z: 0.3, y: -0.095, rx: 0.105, ry: 0.042 },
    { z: 0.02, y: -0.1, rx: 0.1, ry: 0.038 },
    { z: -0.22, y: -0.06, rx: 0.068, ry: 0.028 },
    { z: -0.42, y: -0.015, rx: 0.02, ry: 0.012 },
  ];
  const bellyRim = projectEllipticalTube2D(
    bellyRimStations,
    pose,
    projectPoint,
    scale,
    cameraDist,
    true,
    true
  );
  parts.push({
    id: 'bellyRim',
    points: bellyRim.points,
    sharpIndices: bellyRim.sharpIndices,
    depth: bellyRim.depth + 0.055,
    gradStart: bellyRim.gradStart,
    gradEnd: bellyRim.gradEnd,
    colorStart: rgbLit(WARM_SAND, 1.06),
    colorMid: rgbLit(WARM_SAND, 0.98),
    colorEnd: rgbLit(WARM_SAND, 0.9),
    strokeStyle: null,
    strokeWidth: 0,
    castsShadow: false,
  });

  // ── 4. Sweeping Spruce Teal Left Wing & Deep Midnight Navy Right Wing ──
  const leftWing = buildSickleWing3D(-1, pose.flapAngle, pose.midAngle, pose.tipAngle);
  const rightWing = buildSickleWing3D(1, pose.flapAngle, pose.midAngle, pose.tipAngle);

  const projectWingPart = (
    id: 'leftWingTeal' | 'rightWingNavy',
    wing: ReturnType<typeof buildSickleWing3D>,
    baseRgb: [number, number, number]
  ) => {
    const rotOutline = wing.outline.map((v) => rotateVec3(v, pose));
    const rotNormal = rotateVec3(wing.normal, pose);
    const nDot = Math.abs(
      rotNormal.x * keyX + rotNormal.y * keyY + rotNormal.z * keyZ
    );
    const lightBoost = 0.92 + nDot * 0.24;
    const depth =
      rotOutline.reduce((acc, v) => acc + v.z, 0) / rotOutline.length;

    const gradStart = projectPoint(rotateVec3(wing.rootCenter, pose));
    const gradEnd = projectPoint(rotateVec3(wing.wingTip, pose));

    parts.push({
      id,
      points: rotOutline.map(projectPoint),
      sharpIndices: [wing.tipIndex],
      depth,
      gradStart,
      gradEnd,
      colorStart: rgbLit(baseRgb, lightBoost * 1.16, 8),
      colorMid: rgbLit(baseRgb, lightBoost * 1.0, 2),
      colorEnd: rgbLit(baseRgb, lightBoost * 0.82),
      strokeStyle: vortexRimStroke,
      strokeWidth: vortexRimWidth,
      castsShadow: true,
    });

    return projectPoint(rotateVec3(wing.wingTip, pose));
  };

  const leftWingTip = projectWingPart('leftWingTeal', leftWing, SPRUCE_TEAL);
  const rightWingTip = projectWingPart('rightWingNavy', rightWing, MIDNIGHT_NAVY);

  // ── 5. Sleek Deep Midnight Navy Crown, Arched Neck & Tapered Dorsal Mantle ──
  const dorsalNavyStations: SpineStation[] = [
    { z: 0.8, y: 0.125, rx: 0.03, ry: 0.03 },
    { z: 0.65, y: 0.185, rx: 0.095, ry: 0.075 },
    { z: 0.45, y: 0.155, rx: 0.08, ry: 0.06 },
    { z: 0.23, y: 0.175, rx: 0.135, ry: 0.072 },
    { z: 0.0, y: 0.155, rx: 0.13, ry: 0.065 },
    { z: -0.2, y: 0.1, rx: 0.088, ry: 0.045 },
    { z: -0.42, y: 0.045, rx: 0.022, ry: 0.018 },
  ];
  const dorsalNavy = projectEllipticalTube2D(
    dorsalNavyStations,
    pose,
    projectPoint,
    scale,
    cameraDist,
    false,
    true
  );
  parts.push({
    id: 'dorsalNavy',
    points: dorsalNavy.points,
    sharpIndices: dorsalNavy.sharpIndices,
    depth: dorsalNavy.depth - 0.06, // ride cleanly atop warm cream swoosh channels
    gradStart: dorsalNavy.gradStart,
    gradEnd: dorsalNavy.gradEnd,
    colorStart: rgbLit(MIDNIGHT_NAVY, 1.2, 8),
    colorMid: rgbLit(MIDNIGHT_NAVY, 1.02, 2),
    colorEnd: rgbLit(MIDNIGHT_NAVY, 0.84),
    strokeStyle: 'rgba(247, 240, 226, 0.78)',
    strokeWidth: 1.05,
    castsShadow: true,
  });

  // ── 6. Sharp Vibrant Terracotta-Orange Beak (#D95A2B) ──
  const beakStations: SpineStation[] = [
    { z: 0.74, y: 0.105, rx: 0.058, ry: 0.052 },
    { z: 0.94, y: 0.11, rx: 0.036, ry: 0.032 },
    { z: 1.24, y: 0.098, rx: 0.002, ry: 0.002 },
  ];
  const beak = projectEllipticalTube2D(
    beakStations,
    pose,
    projectPoint,
    scale,
    cameraDist,
    false,
    true
  );
  parts.push({
    id: 'beakTerracotta',
    points: beak.points,
    sharpIndices: beak.sharpIndices,
    depth: beak.depth - 0.02,
    gradStart: beak.gradStart,
    gradEnd: beak.gradEnd,
    colorStart: rgbLit(TERRACOTTA_BEAK, 1.12, 10),
    colorMid: rgbLit(TERRACOTTA_BEAK, 1.0),
    colorEnd: rgbLit(TERRACOTTA_BEAK, 0.86),
    strokeStyle: 'rgba(248, 242, 231, 0.45)',
    strokeWidth: 0.6,
    castsShadow: true,
  });

  // Subtle warm-parchment eye accent on the dark navy crown when facing side/3-quarter
  const eyeSide = pose.yaw >= 0 ? -1 : 1;
  const eyeLocal: Vec3 = { x: eyeSide * 0.072, y: 0.185, z: 0.67 };
  const eyeRot = rotateVec3(eyeLocal, pose);
  const eyePt = projectPoint(eyeRot);
  const eyeVis = clamp01(Math.abs(pose.yaw) * 1.8);
  const eyeAccent =
    eyeVis > 0.15
      ? {
          x: eyePt.x,
          y: eyePt.y,
          r: Math.max(1.2, scale * 0.018),
          alpha: eyeVis * 0.85,
        }
      : null;

  // Painter's algorithm: farthest parts first
  parts.sort((a, b) => b.depth - a.depth);

  return {
    parts,
    leftWingTip,
    rightWingTip,
    eyeAccent,
  };
}

/**
 * Deterministic 22-ribbon Odyssey vortex catalog with outer rich tones and inner
 * sunlit mist tones so ribbons gain atmospheric depth as they recede into the eye.
 */
export const VORTEX_RIBBONS: readonly VortexRibbonSpec[] = (() => {
  const palette: Array<{ outer: string; inner: string }> = [
    { outer: '#184554', inner: '#5D8D96' }, // Deep ocean teal
    { outer: '#C8633C', inner: '#E2A487' }, // Terracotta rust
    { outer: '#4E8B92', inner: '#9AC0C0' }, // Muted seafoam
    { outer: '#133545', inner: '#527B8B' }, // Deep Arctic slate
    { outer: '#D5744B', inner: '#E8B39A' }, // Warm sienna
    { outer: '#2B6875', inner: '#7CA8AE' }, // Spruce teal
  ];
  const count = 22;
  const list: VortexRibbonSpec[] = [];
  for (let i = 0; i < count; i++) {
    const baseAngle = (i / count) * Math.PI * 2;
    const isMajor = i % 3 === 0;
    const pair = palette[i % palette.length];
    list.push({
      id: i,
      baseAngle,
      angularWidth: isMajor ? 0.22 : i % 2 === 0 ? 0.145 : 0.08,
      twist: 1.65 + (i % 4) * 0.1,
      color: pair.outer,
      innerColor: pair.inner,
      layer: i % 2 === 0 ? 'back' : 'front',
      highlight: i % 3 === 0,
    });
  }
  return list;
})();

/**
 * Deterministic 56-mote orbiting particle stream rushing radially past the bird.
 */
export const VORTEX_MOTES: readonly VortexMoteSpec[] = (() => {
  const colors = [
    '#184554',
    '#C8633C',
    '#133545',
    '#528E94',
    '#D8784E',
    '#2B6875',
  ];
  const count = 56;
  const list: VortexMoteSpec[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (i * 2.399963229728653) % (Math.PI * 2);
    list.push({
      id: i,
      angle,
      phaseOffset: (i * 0.371) % 1,
      speed: 0.62 + ((i * 19) % 10) * 0.058,
      radius: 3.0 + ((i * 13) % 9) * 1.4,
      color: colors[i % colors.length],
      orbitTwist: 1.56 + ((i * 7) % 5) * 0.1,
    });
  }
  return list;
})();

/**
 * Deterministic 28-streak radial wind-needle catalog rushing past our peripheral vision
 * during the thrilling first-person banking dive through the portal.
 */
export const VORTEX_STREAKS: readonly SpeedStreakSpec[] = (() => {
  const colors = ['#FFFBF2', '#E5D8C1', '#9EC1BA', '#E8A586'];
  const count = 28;
  const list: SpeedStreakSpec[] = [];
  for (let i = 0; i < count; i++) {
    list.push({
      id: i,
      angle: ((i + 0.35) / count) * Math.PI * 2 + (i % 3) * 0.04,
      phaseOffset: (i * 0.293) % 1,
      speed: 1.05 + ((i * 11) % 7) * 0.14,
      lengthFactor: 0.14 + (i % 5) * 0.032,
      width: 1.1 + (i % 3) * 0.65,
      color: colors[i % colors.length],
    });
  }
  return list;
})();

