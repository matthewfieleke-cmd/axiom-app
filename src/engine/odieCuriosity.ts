/**
 * Pure, deterministic-steppable avian curiosity & ring-hop state machine for Odie.
 *
 * Keeps Odie organically alive on every in-app sage-ring perch:
 *   • Calm continuous chest breathing & micro tail balance
 *   • Crisp, natural bird-like ease-out head glances (saccades) & curious crown tilts
 *   • Organic single & occasional double blinks
 *   • Subtle periodic wing-shoulder feather settles
 *   • Scheduled 20–40 second buoyant hops between the upper rim and lower cradle of the sage ring
 */

export type PerchRingSpot = 'upper' | 'lower';

export interface PerchAnchorNormalized {
  /** Normalized horizontal position inside the badge [0..1] (0.5 = center). */
  nx: number;
  /** Normalized vertical position inside the badge [0..1] (0.5 = center). */
  ny: number;
  /** Default body facing direction when resting at this spot (+1 = right, -1 = left). */
  defaultFacing: 1 | -1;
}

/**
 * Exact foot-grip anchor coordinates on the tilted sage-green oval ring inside a square badge.
 *   • 'upper': Grips the upper-right crest of the tilted oval so Odie's crown rises gracefully above the tile.
 *   • 'lower': Cradles inside the lower-left inner rim of the oval so Odie peeks playfully out of the ring.
 */
export const PERCH_RING_ANCHORS: Record<PerchRingSpot, PerchAnchorNormalized> = {
  upper: { nx: 0.56, ny: 0.25, defaultFacing: 1 },
  lower: { nx: 0.44, ny: 0.74, defaultFacing: -1 },
};

/** Duration of Odie's buoyant spring-arc hop between upper and lower ring arcs (ms). */
export const RING_HOP_DURATION_MS = 580;

export const MIN_HOP_INTERVAL_MS = 20_000;
export const MAX_HOP_INTERVAL_MS = 40_000;

export interface CuriosityBehaviorState {
  spot: PerchRingSpot;
  /** Ongoing ring hop transition, or null while standing calmly on `spot`. */
  hop: {
    from: PerchRingSpot;
    to: PerchRingSpot;
    elapsedMs: number;
    durationMs: number;
  } | null;
  /** Countdown (ms) until the next autonomous 20–40s ring hop. */
  nextHopMs: number;
  /** Accumulated time for smooth breathing oscillator. */
  breathTimeSec: number;

  // Crisp bird-like head saccade interpolation
  headYaw: number;
  headPitch: number;
  headRoll: number;
  headFromYaw: number;
  headFromPitch: number;
  headFromRoll: number;
  headTargetYaw: number;
  headTargetPitch: number;
  headTargetRoll: number;
  headMoveElapsedMs: number;
  headMoveDurationMs: number;
  nextHeadGlanceMs: number;

  // Natural eye blinks
  blinkElapsedMs: number;
  blinkDurationMs: number;
  isBlinking: boolean;
  pendingDoubleBlink: boolean;
  nextBlinkMs: number;

  // Subtle wing-shoulder feather settle / attentive hover perk
  shrugElapsedMs: number;
  shrugDurationMs: number;
  shrugAmp: number;
  nextShrugMs: number;
}

export interface SampledPerchRigPose {
  /** Current foot-grip position in normalized badge coordinates [0..1]. */
  anchorNx: number;
  anchorNy: number;
  /** Current resting/landing spot for handoff reporting. */
  spot: PerchRingSpot;
  /** True while mid-hop between upper and lower ring arcs. */
  isHopping: boolean;
  /** Body 3D orientation (radians). */
  yaw: number;
  pitch: number;
  roll: number;
  /** Wing fold [0 = full wingspan, 1 = sleek folded profile]. */
  wingFold: number;
  /** Wingbeat angle (radians) used during ring hops & attentive perks. */
  flapAngle: number;
  midAngle: number;
  tipAngle: number;
  /** Tail fan spread [0..1]. */
  tailSpread: number;
  /** Leg extension [0 = tucked, 1 = standing tall on ring, 0.72 = crouched]. */
  legExtension: number;
  /** Head articulation relative to body (radians). */
  headYaw: number;
  headPitch: number;
  headRoll: number;
  /** Eye closure [0 = open, 1 = closed]. */
  blink: number;
  /** Gentle chest breathing offset [-1..1]. */
  breathe: number;
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function randRange(min: number, max: number, rng: () => number): number {
  return min + (max - min) * rng();
}

/**
 * Picks a natural inquisitive head angle relative to the resting body orientation.
 * Matches the quick, observant glances of the Arctic tern in 0:08–0:11.
 */
function pickCuriousHeadTarget(
  spot: PerchRingSpot,
  quiet: boolean,
  rng: () => number
): { yaw: number; pitch: number; roll: number } {
  const rollScale = quiet ? 0.55 : 1.0;
  const r = rng();
  if (r < 0.28) {
    // Glance curiously left / outward
    return {
      yaw: randRange(-0.55, -0.22, rng),
      pitch: randRange(-0.14, 0.08, rng),
      roll: randRange(-0.18, 0.18, rng) * rollScale,
    };
  }
  if (r < 0.58) {
    // Glance right toward wordmark or title
    return {
      yaw: randRange(0.24, 0.62, rng),
      pitch: randRange(-0.16, 0.05, rng),
      roll: randRange(-0.22, 0.22, rng) * rollScale,
    };
  }
  if (r < 0.80) {
    // Curious inspection toward the subject cards below (or upward when perched on lower rim)
    return {
      yaw: randRange(-0.35, 0.35, rng),
      pitch: spot === 'upper' ? randRange(0.08, 0.24, rng) : randRange(-0.22, -0.06, rng),
      roll: (rng() < 0.5 ? -1 : 1) * randRange(0.12, 0.26, rng) * rollScale,
    };
  }
  // Calm centered poise looking gently forward
  return {
    yaw: randRange(-0.1, 0.12, rng),
    pitch: randRange(-0.08, 0.04, rng),
    roll: randRange(-0.06, 0.06, rng) * rollScale,
  };
}

export function createCuriosityState(
  initialSpot: PerchRingSpot = 'upper',
  quiet = false,
  rng: () => number = Math.random
): CuriosityBehaviorState {
  const minHop = quiet ? 28_000 : MIN_HOP_INTERVAL_MS;
  return {
    spot: initialSpot,
    hop: null,
    nextHopMs: randRange(minHop, MAX_HOP_INTERVAL_MS, rng),
    breathTimeSec: rng() * Math.PI * 2,

    headYaw: 0.06,
    headPitch: -0.04,
    headRoll: 0.04,
    headFromYaw: 0.06,
    headFromPitch: -0.04,
    headFromRoll: 0.04,
    headTargetYaw: 0.06,
    headTargetPitch: -0.04,
    headTargetRoll: 0.04,
    headMoveElapsedMs: 160,
    headMoveDurationMs: 160,
    nextHeadGlanceMs: randRange(quiet ? 1600 : 850, quiet ? 3400 : 2100, rng),

    blinkElapsedMs: 0,
    blinkDurationMs: 135,
    isBlinking: false,
    pendingDoubleBlink: false,
    nextBlinkMs: randRange(1800, 4400, rng),

    shrugElapsedMs: 0,
    shrugDurationMs: 0,
    shrugAmp: 0,
    nextShrugMs: randRange(5500, 12500, rng),
  };
}

/**
 * Triggers an immediate attentive head-cock & subtle wing-shoulder perk (e.g. on hover).
 */
export function triggerCuriousPerk(
  state: CuriosityBehaviorState,
  rng: () => number = Math.random
): void {
  state.headFromYaw = state.headYaw;
  state.headFromPitch = state.headPitch;
  state.headFromRoll = state.headRoll;
  state.headTargetYaw = randRange(-0.24, 0.34, rng);
  state.headTargetPitch = randRange(-0.2, -0.08, rng);
  state.headTargetRoll = (rng() < 0.5 ? -1 : 1) * randRange(0.18, 0.28, rng);
  state.headMoveElapsedMs = 0;
  state.headMoveDurationMs = 135;
  state.nextHeadGlanceMs = randRange(1100, 2200, rng);

  state.shrugElapsedMs = 0;
  state.shrugDurationMs = 360;
  state.shrugAmp = 0.14;
}

/**
 * Immediately initiates a buoyant hop between the upper and lower arcs of the sage ring.
 */
export function triggerRingHop(
  state: CuriosityBehaviorState,
  quiet = false,
  rng: () => number = Math.random
): void {
  if (state.hop) return;
  const target: PerchRingSpot = state.spot === 'upper' ? 'lower' : 'upper';
  state.hop = {
    from: state.spot,
    to: target,
    elapsedMs: 0,
    durationMs: RING_HOP_DURATION_MS,
  };
  const minHop = quiet ? 28_000 : MIN_HOP_INTERVAL_MS;
  state.nextHopMs = randRange(minHop, MAX_HOP_INTERVAL_MS, rng);
}

/**
 * Advances Odie's perched curiosity & 20–40s ring-hop scheduler by `dtMs` milliseconds
 * and returns the sampled 3D rig pose for rendering.
 */
export function stepCuriosityState(
  state: CuriosityBehaviorState,
  dtMs: number,
  options: { quiet?: boolean; reducedMotion?: boolean; rng?: () => number } = {}
): SampledPerchRigPose {
  const quiet = Boolean(options.quiet);
  const reducedMotion = Boolean(options.reducedMotion);
  const rng = options.rng ?? Math.random;
  const safeDt = Math.max(0, Math.min(dtMs, 100));

  if (!reducedMotion) {
    state.breathTimeSec += safeDt / 1000;

    // 1. Scheduled 20–40s hop between upper and lower arcs of the sage ring
    if (state.hop) {
      state.hop.elapsedMs += safeDt;
      if (state.hop.elapsedMs >= state.hop.durationMs) {
        state.spot = state.hop.to;
        state.hop = null;
        // Immediately glance curiously from his new perch spot!
        const look = pickCuriousHeadTarget(state.spot, quiet, rng);
        state.headFromYaw = state.headYaw;
        state.headFromPitch = state.headPitch;
        state.headFromRoll = state.headRoll;
        state.headTargetYaw = look.yaw;
        state.headTargetPitch = look.pitch;
        state.headTargetRoll = look.roll;
        state.headMoveElapsedMs = 0;
        state.headMoveDurationMs = 140;
        state.nextHeadGlanceMs = randRange(1200, 2600, rng);
      }
    } else {
      state.nextHopMs -= safeDt;
      if (state.nextHopMs <= 0) {
        triggerRingHop(state, quiet, rng);
      }
    }

    // 2. Crisp avian head saccades
    if (state.headMoveElapsedMs < state.headMoveDurationMs) {
      state.headMoveElapsedMs = Math.min(
        state.headMoveDurationMs,
        state.headMoveElapsedMs + safeDt
      );
      const u = easeOutCubic(state.headMoveElapsedMs / state.headMoveDurationMs);
      state.headYaw = lerp(state.headFromYaw, state.headTargetYaw, u);
      state.headPitch = lerp(state.headFromPitch, state.headTargetPitch, u);
      state.headRoll = lerp(state.headFromRoll, state.headTargetRoll, u);
    } else if (!state.hop) {
      state.nextHeadGlanceMs -= safeDt;
      if (state.nextHeadGlanceMs <= 0) {
        const next = pickCuriousHeadTarget(state.spot, quiet, rng);
        state.headFromYaw = state.headYaw;
        state.headFromPitch = state.headPitch;
        state.headFromRoll = state.headRoll;
        state.headTargetYaw = next.yaw;
        state.headTargetPitch = next.pitch;
        state.headTargetRoll = next.roll;
        state.headMoveElapsedMs = 0;
        state.headMoveDurationMs = randRange(115, 175, rng);
        state.nextHeadGlanceMs = randRange(
          quiet ? 2200 : 1200,
          quiet ? 5000 : 3300,
          rng
        );
      }
    }

    // 3. Organic blinks (with occasional double-blink)
    if (state.isBlinking) {
      state.blinkElapsedMs += safeDt;
      if (state.blinkElapsedMs >= state.blinkDurationMs) {
        state.isBlinking = false;
        state.blinkElapsedMs = 0;
        if (state.pendingDoubleBlink) {
          state.pendingDoubleBlink = false;
          state.nextBlinkMs = 135;
        } else {
          state.nextBlinkMs = randRange(2300, 5400, rng);
        }
      }
    } else {
      state.nextBlinkMs -= safeDt;
      if (state.nextBlinkMs <= 0) {
        state.isBlinking = true;
        state.blinkElapsedMs = 0;
        state.blinkDurationMs = randRange(115, 150, rng);
        state.pendingDoubleBlink = rng() < 0.22;
      }
    }

    // 4. Subtle wing-shoulder feather settle
    if (state.shrugDurationMs > 0) {
      state.shrugElapsedMs += safeDt;
      if (state.shrugElapsedMs >= state.shrugDurationMs) {
        state.shrugDurationMs = 0;
        state.shrugElapsedMs = 0;
        state.shrugAmp = 0;
      }
    } else if (!state.hop) {
      state.nextShrugMs -= safeDt;
      if (state.nextShrugMs <= 0) {
        state.shrugElapsedMs = 0;
        state.shrugDurationMs = 340;
        state.shrugAmp = quiet ? 0.045 : 0.08;
        state.nextShrugMs = randRange(quiet ? 9000 : 6000, quiet ? 17000 : 13500, rng);
      }
    }
  }

  // Sample continuous output pose
  const breathe = reducedMotion
    ? 0
    : Math.sin(state.breathTimeSec * (quiet ? 1.85 : 2.25));

  const blink = state.isBlinking
    ? Math.sin(clamp01(state.blinkElapsedMs / state.blinkDurationMs) * Math.PI)
    : 0;

  const shrugWave =
    state.shrugDurationMs > 0
      ? Math.sin(clamp01(state.shrugElapsedMs / state.shrugDurationMs) * Math.PI) *
        state.shrugAmp
      : 0;

  const anchor = PERCH_RING_ANCHORS[state.spot];
  let anchorNx = anchor.nx;
  let anchorNy = anchor.ny;
  // Crisp natural three-quarter standing profile matching reference video 0:08-0:11
  let yaw = anchor.defaultFacing > 0 ? 1.32 : -1.32;
  let pitch = -0.07 - breathe * 0.018;
  let roll = breathe * 0.012;
  let wingFold = clamp01(1 - shrugWave);
  let flapAngle = shrugWave * 0.7;
  let midAngle = shrugWave * 0.35;
  let tipAngle = shrugWave * 0.25;
  let tailSpread = 0.06 + Math.max(0, breathe) * 0.04;
  let legExtension = 1.0;

  if (state.hop) {
    const u = clamp01(state.hop.elapsedMs / state.hop.durationMs);
    const fromA = PERCH_RING_ANCHORS[state.hop.from];
    const toA = PERCH_RING_ANCHORS[state.hop.to];
    const fromYaw = fromA.defaultFacing > 0 ? 1.32 : -1.32;
    const toYaw = toA.defaultFacing > 0 ? 1.32 : -1.32;

    if (u < 0.16) {
      // Anticipation crouch before springing
      const c = Math.sin((u / 0.16) * Math.PI);
      anchorNx = fromA.nx;
      anchorNy = fromA.ny + c * 0.028;
      yaw = fromYaw;
      pitch = -0.07 + c * 0.16;
      legExtension = 1 - c * 0.30;
      wingFold = 1 - c * 0.12;
      flapAngle = c * 0.22;
    } else if (u < 0.82) {
      // Buoyant parabolic spring hop with playful half-open wing balance flutter
      const air = (u - 0.16) / 0.66;
      const e = easeOutCubic(air);
      const arcLift = Math.sin(air * Math.PI);
      const goingDown = state.hop.to === 'lower';
      anchorNx = lerp(fromA.nx, toA.nx, e) + (goingDown ? 0.08 : -0.07) * arcLift;
      anchorNy = lerp(fromA.ny, toA.ny, e) - (goingDown ? 0.12 : 0.17) * arcLift;
      yaw = lerp(fromYaw, toYaw, clamp01((air - 0.1) / 0.7));
      pitch = lerp(-0.04, -0.14, air) + (goingDown ? 0.14 : -0.18) * arcLift;
      roll = (goingDown ? 0.14 : -0.16) * arcLift;
      wingFold = 1 - arcLift * 0.48;
      flapAngle = Math.sin(air * Math.PI * 2.2) * 0.52 * arcLift;
      midAngle = flapAngle * 0.42;
      tipAngle = flapAngle * 0.32;
      tailSpread = 0.10 + arcLift * 0.38;
      legExtension = 1 - arcLift * 0.56;
    } else {
      // Cushioned knee-flex touchdown & tail settle on the destination rim
      const land = (u - 0.82) / 0.18;
      const cushion = Math.sin(land * Math.PI);
      anchorNx = toA.nx;
      anchorNy = toA.ny + cushion * 0.024;
      yaw = toYaw;
      pitch = -0.07 + cushion * 0.10;
      legExtension = 1 - cushion * 0.22;
      wingFold = 1 - cushion * 0.08;
      tailSpread = 0.06 + cushion * 0.18;
    }
  }

  return {
    anchorNx,
    anchorNy,
    spot: state.hop ? state.hop.to : state.spot,
    isHopping: Boolean(state.hop),
    yaw,
    pitch,
    roll,
    wingFold,
    flapAngle,
    midAngle,
    tipAngle,
    tailSpread,
    legExtension,
    headYaw: state.headYaw,
    headPitch: state.headPitch,
    headRoll: state.headRoll,
    blink,
    breathe,
  };
}
