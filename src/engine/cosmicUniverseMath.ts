/**
 * Omni-Directional 3D Cosmic Universe Layout, 6-DOF Free-Flight Camera Kinematics,
 * Continuous 3-Scale LOD Blooming (Galaxy Clusters -> Galaxies -> Lesson Star Cards),
 * Off-Screen 360° Edge Beacons, and First-Person Odie Wing Rig Math.
 *
 * Pure TypeScript module (zero DOM / WebGL / binary image imports) so every spatial
 * invariant, smooth LOD transition, autopilot spline, and 6-DOF flight step is
 * deterministically unit-tested via `node:test`.
 */

import { getLessonById } from '../data/lessons';
import { SUBJECT_ROOM_THEMES } from './subjectRoomThemes';
import {
  evalQuadraticBezier3D,
  getInterdisciplinaryGraph,
  type ConceptBridgeEdge,
  type InterdisciplinaryGraph,
} from './interdisciplinaryGraph';
import { clamp, damp, lerp, type Vec3 } from './spatialRoomMath';
import type { Lesson, SubjectId } from '../types/curriculum';

export type CosmicScaleTier = 'supercluster' | 'cluster' | 'galaxy';

export interface CosmicClusterNode {
  subjectId: SubjectId;
  name: string;
  shortName: string;
  tagline: string;
  accentHex: string;
  secondaryHex: string;
  position: Vec3;
  radius: number;
  galaxyIds: string[];
  lessonCount: number;
  crossBridgeCount: number;
}

export interface CosmicGalaxyNode {
  id: string;
  subjectId: SubjectId;
  number: number;
  shortLabel: string;
  cleanTitle: string;
  summary: string;
  accentHex: string;
  secondaryHex: string;
  position: Vec3;
  /** Tilted 3D disc normal for swirling galaxy nursery orientation. */
  discNormal: Vec3;
  radius: number;
  starIds: string[];
  crossBridgeCount: number;
  connectedSubjectIds: SubjectId[];
}

export interface CosmicStarNode {
  id: string; // lessonId
  lesson: Lesson;
  subjectId: SubjectId;
  galaxyId: string; // subtopicId
  galaxyShortLabel: string;
  indexInGalaxy: number;
  totalInGalaxy: number;
  accentHex: string;
  secondaryHex: string;
  position: Vec3;
  localOffset: Vec3;
  /** Cross-disciplinary bridge IDs directly touching this lesson (or its home galaxy). */
  bridgeIds: string[];
  /** Primary cross-disciplinary bridge engraved on the rear monument face & highlighted first. */
  primaryBridgeId: string | null;
}

export interface GossamerStreamSpec {
  id: string;
  tier: 'cluster' | 'galaxy';
  fromPos: Vec3;
  ctrlPos: Vec3;
  toPos: Vec3;
  subjectA: SubjectId;
  subjectB: SubjectId;
  galaxyA?: string;
  galaxyB?: string;
  colorA: string;
  colorB: string;
  ribbonHalfWidth: number;
  strandCount: number;
  pulseSpeedHz: number;
  featuredBridgeId: string;
  bridgeIds: string[];
}

export interface CosmicUniverseLayout {
  graph: InterdisciplinaryGraph;
  clusters: CosmicClusterNode[];
  clusterById: Record<SubjectId, CosmicClusterNode>;
  galaxies: CosmicGalaxyNode[];
  galaxyById: Record<string, CosmicGalaxyNode>;
  stars: CosmicStarNode[];
  starById: Record<string, CosmicStarNode>;
  clusterStreams: GossamerStreamSpec[];
  galaxyStreams: GossamerStreamSpec[];
}

// ── Deterministic 360° 3D Organic Coordinates for the 8 Galaxy Clusters ─────
// Surrounds the origin in all directions (ahead, left, right, above, below, behind)
// at varied depths (940..1460 units) so flying feels like soaring inside a real
// boundless 3D universe rather than a flat carousel ring.
const CLUSTER_3D_COORDS: Record<SubjectId, Vec3> = {
  physics: { x: -340, y: 115, z: -980 },
  math: { x: 370, y: 230, z: -940 },
  ee: { x: -860, y: -120, z: -420 },
  chemistry: { x: 840, y: -95, z: -470 },
  cs: { x: 760, y: 390, z: 340 },
  ce: { x: -740, y: 340, z: 410 },
  biology: { x: 320, y: -440, z: 690 },
  bighistory: { x: -360, y: -390, z: 820 },
};

function deterministicHash01(seedStr: string): number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
}

export function vec3Sub(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

export function vec3Add(a: Vec3, b: Vec3): Vec3 {
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

export function vec3Scale(v: Vec3, s: number): Vec3 {
  return { x: v.x * s, y: v.y * s, z: v.z * s };
}

export function vec3Dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function vec3Cross(a: Vec3, b: Vec3): Vec3 {
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

export function vec3Length(v: Vec3): number {
  return Math.hypot(v.x, v.y, v.z);
}

export function vec3Distance(a: Vec3, b: Vec3): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

export function vec3Normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z);
  if (len < 1e-6) return { x: 0, y: 0, z: -1 };
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (Math.abs(edge1 - edge0) < 1e-6) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Builds an orthonormal tangential basis `(tangentU, tangentV, outward)` around any
 * 3D cluster or galaxy center so child galaxies and lesson stars spread naturally in
 * 3D space without collapsing onto a flat 2D plane.
 */
function buildLocalOrthonormalBasis(seed: string, outwardHint: Vec3): {
  u: Vec3;
  v: Vec3;
  n: Vec3;
} {
  const h1 = deterministicHash01(`${seed}:nx`) * 2 - 1;
  const h2 = deterministicHash01(`${seed}:ny`) * 2 - 1;
  const h3 = deterministicHash01(`${seed}:nz`) * 2 - 1;
  const tilted = vec3Normalize({
    x: outwardHint.x * 0.72 + h1 * 0.48,
    y: outwardHint.y * 0.72 + h2 * 0.48,
    z: outwardHint.z * 0.72 + h3 * 0.48,
  });
  const refUp = Math.abs(tilted.y) > 0.88 ? { x: 1, y: 0, z: 0 } : { x: 0, y: 1, z: 0 };
  const u = vec3Normalize(vec3Cross(refUp, tilted));
  const v = vec3Normalize(vec3Cross(tilted, u));
  return { u, v, n: tilted };
}

let cachedUniverseLayout: CosmicUniverseLayout | null = null;

/**
 * Deterministically constructs the 3-tier 360° 3D Cosmic Universe:
 *   • 8 Discipline Galaxy Clusters
 *   • 60 Subtopic Galaxies
 *   • 424 Lesson Stars
 *   • Multi-scale organic gossamer light streams
 */
export function getCosmicUniverseLayout(): CosmicUniverseLayout {
  if (cachedUniverseLayout) return cachedUniverseLayout;

  const graph = getInterdisciplinaryGraph();

  // Map lessonId -> cross-disciplinary bridge IDs
  const directBridgesByLesson = new Map<string, ConceptBridgeEdge[]>();
  const bridgesByGalaxy = new Map<string, ConceptBridgeEdge[]>();

  for (const br of graph.bridges) {
    const sList = directBridgesByLesson.get(br.sourceLessonId) ?? [];
    sList.push(br);
    directBridgesByLesson.set(br.sourceLessonId, sList);

    const tList = directBridgesByLesson.get(br.targetLessonId) ?? [];
    tList.push(br);
    directBridgesByLesson.set(br.targetLessonId, tList);

    const gsList = bridgesByGalaxy.get(br.sourceSubtopicId) ?? [];
    gsList.push(br);
    bridgesByGalaxy.set(br.sourceSubtopicId, gsList);

    if (br.targetSubtopicId !== br.sourceSubtopicId) {
      const gtList = bridgesByGalaxy.get(br.targetSubtopicId) ?? [];
      gtList.push(br);
      bridgesByGalaxy.set(br.targetSubtopicId, gtList);
    }
  }

  const clusters: CosmicClusterNode[] = [];
  const clusterById = {} as Record<SubjectId, CosmicClusterNode>;
  const galaxies: CosmicGalaxyNode[] = [];
  const galaxyById: Record<string, CosmicGalaxyNode> = {};
  const stars: CosmicStarNode[] = [];
  const starById: Record<string, CosmicStarNode> = {};

  for (const baseCluster of graph.clusters) {
    const subjectId = baseCluster.subjectId;
    const theme = SUBJECT_ROOM_THEMES[subjectId];
    const clusterPos = CLUSTER_3D_COORDS[subjectId];
    const outwardFromOrigin = vec3Normalize(clusterPos);
    const clusterBasis = buildLocalOrthonormalBasis(`cluster:${subjectId}`, outwardFromOrigin);

    const subIds = baseCluster.subtopicIds;
    const subCount = Math.max(1, subIds.length);
    const clusterNode: CosmicClusterNode = {
      subjectId,
      name: baseCluster.name,
      shortName: baseCluster.shortName,
      tagline: baseCluster.tagline,
      accentHex: theme.accentHex,
      secondaryHex: theme.secondaryHex,
      position: clusterPos,
      radius: 340,
      galaxyIds: [...subIds],
      lessonCount: baseCluster.lessonCount,
      crossBridgeCount: baseCluster.crossBridgeCount,
    };
    clusters.push(clusterNode);
    clusterById[subjectId] = clusterNode;

    // Place 6–9 Subtopic Galaxies in a 3D spiral cloud around the cluster center
    subIds.forEach((subId, gIdx) => {
      const baseSub = graph.subtopicById[subId];
      if (!baseSub) return;

      const goldenAngle = 2.39996323;
      const frac = subCount <= 1 ? 0.5 : gIdx / (subCount - 1);
      const theta = gIdx * goldenAngle + deterministicHash01(subId) * 0.65;
      const radial = 185 + frac * 145;
      const elev = (frac - 0.5) * 210 + (deterministicHash01(`${subId}:y`) - 0.5) * 58;

      const galOffset: Vec3 = {
        x:
          clusterBasis.u.x * Math.cos(theta) * radial +
          clusterBasis.v.x * Math.sin(theta) * radial +
          clusterBasis.n.x * elev,
        y:
          clusterBasis.u.y * Math.cos(theta) * radial +
          clusterBasis.v.y * Math.sin(theta) * radial +
          clusterBasis.n.y * elev,
        z:
          clusterBasis.u.z * Math.cos(theta) * radial +
          clusterBasis.v.z * Math.sin(theta) * radial +
          clusterBasis.n.z * elev,
      };
      const galaxyPos = vec3Add(clusterPos, galOffset);
      const galaxyOutward = vec3Normalize(vec3Sub(galaxyPos, clusterPos));
      const galaxyBasis = buildLocalOrthonormalBasis(`galaxy:${subId}`, galaxyOutward);

      const lessonIds = baseSub.lessonIds;
      const starCount = lessonIds.length;

      const galaxyNode: CosmicGalaxyNode = {
        id: subId,
        subjectId,
        number: baseSub.number,
        shortLabel: baseSub.shortLabel,
        cleanTitle: baseSub.cleanTitle,
        summary: baseSub.summary,
        accentHex: theme.accentHex,
        secondaryHex: theme.secondaryHex,
        position: galaxyPos,
        discNormal: galaxyBasis.n,
        radius: 122,
        starIds: [...lessonIds],
        crossBridgeCount: baseSub.crossBridgeCount,
        connectedSubjectIds: [...baseSub.connectedSubjectIds],
      };
      galaxies.push(galaxyNode);
      galaxyById[subId] = galaxyNode;

      // Arrange the 5–10 Lesson Stars inside this Subtopic Galaxy in a well-spaced 3D
      // curved constellation nursery so when the camera glides to the galaxy's viewing
      // perch, all star cards spread cleanly across 3D depth & elevation without overlap!
      const galaxyBridges = bridgesByGalaxy.get(subId) ?? [];
      lessonIds.forEach((lessonId, sIdx) => {
        const lesson = getLessonById(lessonId);
        if (!lesson) return;

        const centered = starCount <= 1 ? 0 : sIdx / (starCount - 1) - 0.5;
        const row = sIdx % 2 === 0 ? 1 : -1;
        const spanAngle = centered * 1.62; // ~93° curved 3D constellation arc
        const arcRadius = 96 + (sIdx % 3) * 16;
        const lateral = Math.sin(spanAngle) * arcRadius;
        const depthCurve = (1 - Math.cos(spanAngle)) * -52 + (sIdx % 3 - 1) * 18;
        const vertical =
          row * (26 + Math.abs(centered) * 18) +
          (deterministicHash01(`${lessonId}:v`) - 0.5) * 12;

        const localOffset: Vec3 = {
          x:
            galaxyBasis.u.x * lateral +
            galaxyBasis.v.x * vertical +
            galaxyBasis.n.x * depthCurve,
          y:
            galaxyBasis.u.y * lateral +
            galaxyBasis.v.y * vertical +
            galaxyBasis.n.y * depthCurve,
          z:
            galaxyBasis.u.z * lateral +
            galaxyBasis.v.z * vertical +
            galaxyBasis.n.z * depthCurve,
        };
        const starPos = vec3Add(galaxyPos, localOffset);

        const direct = directBridgesByLesson.get(lessonId) ?? [];
        const sortedDirect = [...direct].sort(
          (a, b) => Number(Boolean(b.isCuratedHighlight)) - Number(Boolean(a.isCuratedHighlight))
        );
        const fallbackBridge =
          galaxyBridges.length > 0
            ? galaxyBridges[sIdx % galaxyBridges.length]
            : null;
        const effectiveBridges =
          sortedDirect.length > 0
            ? sortedDirect
            : fallbackBridge
              ? [fallbackBridge]
              : [];

        const starNode: CosmicStarNode = {
          id: lessonId,
          lesson,
          subjectId,
          galaxyId: subId,
          galaxyShortLabel: baseSub.shortLabel,
          indexInGalaxy: sIdx,
          totalInGalaxy: starCount,
          accentHex: theme.accentHex,
          secondaryHex: theme.secondaryHex,
          position: starPos,
          localOffset,
          bridgeIds: effectiveBridges.map((b) => b.id),
          primaryBridgeId: effectiveBridges[0]?.id ?? null,
        };
        stars.push(starNode);
        starById[lessonId] = starNode;
      });
    });
  }

  // Build bowed 3D Great Gossamer Streams between Discipline Galaxy Clusters
  const clusterStreams: GossamerStreamSpec[] = graph.disciplineBundles.map((bundle, idx) => {
    const cA = clusterById[bundle.subjectA];
    const cB = clusterById[bundle.subjectB];
    const mid = vec3Scale(vec3Add(cA.position, cB.position), 0.5);
    const chord = vec3Sub(cB.position, cA.position);
    const chordLen = vec3Length(chord) || 1;
    // Bow gently away from exact origin so flying near the center is surrounded by sweeping cosmic arches
    const archDir = vec3Normalize({
      x: mid.x + (idx % 2 === 0 ? 140 : -140),
      y: mid.y + (idx % 3 - 1) * 160,
      z: mid.z + 90,
    });
    const ctrlPos = vec3Add(mid, vec3Scale(archDir, clamp(chordLen * 0.16, 110, 290)));

    return {
      id: bundle.id,
      tier: 'cluster',
      fromPos: cA.position,
      ctrlPos,
      toPos: cB.position,
      subjectA: bundle.subjectA,
      subjectB: bundle.subjectB,
      colorA: cA.accentHex,
      colorB: cB.accentHex,
      ribbonHalfWidth: 16 + bundle.strength * 22,
      strandCount: bundle.strandCount,
      pulseSpeedHz: bundle.pulseFrequencyHz,
      featuredBridgeId: bundle.featuredBridgeId,
      bridgeIds: bundle.bridgeIds,
    };
  });

  // Build mid-scale Branching Nebula Ribbons between connected Subtopic Galaxies
  const galaxyStreams: GossamerStreamSpec[] = graph.subtopicBundles
    .map((sb, idx): GossamerStreamSpec | null => {
      const gA = galaxyById[sb.subtopicA];
      const gB = galaxyById[sb.subtopicB];
      if (!gA || !gB) return null;
      const mid = vec3Scale(vec3Add(gA.position, gB.position), 0.5);
      const chordLen = vec3Distance(gA.position, gB.position) || 1;
      const bowVec = vec3Normalize(
        vec3Add(gA.discNormal, {
          x: (idx % 2 === 0 ? 0.35 : -0.35),
          y: 0.42,
          z: -0.25,
        })
      );
      const ctrlPos = vec3Add(mid, vec3Scale(bowVec, clamp(chordLen * 0.14, 55, 195)));
      return {
        id: sb.id,
        tier: 'galaxy',
        fromPos: gA.position,
        ctrlPos,
        toPos: gB.position,
        subjectA: sb.subjectA,
        subjectB: sb.subjectB,
        galaxyA: gA.id,
        galaxyB: gB.id,
        colorA: gA.accentHex,
        colorB: gB.accentHex,
        ribbonHalfWidth: 6.5 + Math.min(4, sb.bridgeIds.length) * 1.8,
        strandCount: clamp(1 + sb.bridgeIds.length, 2, 4),
        pulseSpeedHz: 0.28 + (idx % 5) * 0.05,
        featuredBridgeId: sb.featuredBridgeId,
        bridgeIds: sb.bridgeIds,
      };
    })
    .filter((x): x is GossamerStreamSpec => x !== null);

  cachedUniverseLayout = {
    graph,
    clusters,
    clusterById,
    galaxies,
    galaxyById,
    stars,
    starById,
    clusterStreams,
    galaxyStreams,
  };
  return cachedUniverseLayout;
}

// ── 6-DOF Free-Flight 3D Camera & Autopilot Spline Kinematics ────────────────

export const COSMIC_WORLD_MAX_RADIUS = 2450;
export const COSMIC_BASE_FOV_DEG = 56;
export const COSMIC_MAX_PITCH_RAD = 1.26; // ±72° look up/down freedom

export interface CosmicAutopilotPlan {
  active: boolean;
  kind: 'overview' | 'cluster' | 'galaxy' | 'star' | 'strand-ride';
  startPos: Vec3;
  ctrlPos: Vec3;
  endPos: Vec3;
  lookTargetEnd: Vec3;
  startYaw: number;
  startPitch: number;
  endYaw: number;
  endPitch: number;
  elapsedSec: number;
  durationSec: number;
  targetSubjectId?: SubjectId | null;
  targetGalaxyId?: string | null;
  targetStarId?: string | null;
  bridgeId?: string | null;
}

export interface CosmicFlightCameraState {
  pos: Vec3;
  yaw: number;
  pitch: number;
  targetYaw: number;
  targetPitch: number;
  bankRoll: number;
  fovDeg: number;
  velocity: Vec3;
  yawVel: number;
  pitchVel: number;
  autopilot: CosmicAutopilotPlan | null;
}

export interface CosmicKeyboardInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  boost: boolean;
}

/**
 * Computes yaw and pitch (in Three.js right-handed space where yaw=0, pitch=0 looks along -Z)
 * from `eye` toward `target`.
 */
export function computeLookAnglesFromEyeToTarget(
  eye: Vec3,
  target: Vec3,
  referenceYaw = 0
): { yaw: number; pitch: number } {
  const dir = vec3Normalize(vec3Sub(target, eye));
  // Forward vector in Three.js YXZ Euler(pitch, yaw, roll) is:
  // fx = -sin(yaw)*cos(pitch), fy = sin(pitch), fz = -cos(yaw)*cos(pitch)
  const pitch = clamp(Math.asin(clamp(dir.y, -1, 1)), -COSMIC_MAX_PITCH_RAD, COSMIC_MAX_PITCH_RAD);
  let rawYaw = Math.atan2(-dir.x, -dir.z);
  // Unwrap relative to referenceYaw so camera never spins 350° the long way around!
  while (rawYaw - referenceYaw > Math.PI) rawYaw -= Math.PI * 2;
  while (rawYaw - referenceYaw < -Math.PI) rawYaw += Math.PI * 2;
  return { yaw: rawYaw, pitch };
}

/**
 * Returns the camera's unit forward, right, and up basis vectors matching Three.js
 * `Euler(pitch, yaw, bankRoll, 'YXZ')`.
 */
export function getCosmicCameraBasis(cam: Pick<CosmicFlightCameraState, 'yaw' | 'pitch' | 'bankRoll'>): {
  forward: Vec3;
  right: Vec3;
  up: Vec3;
} {
  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const cy = Math.cos(cam.yaw);
  const sy = Math.sin(cam.yaw);

  const forward: Vec3 = {
    x: -sy * cp,
    y: sp,
    z: -cy * cp,
  };
  const rightUnrolled: Vec3 = {
    x: cy,
    y: 0,
    z: -sy,
  };
  const upUnrolled = vec3Normalize(vec3Cross(rightUnrolled, forward));

  const cr = Math.cos(cam.bankRoll);
  const sr = Math.sin(cam.bankRoll);
  const right: Vec3 = {
    x: rightUnrolled.x * cr + upUnrolled.x * sr,
    y: rightUnrolled.y * cr + upUnrolled.y * sr,
    z: rightUnrolled.z * cr + upUnrolled.z * sr,
  };
  const up: Vec3 = {
    x: upUnrolled.x * cr - rightUnrolled.x * sr,
    y: upUnrolled.y * cr - rightUnrolled.y * sr,
    z: upUnrolled.z * cr - rightUnrolled.z * sr,
  };
  return { forward, right, up };
}

/**
 * Computes an ideal camera vantage perch facing a galaxy's curved 3D star constellation
 * so all 5–10 blooming 3D monolith cards appear right in front of the learner without clipping.
 */
export function computeGalaxyVantagePose(
  galaxy: CosmicGalaxyNode,
  referenceYaw = 0,
  isCompactViewport = false
): { pos: Vec3; lookAt: Vec3; yaw: number; pitch: number } {
  const standOff = isCompactViewport ? 255 : 212;
  const pos = vec3Add(
    galaxy.position,
    vec3Add(vec3Scale(galaxy.discNormal, standOff), { x: 0, y: 12, z: 0 })
  );
  const angles = computeLookAnglesFromEyeToTarget(pos, galaxy.position, referenceYaw);
  return { pos, lookAt: galaxy.position, ...angles };
}

export function computeClusterVantagePose(
  cluster: CosmicClusterNode,
  referenceYaw = 0,
  isCompactViewport = false
): { pos: Vec3; lookAt: Vec3; yaw: number; pitch: number } {
  // Approach along the vector from origin toward the cluster, stopping ~600 units before it
  const fromOrigin = vec3Normalize(cluster.position);
  const standOff = isCompactViewport ? 690 : 570;
  const pos = vec3Add(
    vec3Sub(cluster.position, vec3Scale(fromOrigin, standOff)),
    { x: 0, y: 48, z: 0 }
  );
  const angles = computeLookAnglesFromEyeToTarget(pos, cluster.position, referenceYaw);
  return { pos, lookAt: cluster.position, ...angles };
}

export function computeStarVantagePose(
  star: CosmicStarNode,
  galaxy: CosmicGalaxyNode,
  referenceYaw = 0,
  isCompactViewport = false
): { pos: Vec3; lookAt: Vec3; yaw: number; pitch: number } {
  const standOff = isCompactViewport ? 186 : 154;
  const pos = vec3Add(star.position, vec3Scale(galaxy.discNormal, standOff));
  const angles = computeLookAnglesFromEyeToTarget(pos, star.position, referenceYaw);
  return { pos, lookAt: star.position, ...angles };
}

export function computeSuperclusterOverviewPose(referenceYaw = 0): {
  pos: Vec3;
  lookAt: Vec3;
  yaw: number;
  pitch: number;
} {
  // Spawn slightly elevated and pulled back so Physics, Math, EE, and Chemistry sweep
  // across the initial panoramic vista while CS, CE, Biology, and Big History surround 360°!
  const pos: Vec3 = { x: 0, y: 92, z: 610 };
  const lookAt: Vec3 = { x: 8, y: 46, z: -860 };
  const angles = computeLookAnglesFromEyeToTarget(pos, lookAt, referenceYaw);
  return { pos, lookAt, ...angles };
}

export function createCosmicFlightCamera(
  layout: CosmicUniverseLayout,
  options?: {
    initialSubjectId?: SubjectId | null;
    initialSubtopicId?: string | null;
    isCompactViewport?: boolean;
  }
): CosmicFlightCameraState {
  const compact = Boolean(options?.isCompactViewport);
  let initial = computeSuperclusterOverviewPose(0);

  if (options?.initialSubtopicId && layout.galaxyById[options.initialSubtopicId]) {
    initial = computeGalaxyVantagePose(
      layout.galaxyById[options.initialSubtopicId],
      0,
      compact
    );
  } else if (options?.initialSubjectId && layout.clusterById[options.initialSubjectId]) {
    initial = computeClusterVantagePose(
      layout.clusterById[options.initialSubjectId],
      0,
      compact
    );
  }

  return {
    pos: { ...initial.pos },
    yaw: initial.yaw,
    pitch: initial.pitch,
    targetYaw: initial.yaw,
    targetPitch: initial.pitch,
    bankRoll: 0,
    fovDeg: COSMIC_BASE_FOV_DEG,
    velocity: { x: 0, y: 0, z: 0 },
    yawVel: 0,
    pitchVel: 0,
    autopilot: null,
  };
}

export function cancelAutopilotOnManualInput(cam: CosmicFlightCameraState): void {
  if (cam.autopilot) {
    cam.autopilot = null;
    cam.targetYaw = cam.yaw;
    cam.targetPitch = cam.pitch;
  }
}

export function applyCosmicLookDrag(
  cam: CosmicFlightCameraState,
  deltaPxX: number,
  deltaPxY: number,
  viewportMinDim: number,
  dtSec = 0.016
): void {
  cancelAutopilotOnManualInput(cam);
  const sensitivity = 2.15 / Math.max(320, viewportMinDim);
  const dYaw = -deltaPxX * sensitivity;
  const dPitch = -deltaPxY * sensitivity;
  cam.targetYaw += dYaw;
  cam.targetPitch = clamp(
    cam.targetPitch + dPitch,
    -COSMIC_MAX_PITCH_RAD,
    COSMIC_MAX_PITCH_RAD
  );
  const invDt = 1 / clamp(dtSec, 0.008, 0.08);
  cam.yawVel = clamp(dYaw * invDt * 0.24, -2.4, 2.4);
  cam.pitchVel = clamp(dPitch * invDt * 0.24, -1.8, 1.8);
}

/**
 * Applies scroll-wheel or two-finger pinch depth thrust along the camera's live 3D gaze vector,
 * scaling speed smoothly with proximity to the nearest galaxy so deep-space travel is brisk
 * and star-card inspection is butter-smooth.
 */
export function applyCosmicDepthThrust(
  cam: CosmicFlightCameraState,
  thrustUnits: number,
  nearestGalaxyDist: number
): void {
  cancelAutopilotOnManualInput(cam);
  const { forward } = getCosmicCameraBasis(cam);
  const proximityScale = clamp(nearestGalaxyDist / 420, 0.28, 2.15);
  const impulse = thrustUnits * proximityScale;
  cam.velocity.x = clamp(cam.velocity.x + forward.x * impulse, -1350, 1350);
  cam.velocity.y = clamp(cam.velocity.y + forward.y * impulse, -1350, 1350);
  cam.velocity.z = clamp(cam.velocity.z + forward.z * impulse, -1350, 1350);
}

export function engageCosmicAutopilot(
  cam: CosmicFlightCameraState,
  destination: {
    kind: CosmicAutopilotPlan['kind'];
    endPos: Vec3;
    lookTargetEnd: Vec3;
    ctrlPos?: Vec3;
    durationSec?: number;
    targetSubjectId?: SubjectId | null;
    targetGalaxyId?: string | null;
    targetStarId?: string | null;
    bridgeId?: string | null;
  },
  reducedMotion = false
): void {
  const endAngles = computeLookAnglesFromEyeToTarget(
    destination.endPos,
    destination.lookTargetEnd,
    cam.yaw
  );

  if (reducedMotion) {
    cam.autopilot = null;
    cam.pos = { ...destination.endPos };
    cam.yaw = endAngles.yaw;
    cam.pitch = endAngles.pitch;
    cam.targetYaw = endAngles.yaw;
    cam.targetPitch = endAngles.pitch;
    cam.velocity = { x: 0, y: 0, z: 0 };
    cam.yawVel = 0;
    cam.pitchVel = 0;
    cam.bankRoll = 0;
    return;
  }

  const dist = vec3Distance(cam.pos, destination.endPos);
  const mid = vec3Scale(vec3Add(cam.pos, destination.endPos), 0.5);
  const defaultCtrl = vec3Add(mid, { x: 0, y: clamp(dist * 0.09, 16, 120), z: 0 });
  const durationSec =
    destination.durationSec ??
    clamp(0.85 + dist / 1450, 0.9, destination.kind === 'strand-ride' ? 1.95 : 1.65);

  cam.velocity = { x: 0, y: 0, z: 0 };
  cam.yawVel = 0;
  cam.pitchVel = 0;
  cam.autopilot = {
    active: true,
    kind: destination.kind,
    startPos: { ...cam.pos },
    ctrlPos: destination.ctrlPos ? { ...destination.ctrlPos } : defaultCtrl,
    endPos: { ...destination.endPos },
    lookTargetEnd: { ...destination.lookTargetEnd },
    startYaw: cam.yaw,
    startPitch: cam.pitch,
    endYaw: endAngles.yaw,
    endPitch: endAngles.pitch,
    elapsedSec: 0,
    durationSec,
    targetSubjectId: destination.targetSubjectId ?? null,
    targetGalaxyId: destination.targetGalaxyId ?? null,
    targetStarId: destination.targetStarId ?? null,
    bridgeId: destination.bridgeId ?? null,
  };
}

/**
 * Engages a curved 3D flight along a gossamer light strand straight from the current
 * position into the destination cousin galaxy's vantage perch!
 */
export function engageStrandRideAutopilot(
  cam: CosmicFlightCameraState,
  layout: CosmicUniverseLayout,
  bridge: ConceptBridgeEdge,
  currentSubjectId: SubjectId | null,
  currentGalaxyId: string | null,
  isCompactViewport = false,
  reducedMotion = false
): { destinationGalaxy: CosmicGalaxyNode; destinationStarId: string } | null {
  const fromSource =
    (currentGalaxyId && bridge.sourceSubtopicId === currentGalaxyId) ||
    (!currentGalaxyId && currentSubjectId && bridge.sourceSubjectId === currentSubjectId);

  const destGalaxyId = fromSource ? bridge.targetSubtopicId : bridge.sourceSubtopicId;
  const destStarId = fromSource ? bridge.targetLessonId : bridge.sourceLessonId;
  const destGalaxy = layout.galaxyById[destGalaxyId];
  if (!destGalaxy) return null;

  const destStar = layout.starById[destStarId];
  const pose = destStar
    ? computeStarVantagePose(destStar, destGalaxy, cam.yaw, isCompactViewport)
    : computeGalaxyVantagePose(destGalaxy, cam.yaw, isCompactViewport);

  // Bow the flight spline gracefully along the cross-disciplinary gossamer arch
  const mid = vec3Scale(vec3Add(cam.pos, pose.pos), 0.5);
  const dist = vec3Distance(cam.pos, pose.pos);
  const archCtrl: Vec3 = {
    x: mid.x * 1.12,
    y: mid.y + clamp(dist * 0.16, 48, 210),
    z: mid.z * 1.08,
  };

  engageCosmicAutopilot(
    cam,
    {
      kind: 'strand-ride',
      endPos: pose.pos,
      lookTargetEnd: pose.lookAt,
      ctrlPos: archCtrl,
      durationSec: clamp(1.25 + dist / 1550, 1.25, 2.05),
      targetSubjectId: destGalaxy.subjectId,
      targetGalaxyId: destGalaxy.id,
      targetStarId: destStar?.id ?? null,
      bridgeId: bridge.id,
    },
    reducedMotion
  );

  return { destinationGalaxy: destGalaxy, destinationStarId: destStarId };
}

function easeInOutCubicSmooth(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Advances the 6-DOF 3D flight camera by `dtSec` with silky exponential damping,
 * velocity-coupled Arctic tern bank roll, subtle speed-coupled FOV widening, and
 * soft spherical world boundary containment.
 */
export function stepCosmicFlightCamera(
  cam: CosmicFlightCameraState,
  dtSec: number,
  options?: {
    keys?: CosmicKeyboardInputState;
    isPointerDragging?: boolean;
    nearestGalaxyDist?: number;
    reducedMotion?: boolean;
  }
): { speed: number; turnRate: number; isMoving: boolean } {
  const totalDt = clamp(dtSec, 0.001, 0.25);
  if (totalDt > 0.048 && !cam.autopilot?.active) {
    const steps = Math.min(6, Math.ceil(totalDt / 0.032));
    const subDt = totalDt / steps;
    let lastRes = { speed: 0, turnRate: 0, isMoving: false };
    for (let i = 0; i < steps; i++) {
      lastRes = stepCosmicFlightCamera(cam, subDt, options);
    }
    return lastRes;
  }
  const dt = totalDt;
  const prevPos = { ...cam.pos };
  const prevYaw = cam.yaw;

  if (cam.autopilot && cam.autopilot.active) {
    const plan = cam.autopilot;
    plan.elapsedSec += dt;
    const rawT = clamp(plan.elapsedSec / Math.max(0.1, plan.durationSec), 0, 1);
    const eased = easeInOutCubicSmooth(rawT);

    const nextPos = evalQuadraticBezier3D(plan.startPos, plan.ctrlPos, plan.endPos, eased);
    cam.velocity = vec3Scale(vec3Sub(nextPos, prevPos), 1 / dt);
    cam.pos = nextPos;

    // Look smoothly along the flight tangent early in strand rides, blending onto the final target
    if (plan.kind === 'strand-ride' && rawT < 0.72) {
      const lookAheadT = clamp(eased + 0.14, 0, 1);
      const aheadPt = evalQuadraticBezier3D(
        plan.startPos,
        plan.ctrlPos,
        plan.endPos,
        lookAheadT
      );
      const tangentAngles = computeLookAnglesFromEyeToTarget(cam.pos, aheadPt, cam.yaw);
      const blendToEnd = smoothstep(0.32, 0.72, rawT);
      const desiredYaw = lerp(tangentAngles.yaw, plan.endYaw, blendToEnd);
      const desiredPitch = lerp(tangentAngles.pitch, plan.endPitch, blendToEnd);
      cam.yaw = damp(cam.yaw, desiredYaw, 8.5, dt);
      cam.pitch = damp(cam.pitch, desiredPitch, 8.5, dt);
    } else {
      cam.yaw = lerp(plan.startYaw, plan.endYaw, eased);
      cam.pitch = lerp(plan.startPitch, plan.endPitch, eased);
    }

    cam.targetYaw = cam.yaw;
    cam.targetPitch = cam.pitch;

    if (rawT >= 1) {
      cam.pos = { ...plan.endPos };
      cam.yaw = plan.endYaw;
      cam.pitch = plan.endPitch;
      cam.targetYaw = plan.endYaw;
      cam.targetPitch = plan.endPitch;
      cam.velocity = { x: 0, y: 0, z: 0 };
      cam.autopilot = null;
    }
  } else {
    // 1. Keyboard WASD / Arrow 6-DOF flight thrust
    const keys = options?.keys;
    if (keys) {
      const fwdAxis = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0);
      const strafeAxis = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      const vertAxis = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);

      if (fwdAxis !== 0 || strafeAxis !== 0 || vertAxis !== 0) {
        const { forward, right, up } = getCosmicCameraBasis(cam);
        const prox = clamp((options?.nearestGalaxyDist ?? 500) / 400, 0.42, 1.9);
        const accel = (keys.boost ? 2100 : 1250) * prox;
        const wish = vec3Normalize({
          x: forward.x * fwdAxis + right.x * strafeAxis + up.x * vertAxis,
          y: forward.y * fwdAxis + right.y * strafeAxis + up.y * vertAxis,
          z: forward.z * fwdAxis + right.z * strafeAxis + up.z * vertAxis,
        });
        cam.velocity.x += wish.x * accel * dt;
        cam.velocity.y += wish.y * accel * dt;
        cam.velocity.z += wish.z * accel * dt;
      }
    }

    // 2. Angular inertia & smooth damped look
    if (!options?.isPointerDragging) {
      cam.targetYaw += cam.yawVel * dt;
      cam.targetPitch = clamp(
        cam.targetPitch + cam.pitchVel * dt,
        -COSMIC_MAX_PITCH_RAD,
        COSMIC_MAX_PITCH_RAD
      );
      cam.yawVel = damp(cam.yawVel, 0, 6.2, dt);
      cam.pitchVel = damp(cam.pitchVel, 0, 6.2, dt);
    }

    cam.yaw = damp(cam.yaw, cam.targetYaw, 11.5, dt);
    cam.pitch = damp(cam.pitch, cam.targetPitch, 11.5, dt);

    // 3. Linear translation & silky space-drag damping
    cam.pos.x += cam.velocity.x * dt;
    cam.pos.y += cam.velocity.y * dt;
    cam.pos.z += cam.velocity.z * dt;

    cam.velocity.x = damp(cam.velocity.x, 0, 4.8, dt);
    cam.velocity.y = damp(cam.velocity.y, 0, 4.8, dt);
    cam.velocity.z = damp(cam.velocity.z, 0, 4.8, dt);

    // 4. Soft spherical cosmos containment so learners never drift into empty infinity
    const r = vec3Length(cam.pos);
    if (r > COSMIC_WORLD_MAX_RADIUS) {
      const pullScale = COSMIC_WORLD_MAX_RADIUS / r;
      cam.pos.x = damp(cam.pos.x, cam.pos.x * pullScale, 9, dt);
      cam.pos.y = damp(cam.pos.y, cam.pos.y * pullScale, 9, dt);
      cam.pos.z = damp(cam.pos.z, cam.pos.z * pullScale, 9, dt);
    }
  }

  const speed = vec3Distance(cam.pos, prevPos) / dt;
  const turnRate = (cam.yaw - prevYaw) / dt;

  // Gentle Arctic tern bank roll coupled to yaw turn rate & lateral flight
  const targetBank = options?.reducedMotion
    ? 0
    : clamp(-turnRate * 0.14, -0.24, 0.24);
  cam.bankRoll = damp(cam.bankRoll, targetBank, 6.5, dt);

  // Subtle FOV expansion during fast cosmic flight for visceral depth sensation
  const targetFov = options?.reducedMotion
    ? COSMIC_BASE_FOV_DEG
    : COSMIC_BASE_FOV_DEG + clamp(speed / 240, 0, 6.5);
  cam.fovDeg = damp(cam.fovDeg, targetFov, 5.5, dt);

  const isMoving =
    Boolean(cam.autopilot?.active) ||
    speed > 1.8 ||
    Math.abs(turnRate) > 0.008 ||
    Math.abs(cam.bankRoll) > 0.004;

  return { speed, turnRate, isMoving };
}

// ── Continuous 3-Scale Spatial LOD & Active 3D Monolith Card Pool ────────────

export interface CosmicContextSnapshot {
  tier: CosmicScaleTier;
  nearestCluster: CosmicClusterNode;
  nearestClusterDist: number;
  nearestGalaxy: CosmicGalaxyNode;
  nearestGalaxyDist: number;
  nearestStar: CosmicStarNode;
  nearestStarDist: number;
}

/**
 * Continuously determines which Galaxy Cluster, Subtopic Galaxy, and Lesson Star
 * the explorer is closest to / facing in 3D space (zero discrete jumpiness).
 */
export function evaluateCosmicContext(
  layout: CosmicUniverseLayout,
  cam: CosmicFlightCameraState
): CosmicContextSnapshot {
  const { forward } = getCosmicCameraBasis(cam);

  let nearestCluster = layout.clusters[0];
  let bestClusterScore = Infinity;
  let nearestClusterDist = Infinity;
  let nearestClusterFacing = -1;

  for (const c of layout.clusters) {
    const toC = vec3Sub(c.position, cam.pos);
    const d = vec3Length(toC);
    const dir = d > 1e-3 ? vec3Scale(toC, 1 / d) : forward;
    const facing = vec3Dot(forward, dir);
    const facingPenalty = (1 - facing) * 340;
    const score = d + facingPenalty;
    if (score < bestClusterScore) {
      bestClusterScore = score;
      nearestCluster = c;
      nearestClusterDist = d;
      nearestClusterFacing = facing;
    }
  }

  let nearestGalaxy = layout.galaxies[0];
  let bestGalaxyScore = Infinity;
  let nearestGalaxyDist = Infinity;
  let nearestGalaxyFacing = -1;

  for (const g of layout.galaxies) {
    const toG = vec3Sub(g.position, cam.pos);
    const d = vec3Length(toG);
    const dir = d > 1e-3 ? vec3Scale(toG, 1 / d) : forward;
    const facing = vec3Dot(forward, dir);
    const facingPenalty = (1 - facing) * 165;
    const score = d + facingPenalty;
    if (score < bestGalaxyScore) {
      bestGalaxyScore = score;
      nearestGalaxy = g;
      nearestGalaxyDist = d;
      nearestGalaxyFacing = facing;
    }
  }

  let nearestStar = layout.stars[0];
  let nearestStarDist = Infinity;
  const candidateStars = nearestGalaxy.starIds;
  for (const sid of candidateStars) {
    const s = layout.starById[sid];
    if (!s) continue;
    const d = vec3Distance(cam.pos, s.position);
    if (d < nearestStarDist) {
      nearestStarDist = d;
      nearestStar = s;
    }
  }

  const inGalaxyRange =
    nearestGalaxyDist <= 335 && (nearestGalaxyFacing > 0.18 || nearestGalaxyDist < 185);
  const inClusterRange =
    nearestClusterDist <= 780 && (nearestClusterFacing > 0.22 || nearestClusterDist < 340);

  const tier: CosmicScaleTier = inGalaxyRange
    ? 'galaxy'
    : inClusterRange
      ? 'cluster'
      : 'supercluster';

  return {
    tier,
    nearestCluster,
    nearestClusterDist,
    nearestGalaxy,
    nearestGalaxyDist,
    nearestStar,
    nearestStarDist,
  };
}

/**
 * Smooth continuous bloom alpha [0..1] for how fully a star has morphed from a
 * sparkling WebGL star jewel into a full 3D Glass-Stone Monolith Card.
 */
export function computeStarMonolithBloom(distToCamera: number): number {
  // 0 beyond 395 units -> smoothly blooms to 1 by 250 units; fades softly only if < 36 units (clipping guard)
  const farBloom = 1 - smoothstep(250, 395, distToCamera);
  const nearGuard = smoothstep(26, 52, distToCamera);
  return Number((farBloom * nearGuard).toFixed(4));
}

export function computeClusterAnchorAlpha(distToCamera: number): number {
  // Visible across deep space, parting smoothly as you fly inside the cluster (< 420 units)
  return Number((smoothstep(240, 440, distToCamera) * (1 - smoothstep(2250, 3100, distToCamera))).toFixed(4));
}

export function computeGalaxyAnchorAlpha(distToCamera: number): number {
  // Emerges as you approach a cluster (< 1280 units), yields gracefully (< 235 units) once its 3D Star Cards bloom
  const emerge = 1 - smoothstep(820, 1320, distToCamera);
  const yieldToCards = smoothstep(155, 255, distToCamera);
  return Number((emerge * yieldToCards).toFixed(4));
}

export interface Projected3DScreenPoint {
  sx: number;
  sy: number;
  ndcX: number;
  ndcY: number;
  depthZ: number;
  perspectiveScale: number;
  inFront: boolean;
  inViewport: boolean;
}

/**
 * Exact right-handed perspective projection matching Three.js `PerspectiveCamera(fovDeg, w/h)`
 * with `Euler(pitch, yaw, bankRoll, 'YXZ')` so 3D Monolith DOM cards lock sub-pixel
 * onto their WebGL star cores and outgoing gossamer tendrils!
 */
export function projectCosmicPointToScreen(
  worldPos: Vec3,
  cam: CosmicFlightCameraState,
  viewportW: number,
  viewportH: number
): Projected3DScreenPoint {
  const { forward, right, up } = getCosmicCameraBasis(cam);
  const rel = vec3Sub(worldPos, cam.pos);

  const camX = vec3Dot(rel, right);
  const camY = vec3Dot(rel, up);
  const depthZ = vec3Dot(rel, forward); // positive in front of camera

  const fovRad = (cam.fovDeg * Math.PI) / 180;
  const focalPx = (viewportH * 0.5) / Math.tan(fovRad * 0.5);

  if (depthZ <= 8) {
    return {
      sx: viewportW * 0.5,
      sy: viewportH * 0.5,
      ndcX: 0,
      ndcY: 0,
      depthZ,
      perspectiveScale: 0.01,
      inFront: false,
      inViewport: false,
    };
  }

  const sx = viewportW * 0.5 + (camX / depthZ) * focalPx;
  const sy = viewportH * 0.5 - (camY / depthZ) * focalPx;
  const ndcX = (sx / Math.max(1, viewportW)) * 2 - 1;
  const ndcY = 1 - (sy / Math.max(1, viewportH)) * 2;
  const perspectiveScale = focalPx / depthZ;
  const inViewport = ndcX >= -1.28 && ndcX <= 1.28 && ndcY >= -1.28 && ndcY <= 1.28;

  return {
    sx,
    sy,
    ndcX,
    ndcY,
    depthZ,
    perspectiveScale,
    inFront: true,
    inViewport,
  };
}

export interface OffscreenClusterBeacon {
  subjectId: SubjectId;
  shortName: string;
  accentHex: string;
  edgeX: number;
  edgeY: number;
  angleRad: number;
  distance: number;
  intensity: number;
}

/**
 * Computes soft screen-perimeter glow beacons for any of the 8 Discipline Galaxy Clusters
 * currently outside the camera's field of view (including behind, above, or below you),
 * giving effortless 360° spatial awareness with zero HUD clutter.
 */
export function computeOffscreenClusterBeacons(
  layout: CosmicUniverseLayout,
  cam: CosmicFlightCameraState,
  viewportW: number,
  viewportH: number,
  safeInset?: { top: number; bottom: number; left: number; right: number }
): OffscreenClusterBeacon[] {
  const { right, up } = getCosmicCameraBasis(cam);
  const minX = safeInset ? safeInset.left : 34;
  const maxX = safeInset ? safeInset.right : Math.max(80, viewportW - 34);
  const minY = safeInset ? safeInset.top : 64;
  const maxY = safeInset ? safeInset.bottom : Math.max(100, viewportH - 64);

  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const halfW = Math.max(50, (maxX - minX) * 0.5);
  const halfH = Math.max(50, (maxY - minY) * 0.5);

  const beacons: OffscreenClusterBeacon[] = [];

  for (const cluster of layout.clusters) {
    const proj = projectCosmicPointToScreen(cluster.position, cam, viewportW, viewportH);
    const clearlyOnScreen =
      proj.inFront &&
      proj.sx >= minX &&
      proj.sx <= maxX &&
      proj.sy >= minY &&
      proj.sy <= maxY;

    if (clearlyOnScreen) continue;

    const rel = vec3Sub(cluster.position, cam.pos);
    const dist = vec3Length(rel);
    const vx = vec3Dot(rel, right);
    const vy = -vec3Dot(rel, up); // screen +Y is down

    let dirX = vx;
    let dirY = vy;
    const len2D = Math.hypot(dirX, dirY);
    if (len2D < 1e-3) {
      dirX = 1;
      dirY = 0;
    } else {
      dirX /= len2D;
      dirY /= len2D;
    }

    // Intersect ray from safe-viewport center along (dirX, dirY) with inset safe rectangle
    const tx = Math.abs(dirX) > 1e-4 ? halfW / Math.abs(dirX) : Infinity;
    const ty = Math.abs(dirY) > 1e-4 ? halfH / Math.abs(dirY) : Infinity;
    const t = Math.min(tx, ty);

    const edgeX = clamp(cx + dirX * t, minX, maxX);
    const edgeY = clamp(cy + dirY * t, minY, maxY);
    const angleRad = Math.atan2(dirY, dirX);
    const intensity = clamp(1.15 - dist / 2800, 0.36, 0.95);

    beacons.push({
      subjectId: cluster.subjectId,
      shortName: cluster.shortName,
      accentHex: cluster.accentHex,
      edgeX,
      edgeY,
      angleRad,
      distance: dist,
      intensity,
    });
  }

  return beacons;
}

// ── Odie First-Person Cosmic Flight Wing Rig Kinematics ──────────────────────

export interface OdieCosmicWingState {
  alpha: number;
  bankRad: number;
  flapOffset: number;
  tuckProgress: number;
  slipstreamAlpha: number;
  flapPhaseRad: number;
}

export function createOdieCosmicWingState(): OdieCosmicWingState {
  return {
    alpha: 0,
    bankRad: 0,
    flapOffset: 0,
    tuckProgress: 1,
    slipstreamAlpha: 0,
    flapPhaseRad: 0,
  };
}

/**
 * Advances Odie's first-person peripheral Arctic tern wingtips:
 *   • Spreads gracefully into lower peripheral view when soaring through space or riding a strand
 *   • Banks asymmetrically into 3D turns & gives gentle propulsive wingbeats on boost/launch
 *   • Smoothly tucks downward out of sight (`alpha -> 0`) when settled near 3D cards so card
 *     manipulation has 100% unobstructed viewport clarity.
 */
export function stepOdieCosmicWings(
  wings: OdieCosmicWingState,
  dtSec: number,
  flight: {
    speed: number;
    turnRate: number;
    bankRoll: number;
    isAutopilot: boolean;
    isStrandRide: boolean;
    isInspectingCard: boolean;
    reducedMotion: boolean;
  }
): void {
  const dt = clamp(dtSec, 0.001, 0.064);
  if (flight.reducedMotion) {
    wings.alpha = 0;
    wings.tuckProgress = 1;
    wings.slipstreamAlpha = 0;
    wings.bankRad = 0;
    wings.flapOffset = 0;
    return;
  }

  const motionEnergy = clamp(
    flight.speed / 165 + Math.abs(flight.turnRate) * 0.42 + (flight.isAutopilot ? 0.55 : 0),
    0,
    1
  );
  const shouldShow = !flight.isInspectingCard && motionEnergy > 0.09;

  const targetAlpha = shouldShow
    ? clamp(0.32 + motionEnergy * 0.62, 0, flight.isStrandRide ? 0.96 : 0.88)
    : 0;
  const targetTuck = shouldShow ? clamp(1 - motionEnergy * 0.95, 0.04, 0.72) : 1;

  wings.alpha = damp(wings.alpha, targetAlpha, shouldShow ? 7.5 : 6.2, dt);
  wings.tuckProgress = damp(wings.tuckProgress, targetTuck, shouldShow ? 7.5 : 5.8, dt);

  const desiredBank = clamp(
    flight.bankRoll * 1.45 - flight.turnRate * 0.08,
    -0.36,
    0.36
  );
  wings.bankRad = damp(wings.bankRad, desiredBank, 8.2, dt);

  const beatFreqHz = flight.isStrandRide ? 2.15 : 1.15 + motionEnergy * 0.95;
  wings.flapPhaseRad = (wings.flapPhaseRad + dt * beatFreqHz * Math.PI * 2) % (Math.PI * 2);
  const beatAmp = shouldShow ? 0.18 + motionEnergy * (flight.isStrandRide ? 0.68 : 0.44) : 0;
  const rawFlap = Math.sin(wings.flapPhaseRad) * beatAmp;
  wings.flapOffset = damp(wings.flapOffset, rawFlap, 10, dt);

  const targetSlip = shouldShow
    ? clamp((motionEnergy - 0.24) * 1.15, 0, flight.isStrandRide ? 0.88 : 0.62)
    : 0;
  wings.slipstreamAlpha = damp(wings.slipstreamAlpha, targetSlip, 6.5, dt);
}
