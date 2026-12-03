/**
 * Pure 3D geometry, soft studio gradient shading, and C2-continuous 4-act
 * choreography math for Odyssey's app-icon Arctic tern flight and
 * POV swirling ribbon vortex.
 *
 * Every act chains seamlessly from the exact end state of the previous act
 * using quintic smootherstep curves and a single unified wingbeat oscillator
 * so there are zero velocity kinks, angle snaps, or position jumps.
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

export type FlightPhase = 'departing' | 'portal' | 'tunnel' | 'arriving';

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

export interface FlightFrameState {
  t: number;
  phase: FlightPhase;
  /** Screen-space center of the flying Arctic tern (CSS pixels). */
  birdPos: Point2D;
  /** Pixel scale of the projected tern. */
  birdScale: number;
  /** Opacity of the flying Arctic tern [0..1]. */
  birdOpacity: number;
  /** Articulated 3D pose & continuous wing kinematics. */
  pose: TernPose;
  /** Soft ground shadow cast over UI during lift-off and landing [0..0.3]. */
  shadowAlpha: number;
  /** Vertical offset in px of the cast shadow below the bird. */
  shadowOffsetY: number;
  /** Shadow blur spread multiplier based on altitude above UI cards. */
  shadowSpread: number;
  /** Overall opacity of the full-screen swirling ribbon vortex [0..1]. */
  vortexAlpha: number;
  /** Normalized radial portal clip radius [0..1.5] expanding from portalOrigin during Act 2. */
  portalExpand: number;
  /** Normalized exit reveal [0..1] dissolving the vortex open during Act 4. */
  exitReveal: number;
  /** Opacity of delicate wingtip slipstream ribbons during tunnel flight [0..1]. */
  slipstreamAlpha: number;
  /** Screen-space origin of the Act 2 portal bloom (tapped card center). */
  portalOrigin: Point2D;
  /** Screen-space vanishing point of the swirling ribbon vortex. */
  vanishingPoint: Point2D;
  /** Accumulated spiral swirl rotation angle (radians). */
  vortexSpin: number;
  /** Accumulated forward travel phase for velocity motes and ribbon pulsation. */
  vortexTravel: number;
  /** True once the vortex is 100% opaque and safe to swap the underlying React route. */
  shouldCommitRoute: boolean;
  /** True while the source mascot perch should render as an empty recessed frame. */
  sourcePerchEmpty: boolean;
  /** True while the destination mascot perch should render as an empty recessed frame. */
  destPerchEmpty: boolean;
  /** Progress [0..1] for destination screen card stagger entrance during Act 4. */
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

/** Slower, more graceful cinematic duration (~2.85 seconds). */
export const FLIGHT_DURATION_MS = 2850;

/** Normalized timeline act boundaries. */
export const ACT1_END = 0.29; // 0.00s - 0.83s: Unhurried lift-off & swooping dive into tapped card
export const ACT2_END = 0.43; // 0.83s - 1.23s: Silky radial portal bloom & camera chase-POV morph
export const ROUTE_SWAP_T = 0.50; // 1.42s: Swap underlying view behind 100% opaque vortex
export const ACT3_END = 0.72; // 1.23s - 2.05s: Hypnotic swirling POV ribbon glide
export const LAND_HANDOFF_T = 0.94; // 2.68s: Whisper-soft crossfade into perched mascot emblem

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
 * Evaluates tunnel flight drift & pose for normalized tunnel progress u in [0..1].
 * Shared by Act 2 (end target), Act 3 (live glide), and Act 4 (exact start anchor)
 * so all act boundaries are mathematically continuous with zero snaps.
 */
function sampleTunnelState(
  u: number,
  vw: number,
  tunnelSeat: Point2D,
  tunnelScale: number
) {
  const x = clamp01(u);
  // Smooth S-curve banking glide: starts centered & calm, sweeps gently right then left
  const env = Math.sin(x * Math.PI);
  const bankWave = Math.sin(x * Math.PI * 1.55 - 0.18);
  const driftX = bankWave * Math.min(vw * 0.075, 34) * (0.35 + 0.65 * env);
  const bobY = Math.sin(x * Math.PI * 2.0) * 8 - x * 6;

  return {
    pos: {
      x: tunnelSeat.x + driftX,
      y: tunnelSeat.y + bobY,
    },
    scale: tunnelScale * (1 + Math.sin(x * Math.PI) * 0.07),
    yaw: bankWave * 0.13 * (0.4 + 0.6 * env),
    pitch: -0.54 + Math.cos(x * Math.PI * 2.0) * 0.045,
    roll: bankWave * 0.34 * (0.45 + 0.55 * env),
  };
}

/**
 * Computes the complete C2-continuous visual & kinematic state for any normalized time t in [0..1].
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

  const tunnelSeat: Point2D = {
    x: vw * 0.5,
    y: vh * 0.52,
  };
  const tunnelScale = Math.min(minDim * 0.255, 126);

  // Exact shared boundary states for guaranteed C0/C1 continuity
  const dxCard = cardCenter.x - fromCenter.x;
  const bankSign = dxCard >= 0 ? 1 : -1;
  const headingYaw =
    Math.atan2(dxCard, Math.max(90, cardCenter.y - fromCenter.y)) * 0.38;

  const act1EndPos = cardCenter;
  const act1EndScale = tunnelScale * 0.88;
  const act1EndYaw = headingYaw * 0.35;
  const act1EndPitch = -0.82;
  const act1EndRoll = 0.16 * bankSign;

  const tunnelStart = sampleTunnelState(0, vw, tunnelSeat, tunnelScale);
  const tunnelEnd = sampleTunnelState(1, vw, tunnelSeat, tunnelScale);

  // Determine current act
  let phase: FlightPhase = 'departing';
  if (t >= ACT3_END) {
    phase = 'arriving';
  } else if (t >= ACT2_END) {
    phase = 'tunnel';
  } else if (t >= ACT1_END) {
    phase = 'portal';
  }

  let birdPos: Point2D;
  let birdScale: number;
  let birdOpacity = 1;
  let yaw = 0;
  let pitch = 0;
  let roll = 0;
  let shadowAlpha = 0;
  let shadowOffsetY = 14;
  let shadowSpread = 1;
  let tailSpread = 0;

  // Single unified continuous wingbeat oscillator across the entire 2.85s flight
  // (~5.4 graceful full strokes total: energetic takeoff -> serene glide -> gentle landing flare)
  const wingPhase = t * Math.PI * 10.6;
  const takeoffAmp = 0.62 * (1 - smoothstep(0.18, 0.42, t));
  const glideAmp = 0.27 * smoothstep(0.24, 0.44, t) * (1 - smoothstep(0.76, 0.96, t));
  const flareAmp = 0.36 * smoothstep(0.7, 0.82, t) * (1 - smoothstep(0.86, 0.97, t));
  const totalFlapAmp = takeoffAmp + glideAmp + flareAmp;
  const wingDihedral = 0.09 * (1 - smoothstep(0.86, 0.98, t));

  const flapAngle = Math.sin(wingPhase) * totalFlapAmp + wingDihedral;
  const midAngle = Math.sin(wingPhase - 0.48) * totalFlapAmp * 0.46;
  const tipAngle = Math.sin(wingPhase - 0.96) * totalFlapAmp * 0.38;

  if (t < ACT1_END) {
    // ── ACT 1: Graceful unhurried lift-off & swooping dive into tapped card ──
    const p = t / ACT1_END;
    const pathT = smootherstep(p);

    const c1: Point2D = {
      x: fromCenter.x - bankSign * Math.min(vw * 0.14, 66),
      y: fromCenter.y + Math.min(vh * 0.08, 54),
    };
    const c2: Point2D = {
      x: cardCenter.x + bankSign * Math.min(vw * 0.09, 44),
      y: lerp(fromCenter.y, cardCenter.y, 0.72) - 22,
    };
    birdPos = cubicBezier2D(fromCenter, c1, c2, act1EndPos, pathT);

    const popArc = Math.sin(p * Math.PI);
    const startScale = fromSize * 0.43;
    const peakBoost = Math.min(minDim * 0.18, 84) * 0.28;
    birdScale = lerp(startScale, act1EndScale, easeInOutSine(p)) + popArc * peakBoost;

    birdOpacity = smoothstep(0.0, 0.07, p);

    yaw = lerp(-0.46 * bankSign, act1EndYaw, smootherstep(p));
    pitch = lerp(-0.44, act1EndPitch, smootherstep(p));
    roll =
      lerp(0, act1EndRoll, smootherstep(p)) +
      Math.sin(p * Math.PI) * 0.42 * bankSign;

    const altitude = Math.sin(Math.min(1, p * 1.05) * Math.PI * 0.92);
    shadowAlpha = 0.21 * altitude;
    shadowOffsetY = lerp(6, 32, popArc);
    shadowSpread = lerp(1.0, 1.24, popArc);
  } else if (t < ACT2_END) {
    // ── ACT 2: Silky radial portal bloom & seamless C2 morph into chase-POV ──
    const p = (t - ACT1_END) / (ACT2_END - ACT1_END);
    const e = smootherstep(p);

    // Gentle arched bridge from cardCenter into tunnelStart
    const midControl: Point2D = {
      x: lerp(act1EndPos.x, tunnelStart.pos.x, 0.5) - bankSign * 16,
      y: lerp(act1EndPos.y, tunnelStart.pos.y, 0.5) + 12,
    };
    const u = 1 - e;
    birdPos = {
      x: u * u * act1EndPos.x + 2 * u * e * midControl.x + e * e * tunnelStart.pos.x,
      y: u * u * act1EndPos.y + 2 * u * e * midControl.y + e * e * tunnelStart.pos.y,
    };

    birdScale = lerp(act1EndScale, tunnelStart.scale, e);
    yaw = lerp(act1EndYaw, tunnelStart.yaw, e);
    pitch = lerp(act1EndPitch, tunnelStart.pitch, e);
    roll = lerp(act1EndRoll, tunnelStart.roll, e);

    shadowAlpha = lerp(0.11, 0, smoothstep(0, 0.45, p));
    shadowOffsetY = lerp(24, 10, e);
    shadowSpread = 1.15;
  } else if (t < ACT3_END) {
    // ── ACT 3: Hypnotic full-screen chase-POV glide through swirling ribbon tunnel ──
    const p = (t - ACT2_END) / (ACT3_END - ACT2_END);
    const ts = sampleTunnelState(p, vw, tunnelSeat, tunnelScale);

    birdPos = ts.pos;
    birdScale = ts.scale;
    yaw = ts.yaw;
    pitch = ts.pitch;
    roll = ts.roll;

    shadowAlpha = 0;
    shadowOffsetY = 0;
    shadowSpread = 1;
  } else {
    // ── ACT 4: Graceful emergence, upper-right bank & whisper-soft perch touchdown ──
    const p = (t - ACT3_END) / (1 - ACT3_END);
    const flightP = easeOutQuart(clamp01(p / 0.94));

    const c1: Point2D = {
      x: lerp(tunnelEnd.pos.x, destCenter.x, 0.46) + Math.min(vw * 0.12, 54),
      y: lerp(tunnelEnd.pos.y, destCenter.y, 0.34),
    };
    const c2: Point2D = {
      x: destCenter.x - Math.min(vw * 0.15, 62),
      y: destCenter.y + Math.min(vh * 0.095, 56),
    };
    birdPos = cubicBezier2D(tunnelEnd.pos, c1, c2, destCenter, flightP);

    const endScale = destSize * 0.44;
    birdScale = lerp(tunnelEnd.scale, endScale, smootherstep(clamp01(p / 0.94)));

    const poseE = smootherstep(p);
    yaw = lerp(tunnelEnd.yaw, -0.44, poseE);
    pitch = lerp(tunnelEnd.pitch, -0.66, poseE);
    roll =
      lerp(tunnelEnd.roll, -0.16, poseE) * (1 - smoothstep(0.76, 0.97, p));

    // Gentle tail fan as the bird flares to settle on its perch
    tailSpread = Math.sin(clamp01(p / 0.92) * Math.PI) * 0.42;

    // Whisper-soft crossfade into the crisp perched Odyssey mascot emblem
    birdOpacity = 1 - smoothstep(0.84, 0.99, p);

    const landShadowWindow =
      smoothstep(0.16, 0.42, p) * (1 - smoothstep(0.82, 0.98, p));
    shadowAlpha = 0.2 * landShadowWindow;
    shadowOffsetY = lerp(26, 4, flightP);
    shadowSpread = lerp(1.22, 1.0, flightP);
  }

  // Vortex bloom, glide, and iris dissolve curves
  const portalExpand =
    t < ACT1_END
      ? 0
      : t < ACT2_END
        ? easeOutQuart((t - ACT1_END) / (ACT2_END - ACT1_END)) * 1.4
        : 1.4;

  const exitReveal =
    t < ACT3_END
      ? 0
      : smootherstep((t - ACT3_END) / 0.15);

  const vortexAlpha =
    t < ACT1_END
      ? 0
      : t < ACT2_END
        ? smootherstep((t - ACT1_END) / 0.055)
        : t < ACT3_END
          ? 1
          : 1 - exitReveal;

  const slipstreamAlpha =
    smoothstep(ACT1_END + 0.05, ACT2_END + 0.03, t) *
    (1 - smoothstep(ACT3_END - 0.02, ACT3_END + 0.08, t));

  // Vanishing point sways organically opposite to the bird's banking roll
  const vpOffsetX = -roll * Math.min(vw * 0.15, 62);
  const vpOffsetY = Math.sin(t * Math.PI * 2.0) * 14 - vh * 0.03;
  const vanishingPoint: Point2D = {
    x: vw * 0.5 + vpOffsetX,
    y: vh * 0.47 + vpOffsetY,
  };

  // Smooth continuous spiral rotation & forward speed through the ribbon tunnel
  const vortexSpin = t * 3.15 + Math.sin(t * Math.PI * 1.4) * 0.22;
  const vortexTravel = t * 5.8;

  const shouldCommitRoute = t >= ROUTE_SWAP_T;
  const sourcePerchEmpty = !shouldCommitRoute;
  const destPerchEmpty = t < LAND_HANDOFF_T;
  const destRevealProgress = smoothstep(ACT3_END + 0.01, 0.9, t);

  return {
    t,
    phase,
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
    shadowAlpha,
    shadowOffsetY,
    shadowSpread,
    vortexAlpha,
    portalExpand,
    exitReveal,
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
