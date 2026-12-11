/**
 * Omni-Directional 3D Cosmic Universe Layout, Concave Full-Universe Panorama Framing,
 * Reversible Zoom-In / Fly-Out Perspective Trajectory, Curved 3D Spatial Room Card Arcs,
 * Soft 3D Flight Reticle Target Solver, and First-Person Odie Wing Rig Math.
 *
 * Pure TypeScript module (zero DOM / WebGL / binary image imports) so every spatial
 * invariant, smooth LOD transition, reversible depth scrub, and 6-DOF flight step is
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
export type GalaxyMorphologyKind = 'grand-spiral' | 'barred-spiral' | 'flocculent-disc';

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
  /** Varied 3D physical disc normal for JWST face-on, inclined, and edge-on spiral orientation. */
  discNormal: Vec3;
  /** Upright camera approach vector so the Curved 3D Spatial Room card arc always stands upright. */
  approachNormal: Vec3;
  /** Horizontal right tangent for the Curved 3D Spatial Room card arc inside this galaxy. */
  galleryRight: Vec3;
  /** Vertical up tangent for the Curved 3D Spatial Room card arc inside this galaxy. */
  galleryUp: Vec3;
  /** Astronomical morphology preset for JWST golden-core + dark-dust-lane rendering. */
  morphology: GalaxyMorphologyKind;
  /** Disc tilt angle [0..1] (0 = face-on spiral, 1 = dramatic edge-on dust-lane disc). */
  inclination01: number;
  radius: number;
  starIds: string[];
  /** Ordered 3D positions along the Curved Spatial Room Arc for the warm golden sequence path. */
  goldenSequencePoints: Vec3[];
  crossBridgeCount: number;
  connectedSubjectIds: SubjectId[];
  connectedGalaxyIds: string[];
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
  /** Yaw angle (radians) along the galaxy's curved 3D Spatial Room gallery arc. */
  arcAngleRad: number;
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
  sharedPrincipleTitle: string;
  bridgeIds: string[];
}

export type CosmicLayoutOrientation = 'landscape' | 'portrait';

export function resolveCosmicLayoutOrientation(
  viewportAspect: number
): CosmicLayoutOrientation {
  return (viewportAspect || 1.6) < 0.95 ? 'portrait' : 'landscape';
}

export interface CosmicUniverseLayout {
  orientation: CosmicLayoutOrientation;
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

// ── Expansive Widescreen 3D Cosmic Bowl Coordinates (Desktop & Landscape) ────
// Generously spaced across a 3,100-unit X-span, 1,300-unit Y-span, and 2,300-unit Z-span
// so every Discipline Cluster and all 60 Subtopic Galaxies breathe in open dark space
// with zero crowding or overlapping spiral discs, while framing 100% in the starting vista.
const CLUSTER_3D_COORDS_LANDSCAPE: Record<SubjectId, Vec3> = {
  physics: { x: -670, y: 710, z: -1410 },
  math: { x: 685, y: 725, z: -1370 },
  ee: { x: -1535, y: 205, z: -550 },
  chemistry: { x: 1550, y: 190, z: -510 },
  ce: { x: -1330, y: -260, z: 245 },
  cs: { x: 1350, y: -240, z: 275 },
  bighistory: { x: -585, y: -560, z: 875 },
  biology: { x: 605, y: -545, z: 890 },
};

// ── Vertical 3D Cosmic Cascade Coordinates (Mobile Portrait < 0.95 Aspect) ───
// Orients the 8 Discipline Galaxy Clusters vertically from top to bottom along a
// 2,070-unit Y-cascade with gentle left-right stagger and concave 3D depth so the
// universe fills tall smartphone screens harmoniously without horizontal squashing.
const CLUSTER_3D_COORDS_PORTRAIT: Record<SubjectId, Vec3> = {
  physics: { x: -205, y: 955, z: -360 },
  math: { x: 215, y: 825, z: -315 },
  ee: { x: -245, y: 375, z: -125 },
  chemistry: { x: 245, y: 245, z: -85 },
  ce: { x: -245, y: -215, z: 95 },
  cs: { x: 245, y: -355, z: 135 },
  bighistory: { x: -205, y: -795, z: 295 },
  biology: { x: 215, y: -925, z: 335 },
};

const MORPHOLOGY_CYCLE: GalaxyMorphologyKind[] = [
  'grand-spiral',
  'barred-spiral',
  'flocculent-disc',
];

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
 * Builds an upright-friendly 3D basis facing roughly toward the overview vantage while
 * preserving authentic 3D spatial spread around each cluster.
 */
function buildClusterSpreadBasis(
  seed: string,
  clusterPos: Vec3,
  overviewEye: Vec3
): {
  u: Vec3;
  v: Vec3;
  n: Vec3;
} {
  const toEye = vec3Normalize(vec3Sub(overviewEye, clusterPos));
  const h1 = (deterministicHash01(`${seed}:cx`) - 0.5) * 0.32;
  const h2 = (deterministicHash01(`${seed}:cy`) - 0.5) * 0.26;
  const n = vec3Normalize({
    x: toEye.x + h1,
    y: toEye.y * 0.62 + h2,
    z: toEye.z,
  });
  const worldUp: Vec3 = { x: 0, y: 1, z: 0 };
  const u = vec3Normalize(vec3Cross(worldUp, n));
  const v = vec3Normalize(vec3Cross(n, u));
  return { u, v, n };
}

/**
 * Computes a varied 3D physical galaxy disc normal so the 60 subtopic galaxies exhibit
 * authentic JWST tilts: face-on grand-design spirals, 45° inclined spirals, and dramatic
 * edge-on dust-lane discs.
 */
function buildVariedGalaxyDiscNormal(
  seed: string,
  approachNormal: Vec3,
  galaxyIndex: number
): { discNormal: Vec3; inclination01: number } {
  const worldUp: Vec3 = { x: 0, y: 1, z: 0 };
  const right = vec3Normalize(vec3Cross(worldUp, approachNormal));
  const up = vec3Normalize(vec3Cross(approachNormal, right));

  // Cycle across face-on (0.14..0.32), inclined (0.45..0.66), and edge-on (0.74..0.86) tilts
  const bucket = galaxyIndex % 5;
  const jitter = deterministicHash01(`${seed}:inc`);
  let tiltRad: number;
  if (bucket === 0 || bucket === 3) {
    tiltRad = (0.16 + jitter * 0.22) * (Math.PI * 0.5); // face-on / gently tilted
  } else if (bucket === 1 || bucket === 4) {
    tiltRad = (0.46 + jitter * 0.20) * (Math.PI * 0.5); // classic 45°-58° Andromeda tilt
  } else {
    tiltRad = (0.74 + jitter * 0.13) * (Math.PI * 0.5); // dramatic edge-on dust-lane galaxy
  }

  const rollAngle = deterministicHash01(`${seed}:roll`) * Math.PI * 2;
  const tiltAxis = vec3Normalize({
    x: right.x * Math.cos(rollAngle) + up.x * Math.sin(rollAngle),
    y: right.y * Math.cos(rollAngle) + up.y * Math.sin(rollAngle),
    z: right.z * Math.cos(rollAngle) + up.z * Math.sin(rollAngle),
  });

  const cosT = Math.cos(tiltRad);
  const sinT = Math.sin(tiltRad);
  const discNormal = vec3Normalize({
    x: approachNormal.x * cosT + tiltAxis.x * sinT,
    y: approachNormal.y * cosT + tiltAxis.y * sinT,
    z: approachNormal.z * cosT + tiltAxis.z * sinT,
  });

  const inclination01 = clamp(1 - Math.abs(vec3Dot(discNormal, approachNormal)), 0, 1);
  return { discNormal, inclination01 };
}

const cachedUniverseLayouts: Partial<
  Record<CosmicLayoutOrientation, CosmicUniverseLayout>
> = {};

/**
 * Deterministically constructs the 3-tier 3D Cosmic Universe:
 *   • 8 Discipline Galaxy Clusters (expansive widescreen 3D bowl on desktop, vertical 3D cascade on mobile portrait)
 *   • 60 Well-Spaced JWST-Tilted Subtopic Galaxies (with guaranteed minimum 3D pairwise separation)
 *   • 424 Lesson Stars arranged in Curved 3D Spatial Room Arcs inside each galaxy
 *   • Two-color braided gossamer bridges with shared-principle titles
 */
export function getCosmicUniverseLayout(
  orientation: CosmicLayoutOrientation = 'landscape'
): CosmicUniverseLayout {
  const cached = cachedUniverseLayouts[orientation];
  if (cached) return cached;

  const graph = getInterdisciplinaryGraph();

  const directBridgesByLesson = new Map<string, ConceptBridgeEdge[]>();
  const bridgesByGalaxy = new Map<string, ConceptBridgeEdge[]>();
  const cousinGalaxiesMap = new Map<string, Set<string>>();

  const registerCousinPair = (gA: string, gB: string) => {
    if (gA === gB) return;
    let setA = cousinGalaxiesMap.get(gA);
    if (!setA) {
      setA = new Set<string>();
      cousinGalaxiesMap.set(gA, setA);
    }
    setA.add(gB);
  };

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

    registerCousinPair(br.sourceSubtopicId, br.targetSubtopicId);
    registerCousinPair(br.targetSubtopicId, br.sourceSubtopicId);
  }

  const isPortrait = orientation === 'portrait';
  const clusterCoordsMap = isPortrait
    ? CLUSTER_3D_COORDS_PORTRAIT
    : CLUSTER_3D_COORDS_LANDSCAPE;
  const overviewAnchor: Vec3 = isPortrait
    ? { x: 64, y: 12, z: 3180 }
    : { x: 0, y: 82, z: 3420 };

  const clusters: CosmicClusterNode[] = [];
  const clusterById = {} as Record<SubjectId, CosmicClusterNode>;
  const galaxies: CosmicGalaxyNode[] = [];
  const galaxyById: Record<string, CosmicGalaxyNode> = {};
  const stars: CosmicStarNode[] = [];
  const starById: Record<string, CosmicStarNode> = {};

  interface PendingGalaxyPlacement {
    subId: string;
    subjectId: SubjectId;
    clusterPos: Vec3;
    pos: Vec3;
    myGlobalIdx: number;
  }

  const pendingGalaxies: PendingGalaxyPlacement[] = [];
  let globalGalaxyIdx = 0;

  for (const baseCluster of graph.clusters) {
    const subjectId = baseCluster.subjectId;
    const theme = SUBJECT_ROOM_THEMES[subjectId];
    const clusterPos = clusterCoordsMap[subjectId];
    const clusterBasis = buildClusterSpreadBasis(
      `cluster:${orientation}:${subjectId}`,
      clusterPos,
      overviewAnchor
    );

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
      radius: isPortrait ? 310 : 490,
      galaxyIds: [...subIds],
      lessonCount: baseCluster.lessonCount,
      crossBridgeCount: baseCluster.crossBridgeCount,
    };
    clusters.push(clusterNode);
    clusterById[subjectId] = clusterNode;

    // Stage 1: Seed 6–9 Subtopic Galaxies in an expansive 3D constellation halo around the cluster core
    subIds.forEach((subId, gIdx) => {
      const baseSub = graph.subtopicById[subId];
      if (!baseSub) return;

      const myGlobalIdx = globalGalaxyIdx++;
      const frac = subCount <= 1 ? 0.5 : gIdx / (subCount - 1);
      const baseAngle =
        (gIdx / subCount) * Math.PI * 2 + deterministicHash01(subId) * 0.34;
      const radial = isPortrait
        ? 192 + (gIdx % 3) * 44 + frac * 50
        : 318 + (gIdx % 3) * 68 + frac * 82;
      const depthWave = isPortrait
        ? (frac - 0.5) * 185 + (deterministicHash01(`${subId}:z`) - 0.5) * 64
        : (frac - 0.5) * 265 + (deterministicHash01(`${subId}:z`) - 0.5) * 88;
      const uScale = isPortrait ? 0.78 : 1.0;
      const vScale = isPortrait ? 0.94 : 0.84;

      const galOffset: Vec3 = {
        x:
          clusterBasis.u.x * Math.cos(baseAngle) * (radial * uScale) +
          clusterBasis.v.x * Math.sin(baseAngle) * (radial * vScale) +
          clusterBasis.n.x * depthWave,
        y:
          clusterBasis.u.y * Math.cos(baseAngle) * (radial * uScale) +
          clusterBasis.v.y * Math.sin(baseAngle) * (radial * vScale) +
          clusterBasis.n.y * depthWave,
        z:
          clusterBasis.u.z * Math.cos(baseAngle) * (radial * uScale) +
          clusterBasis.v.z * Math.sin(baseAngle) * (radial * vScale) +
          clusterBasis.n.z * depthWave,
      };
      pendingGalaxies.push({
        subId,
        subjectId,
        clusterPos,
        pos: vec3Add(clusterPos, galOffset),
        myGlobalIdx,
      });
    });
  }

  // Stage 2: Deterministic 3D pairwise relaxation so zero galaxies ever crowd or overlap!
  const minPairSeparation = isPortrait ? 236 : 342;
  const maxClusterLeash = isPortrait ? 390 : 620;
  const minClusterClearance = isPortrait ? 148 : 235;
  for (let iter = 0; iter < 20; iter++) {
    for (let i = 0; i < pendingGalaxies.length; i++) {
      for (let j = i + 1; j < pendingGalaxies.length; j++) {
        const a = pendingGalaxies[i];
        const b = pendingGalaxies[j];
        const delta = vec3Sub(b.pos, a.pos);
        const dist = vec3Length(delta);
        if (dist < minPairSeparation) {
          const dir =
            dist > 1e-3
              ? vec3Scale(delta, 1 / dist)
              : { x: 0.707, y: 0.5, z: 0.5 };
          const push = (minPairSeparation - dist) * 0.52;
          a.pos = vec3Sub(a.pos, vec3Scale(dir, push));
          b.pos = vec3Add(b.pos, vec3Scale(dir, push));
        }
      }
    }

    for (const pg of pendingGalaxies) {
      const fromCluster = vec3Sub(pg.pos, pg.clusterPos);
      const cDist = vec3Length(fromCluster);
      if (cDist > maxClusterLeash) {
        pg.pos = vec3Add(
          pg.clusterPos,
          vec3Scale(fromCluster, maxClusterLeash / cDist)
        );
      } else if (cDist < minClusterClearance && cDist > 1e-3) {
        pg.pos = vec3Add(
          pg.clusterPos,
          vec3Scale(fromCluster, minClusterClearance / cDist)
        );
      }
      if (isPortrait) {
        pg.pos.x = clamp(pg.pos.x, -445, 455);
        pg.pos.y = clamp(pg.pos.y, -1115, 1135);
      } else {
        pg.pos.x = clamp(pg.pos.x, -2060, 2075);
        pg.pos.y = clamp(pg.pos.y, -1020, 1140);
      }
    }
  }
  // Final exact pairwise separation sweep after bounds clamping
  for (let iter = 0; iter < 8; iter++) {
    for (let i = 0; i < pendingGalaxies.length; i++) {
      for (let j = i + 1; j < pendingGalaxies.length; j++) {
        const a = pendingGalaxies[i];
        const b = pendingGalaxies[j];
        const delta = vec3Sub(b.pos, a.pos);
        const dist = vec3Length(delta);
        if (dist < minPairSeparation) {
          const dir =
            dist > 1e-3
              ? vec3Scale(delta, 1 / dist)
              : { x: 0.707, y: 0.5, z: 0.5 };
          const push = (minPairSeparation - dist) * 0.52;
          a.pos = vec3Sub(a.pos, vec3Scale(dir, push));
          b.pos = vec3Add(b.pos, vec3Scale(dir, push));
        }
      }
    }
  }

  // Stage 3: Build each spaced-out galaxy's upright approach frame, JWST disc tilt, and Curved 3D Card Arc
  for (const pg of pendingGalaxies) {
    const { subId, subjectId, clusterPos, pos: galaxyPos, myGlobalIdx } = pg;
    const baseSub = graph.subtopicById[subId];
    if (!baseSub) continue;
    const theme = SUBJECT_ROOM_THEMES[subjectId];

    const toOverview = vec3Normalize(vec3Sub(overviewAnchor, galaxyPos));
    const fromCluster = vec3Normalize(vec3Sub(galaxyPos, clusterPos));
    const approachNormal = vec3Normalize({
      x: toOverview.x * 0.74 + fromCluster.x * 0.26,
      y: clamp(toOverview.y * 0.48 + fromCluster.y * 0.16, -0.34, 0.34),
      z: toOverview.z * 0.74 + fromCluster.z * 0.26,
    });
    const worldUp: Vec3 = { x: 0, y: 1, z: 0 };
    const galleryRight = vec3Normalize(vec3Cross(worldUp, approachNormal));
    const galleryUp = vec3Normalize(vec3Cross(approachNormal, galleryRight));

    const { discNormal, inclination01 } = buildVariedGalaxyDiscNormal(
      `disc:${subId}`,
      approachNormal,
      myGlobalIdx
    );

    const lessonIds = baseSub.lessonIds;
    const starCount = lessonIds.length;
    const goldenSequencePoints: Vec3[] = [];

    // Arrange Lesson Stars along Odyssey's signature Curved 3D Spatial Room Arc
    // centered around the galaxy's deep interior vantage perch!
    const arcStandOff = 206;
    const arcVantageOrigin = vec3Add(galaxyPos, vec3Scale(approachNormal, arcStandOff));
    const totalArcSweepRad = clamp(0.242 * Math.max(1, starCount - 1), 0.68, 1.34);
    const galleryRadius = 204;

    const galaxyBridges = bridgesByGalaxy.get(subId) ?? [];
    lessonIds.forEach((lessonId, sIdx) => {
      const lesson = getLessonById(lessonId);
      if (!lesson) return;

      const centered = starCount <= 1 ? 0 : sIdx / (starCount - 1) - 0.5;
      const arcAngleRad = centered * totalArcSweepRad;

      const lateral = Math.sin(arcAngleRad) * galleryRadius;
      const forwardFromVantage = Math.cos(arcAngleRad) * galleryRadius;
      const galleryStaggerY = starCount >= 6 ? (sIdx % 2 === 0 ? -15 : 13) : 0;
      const cathedralArchY = (1 - Math.abs(centered) * 1.35) * 11 + galleryStaggerY;

      const starPos: Vec3 = {
        x:
          arcVantageOrigin.x +
          galleryRight.x * lateral +
          galleryUp.x * cathedralArchY -
          approachNormal.x * forwardFromVantage,
        y:
          arcVantageOrigin.y +
          galleryRight.y * lateral +
          galleryUp.y * cathedralArchY -
          approachNormal.y * forwardFromVantage,
        z:
          arcVantageOrigin.z +
          galleryRight.z * lateral +
          galleryUp.z * cathedralArchY -
          approachNormal.z * forwardFromVantage,
      };
      const localOffset = vec3Sub(starPos, galaxyPos);
      goldenSequencePoints.push(starPos);

      const direct = directBridgesByLesson.get(lessonId) ?? [];
      const sortedDirect = [...direct].sort(
        (a, b) =>
          Number(Boolean(b.isCuratedHighlight)) - Number(Boolean(a.isCuratedHighlight))
      );
      const fallbackBridge =
        galaxyBridges.length > 0 ? galaxyBridges[sIdx % galaxyBridges.length] : null;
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
        arcAngleRad,
        bridgeIds: effectiveBridges.map((b) => b.id),
        primaryBridgeId: effectiveBridges[0]?.id ?? null,
      };
      stars.push(starNode);
      starById[lessonId] = starNode;
    });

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
      discNormal,
      approachNormal,
      galleryRight,
      galleryUp,
      morphology: MORPHOLOGY_CYCLE[myGlobalIdx % MORPHOLOGY_CYCLE.length],
      inclination01,
      radius: isPortrait ? 102 : 118,
      starIds: [...lessonIds],
      goldenSequencePoints,
      crossBridgeCount: baseSub.crossBridgeCount,
      connectedSubjectIds: [...baseSub.connectedSubjectIds],
      connectedGalaxyIds: Array.from(cousinGalaxiesMap.get(subId) ?? []),
    };
    galaxies.push(galaxyNode);
    galaxyById[subId] = galaxyNode;
  }

  // Build bowed 3D Two-Color Braided Gossamer Streams between Discipline Galaxy Clusters
  const clusterStreams: GossamerStreamSpec[] = graph.disciplineBundles.map((bundle, idx) => {
    const cA = clusterById[bundle.subjectA];
    const cB = clusterById[bundle.subjectB];
    const mid = vec3Scale(vec3Add(cA.position, cB.position), 0.5);
    const chord = vec3Sub(cB.position, cA.position);
    const chordLen = vec3Length(chord) || 1;
    const archDir = vec3Normalize({
      x: mid.x * 0.35 + (idx % 2 === 0 ? 115 : -115),
      y: mid.y * 0.25 + ((idx % 3) - 1) * 145,
      z: 135,
    });
    const ctrlPos = vec3Add(
      mid,
      vec3Scale(archDir, clamp(chordLen * 0.13, isPortrait ? 75 : 120, isPortrait ? 210 : 340))
    );
    const featuredBridge = graph.bridgeById[bundle.featuredBridgeId];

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
      ribbonHalfWidth: (isPortrait ? 12 : 16) + bundle.strength * (isPortrait ? 15 : 22),
      strandCount: clamp(bundle.strandCount, 2, 4),
      pulseSpeedHz: bundle.pulseFrequencyHz,
      featuredBridgeId: bundle.featuredBridgeId,
      sharedPrincipleTitle: featuredBridge?.bridgeTitle ?? 'Shared Structural Principle',
      bridgeIds: bundle.bridgeIds,
    };
  });

  // Build mid-scale Two-Color Braided Gossamer Ribbons between connected Subtopic Galaxies
  const galaxyStreams: GossamerStreamSpec[] = graph.subtopicBundles
    .map((sb, idx): GossamerStreamSpec | null => {
      const gA = galaxyById[sb.subtopicA];
      const gB = galaxyById[sb.subtopicB];
      if (!gA || !gB) return null;
      const mid = vec3Scale(vec3Add(gA.position, gB.position), 0.5);
      const chordLen = vec3Distance(gA.position, gB.position) || 1;
      const bowVec = vec3Normalize(
        vec3Add(gA.discNormal, {
          x: idx % 2 === 0 ? 0.32 : -0.32,
          y: 0.44,
          z: 0.22,
        })
      );
      const ctrlPos = vec3Add(
        mid,
        vec3Scale(bowVec, clamp(chordLen * 0.13, isPortrait ? 45 : 65, isPortrait ? 175 : 260))
      );
      const featuredBridge = graph.bridgeById[sb.featuredBridgeId];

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
        ribbonHalfWidth: (isPortrait ? 5.4 : 6.8) + Math.min(4, sb.bridgeIds.length) * 1.8,
        strandCount: clamp(1 + sb.bridgeIds.length, 2, 4),
        pulseSpeedHz: 0.3 + (idx % 5) * 0.05,
        featuredBridgeId: sb.featuredBridgeId,
        sharedPrincipleTitle: featuredBridge?.bridgeTitle ?? 'Shared Principle',
        bridgeIds: sb.bridgeIds,
      };
    })
    .filter((x): x is GossamerStreamSpec => x !== null);

  const builtLayout: CosmicUniverseLayout = {
    orientation,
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
  cachedUniverseLayouts[orientation] = builtLayout;
  return builtLayout;
}

// ── 6-DOF Free-Flight 3D Camera & Reversible Perspective Trajectory ──────────

export const COSMIC_WORLD_MAX_RADIUS = 7600;
export const COSMIC_BASE_FOV_DEG = 56;
export const COSMIC_MAX_PITCH_RAD = 1.26; // ±72° look up/down freedom

export interface CosmicAutopilotPlan {
  active: boolean;
  kind: 'overview' | 'cluster' | 'galaxy' | 'star' | 'strand-ride' | 'reverse-out';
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
  const pitch = clamp(
    Math.asin(clamp(dir.y, -1, 1)),
    -COSMIC_MAX_PITCH_RAD,
    COSMIC_MAX_PITCH_RAD
  );
  let rawYaw = Math.atan2(-dir.x, -dir.z);
  while (rawYaw - referenceYaw > Math.PI) rawYaw -= Math.PI * 2;
  while (rawYaw - referenceYaw < -Math.PI) rawYaw += Math.PI * 2;
  return { yaw: rawYaw, pitch };
}

/**
 * Returns the camera's unit forward, right, and up basis vectors matching Three.js
 * `Euler(pitch, yaw, bankRoll, 'YXZ')`.
 */
export function getCosmicCameraBasis(
  cam: Pick<CosmicFlightCameraState, 'yaw' | 'pitch' | 'bankRoll'>
): {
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
 * Computes the Grand Full-Universe Overview camera pose so 100% of all 8 discipline
 * clusters and all 60 subtopic galaxies fit inside the initial viewport on both
 * wide desktop monitors (16:10 / 16:9 widescreen bowl) and portrait phones (9:19.5 vertical cascade).
 */
export function computeSuperclusterOverviewPose(
  referenceYaw = 0,
  viewportAspect = 1.6
): {
  pos: Vec3;
  lookAt: Vec3;
  yaw: number;
  pitch: number;
} {
  const safeAspect = clamp(viewportAspect || 1.6, 0.38, 3.2);
  if (resolveCosmicLayoutOrientation(safeAspect) === 'portrait') {
    // Frame the vertical 8-cluster 3D cascade from top to bottom on portrait mobile,
    // shifting gaze slightly right (+62) so all 8 clusters & 60 galaxies center cleanly
    // in the open canvas to the left of the slim right-edge Flight Depth Scrubber!
    const widthAdapt = clamp(0.462 / safeAspect, 0.88, 1.38);
    const pos: Vec3 = {
      x: 60,
      y: 14,
      z: 3200 * widthAdapt,
    };
    const lookAt: Vec3 = { x: 60, y: -12, z: 0 };
    const angles = computeLookAnglesFromEyeToTarget(pos, lookAt, referenceYaw);
    return { pos, lookAt, ...angles };
  }

  // Landscape widescreen overview: adapt smoothly if aspect narrows toward 1.0
  const narrowLandscapeExtraZ =
    safeAspect < 1.52 ? clamp((1.52 / safeAspect - 1) * 1950, 0, 1450) : 0;
  const pos: Vec3 = {
    x: 0,
    y: 82 + narrowLandscapeExtraZ * 0.02,
    z: 3440 + narrowLandscapeExtraZ,
  };
  const lookAt: Vec3 = { x: 0, y: -86, z: -260 };
  const angles = computeLookAnglesFromEyeToTarget(pos, lookAt, referenceYaw);
  return { pos, lookAt, ...angles };
}

export function computeClusterVantagePose(
  cluster: CosmicClusterNode,
  referenceYaw = 0,
  isCompactViewport = false
): { pos: Vec3; lookAt: Vec3; yaw: number; pitch: number } {
  const overviewEye: Vec3 = isCompactViewport
    ? { x: 58, y: 15, z: 2950 }
    : { x: 0, y: 80, z: 3300 };
  const approachDir = vec3Normalize(vec3Sub(overviewEye, cluster.position));
  const standOff = isCompactViewport ? 940 : 880;
  const pos = vec3Add(
    cluster.position,
    vec3Add(vec3Scale(approachDir, standOff), { x: 0, y: 28, z: 0 })
  );
  const angles = computeLookAnglesFromEyeToTarget(pos, cluster.position, referenceYaw);
  return { pos, lookAt: cluster.position, ...angles };
}

/**
 * Computes the upright camera vantage perch deep inside a specific galaxy's golden core
 * facing its Curved 3D Spatial Room Card Arc.
 */
export function computeGalaxyVantagePose(
  galaxy: CosmicGalaxyNode,
  referenceYaw = 0,
  isCompactViewport = false
): { pos: Vec3; lookAt: Vec3; yaw: number; pitch: number } {
  const standOff = isCompactViewport ? 242 : 206;
  const pos = vec3Add(galaxy.position, vec3Scale(galaxy.approachNormal, standOff));
  const lookAt = vec3Add(
    galaxy.position,
    vec3Scale(galaxy.galleryRight, isCompactViewport ? 3 : 5)
  );
  const angles = computeLookAnglesFromEyeToTarget(pos, lookAt, referenceYaw);
  return { pos, lookAt, ...angles };
}

/**
 * Computes the camera pose focused on a specific card slot along a galaxy's Curved 3D Spatial Room Arc,
 * turning gently from the gallery center toward that card while keeping neighbor cards in peripheral view.
 */
export function computeStarVantagePose(
  star: CosmicStarNode,
  galaxy: CosmicGalaxyNode,
  referenceYaw = 0,
  isCompactViewport = false
): { pos: Vec3; lookAt: Vec3; yaw: number; pitch: number } {
  const standOff = isCompactViewport ? 228 : 192;
  const basePos = vec3Add(galaxy.position, vec3Scale(galaxy.approachNormal, standOff));
  const pos = vec3Add(basePos, vec3Scale(star.localOffset, 0.22));
  const angles = computeLookAnglesFromEyeToTarget(pos, star.position, referenceYaw);
  return { pos, lookAt: star.position, ...angles };
}

/**
 * Evaluates a continuous, strictly reversible 3D camera pose across the three cosmic scales:
 *   • depth01 = 0.0 -> Grand Universe Overview (all 8 clusters & 60 galaxies)
 *   • depth01 = 0.5 -> Cluster Space (focused discipline's subtopic galaxies)
 *   • depth01 = 1.0 -> Deep Inside Specific Galaxy (Curved 3D Spatial Room lesson card arc)
 */
export function computeReversiblePerspectivePoseAtDepth(
  layout: CosmicUniverseLayout,
  depth01: number,
  targetSubjectId: SubjectId,
  targetGalaxyId: string,
  referenceYaw = 0,
  viewportAspect = 1.6,
  isCompactViewport = false
): { pos: Vec3; lookAt: Vec3; yaw: number; pitch: number; tier: CosmicScaleTier } {
  const u = clamp(depth01, 0, 1);
  const cluster = layout.clusterById[targetSubjectId] ?? layout.clusters[0];
  const galaxy =
    layout.galaxyById[targetGalaxyId] ??
    layout.galaxyById[cluster.galaxyIds[0]] ??
    layout.galaxies[0];

  const p0 = computeSuperclusterOverviewPose(referenceYaw, viewportAspect);
  const p1 = computeClusterVantagePose(cluster, referenceYaw, isCompactViewport);
  const p2 = computeGalaxyVantagePose(galaxy, referenceYaw, isCompactViewport);

  let pos: Vec3;
  let lookAt: Vec3;
  if (u <= 0.5) {
    const t = smoothstep(0, 1, u * 2);
    pos = {
      x: lerp(p0.pos.x, p1.pos.x, t),
      y: lerp(p0.pos.y, p1.pos.y, t),
      z: lerp(p0.pos.z, p1.pos.z, t),
    };
    lookAt = {
      x: lerp(p0.lookAt.x, p1.lookAt.x, t),
      y: lerp(p0.lookAt.y, p1.lookAt.y, t),
      z: lerp(p0.lookAt.z, p1.lookAt.z, t),
    };
  } else {
    const t = smoothstep(0, 1, (u - 0.5) * 2);
    pos = {
      x: lerp(p1.pos.x, p2.pos.x, t),
      y: lerp(p1.pos.y, p2.pos.y, t),
      z: lerp(p1.pos.z, p2.pos.z, t),
    };
    lookAt = {
      x: lerp(p1.lookAt.x, p2.lookAt.x, t),
      y: lerp(p1.lookAt.y, p2.lookAt.y, t),
      z: lerp(p1.lookAt.z, p2.lookAt.z, t),
    };
  }

  const angles = computeLookAnglesFromEyeToTarget(pos, lookAt, referenceYaw);
  const tier: CosmicScaleTier =
    u >= 0.78 ? 'galaxy' : u >= 0.28 ? 'cluster' : 'supercluster';
  return { pos, lookAt, ...angles, tier };
}

/**
 * Computes normalized depth progress [0..1] for the One-Thumb Depth Scrubber & 3-Scale Compass
 * from the camera's current 3D distance to the nearest galaxy & overview perch.
 */
export function computeCosmicDepthProgress(
  layout: CosmicUniverseLayout,
  cam: CosmicFlightCameraState,
  viewportAspect = 1.6
): number {
  const overview = computeSuperclusterOverviewPose(0, viewportAspect);
  const ctx = evaluateCosmicContext(layout, cam);
  const maxOverviewDist = Math.max(
    1300,
    vec3Distance(overview.pos, ctx.nearestCluster.position)
  );

  if (ctx.nearestGalaxyDist <= 780) {
    // Map [780 .. 235] -> [0.5 .. 1.0] so settled galaxy card views reach 1.0 cleanly
    const tGal = 1 - clamp((ctx.nearestGalaxyDist - 235) / (780 - 235), 0, 1);
    return Number((0.5 + tGal * 0.5).toFixed(4));
  }

  // Map [maxOverviewDist .. 780] -> [0.0 .. 0.5]
  const tClust =
    1 -
    clamp(
      (ctx.nearestClusterDist - 780) / Math.max(300, maxOverviewDist - 780),
      0,
      1
    );
  return Number((tClust * 0.5).toFixed(4));
}

export function createCosmicFlightCamera(
  layout: CosmicUniverseLayout,
  options?: {
    initialSubjectId?: SubjectId | null;
    initialSubtopicId?: string | null;
    isCompactViewport?: boolean;
    viewportAspect?: number;
  }
): CosmicFlightCameraState {
  const compact = Boolean(options?.isCompactViewport);
  const aspect =
    options?.viewportAspect ?? (compact ? 390 / 844 : 1440 / 900);
  let initial = computeSuperclusterOverviewPose(0, aspect);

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
 * Applies scroll-wheel or responsive exponential pinch depth thrust along the camera's live
 * 3D gaze vector. When zooming forward (`thrustUnits > 0`) toward a locked target galaxy,
 * gently homes trajectory toward that specific galaxy's golden core so cards always emerge
 * centered deep within that galaxy rather than drifting off-axis!
 */
export function applyCosmicDepthThrust(
  cam: CosmicFlightCameraState,
  thrustUnits: number,
  nearestGalaxyDist: number,
  attractorGalaxyPos?: Vec3 | null
): void {
  cancelAutopilotOnManualInput(cam);
  const { forward } = getCosmicCameraBasis(cam);
  let thrustDir = forward;

  if (thrustUnits > 0 && attractorGalaxyPos) {
    const toTarget = vec3Sub(attractorGalaxyPos, cam.pos);
    const tDist = vec3Length(toTarget);
    if (tDist > 40 && tDist < 1450) {
      const targetDir = vec3Scale(toTarget, 1 / tDist);
      const align = vec3Dot(forward, targetDir);
      if (align > 0.72) {
        const homeBlend = clamp(((align - 0.72) / 0.26) * 0.65, 0, 0.65);
        thrustDir = vec3Normalize({
          x: lerp(forward.x, targetDir.x, homeBlend),
          y: lerp(forward.y, targetDir.y, homeBlend),
          z: lerp(forward.z, targetDir.z, homeBlend),
        });
        const targetAngles = computeLookAnglesFromEyeToTarget(
          cam.pos,
          attractorGalaxyPos,
          cam.targetYaw
        );
        const gazeNudge = homeBlend * 0.22;
        cam.targetYaw = lerp(cam.targetYaw, targetAngles.yaw, gazeNudge);
        cam.targetPitch = clamp(
          lerp(cam.targetPitch, targetAngles.pitch, gazeNudge),
          -COSMIC_MAX_PITCH_RAD,
          COSMIC_MAX_PITCH_RAD
        );
      }
    }
  }

  const proximityScale = clamp(nearestGalaxyDist / 420, 0.34, 2.95);
  const impulse = thrustUnits * proximityScale;
  cam.velocity.x = clamp(cam.velocity.x + thrustDir.x * impulse, -2600, 2600);
  cam.velocity.y = clamp(cam.velocity.y + thrustDir.y * impulse, -2600, 2600);
  cam.velocity.z = clamp(cam.velocity.z + thrustDir.z * impulse, -2600, 2600);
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
  // For reverse-out pullbacks, fly straight back along the reverse perspective axis (zero vertical loop)
  const defaultCtrl =
    destination.kind === 'reverse-out'
      ? mid
      : vec3Add(mid, { x: 0, y: clamp(dist * 0.06, 12, 95), z: 0 });
  const durationSec =
    destination.durationSec ??
    clamp(0.58 + dist / 2500, 0.65, destination.kind === 'strand-ride' ? 1.35 : 1.05);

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
 * position into the destination cousin galaxy's Curved 3D Spatial Room Card Arc!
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

  // Land cleanly at the galaxy's full Curved 3D Spatial Room Card Arc vantage so all sibling
  // cards of the cousin galaxy surround Odie on arrival!
  const pose = computeGalaxyVantagePose(destGalaxy, cam.yaw, isCompactViewport);

  const mid = vec3Scale(vec3Add(cam.pos, pose.pos), 0.5);
  const dist = vec3Distance(cam.pos, pose.pos);
  const archCtrl: Vec3 = {
    x: mid.x * 1.08,
    y: mid.y + clamp(dist * 0.14, 42, 190),
    z: mid.z + clamp(dist * 0.06, 20, 120),
  };

  engageCosmicAutopilot(
    cam,
    {
      kind: 'strand-ride',
      endPos: pose.pos,
      lookTargetEnd: pose.lookAt,
      ctrlPos: archCtrl,
      durationSec: clamp(1.18 + dist / 1700, 1.18, 1.95),
      targetSubjectId: destGalaxy.subjectId,
      targetGalaxyId: destGalaxy.id,
      targetStarId: destStarId,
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
    const keys = options?.keys;
    if (keys) {
      const fwdAxis = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0);
      const strafeAxis = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      const vertAxis = (keys.up ? 1 : 0) - (keys.down ? 1 : 0);

      if (fwdAxis !== 0 || strafeAxis !== 0 || vertAxis !== 0) {
        const { forward, right, up } = getCosmicCameraBasis(cam);
        const prox = clamp((options?.nearestGalaxyDist ?? 500) / 400, 0.42, 2.2);
        const accel = (keys.boost ? 2300 : 1380) * prox;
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

    cam.pos.x += cam.velocity.x * dt;
    cam.pos.y += cam.velocity.y * dt;
    cam.pos.z += cam.velocity.z * dt;

    cam.velocity.x = damp(cam.velocity.x, 0, 4.6, dt);
    cam.velocity.y = damp(cam.velocity.y, 0, 4.6, dt);
    cam.velocity.z = damp(cam.velocity.z, 0, 4.6, dt);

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

  const targetBank = options?.reducedMotion
    ? 0
    : clamp(-turnRate * 0.14, -0.24, 0.24);
  cam.bankRoll = damp(cam.bankRoll, targetBank, 6.5, dt);

  const targetFov = options?.reducedMotion
    ? COSMIC_BASE_FOV_DEG
    : COSMIC_BASE_FOV_DEG + clamp(speed / 260, 0, 6.5);
  cam.fovDeg = damp(cam.fovDeg, targetFov, 5.5, dt);

  const isMoving =
    Boolean(cam.autopilot?.active) ||
    speed > 1.8 ||
    Math.abs(turnRate) > 0.008 ||
    Math.abs(cam.bankRoll) > 0.004;

  return { speed, turnRate, isMoving };
}

// ── Continuous 3-Scale Spatial LOD, Reticle Heading & Gossamer Flare Solver ──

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
    const facingPenalty = (1 - facing) * 420;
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
    const facingPenalty = (1 - facing) * 210;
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
  for (const sid of nearestGalaxy.starIds) {
    const s = layout.starById[sid];
    if (!s) continue;
    const d = vec3Distance(cam.pos, s.position);
    if (d < nearestStarDist) {
      nearestStarDist = d;
      nearestStar = s;
    }
  }

  const inGalaxyRange =
    nearestGalaxyDist <= 285 && (nearestGalaxyFacing > 0.24 || nearestGalaxyDist < 228);
  const inClusterRange =
    nearestClusterDist <= 1220 && (nearestClusterFacing > 0.2 || nearestClusterDist < 580);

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

export interface FlightReticleHeadingSnapshot {
  targetCluster: CosmicClusterNode;
  targetGalaxy: CosmicGalaxyNode;
  alignment01: number;
  sheathActiveGalaxyId: string | null;
  flaringCousinGalaxyIds: string[];
  highlightedBridgeIds: string[];
}

/**
 * Resolves what destination Odie is flying or aiming toward (via pointer hover, focused selection,
 * or center-screen soft 3D flight reticle gaze cone) and determines which galaxy's cosmic-web
 * gossamer sheath should surge outward and which connected cousin galaxies should flare!
 */
export function resolveFlightReticleHeading(
  layout: CosmicUniverseLayout,
  cam: CosmicFlightCameraState,
  options?: {
    hoveredGalaxyId?: string | null;
    hoveredSubjectId?: SubjectId | null;
    focusedGalaxyId?: string | null;
    focusedSubjectId?: SubjectId | null;
    allowReticleAutoSheath?: boolean;
  }
): FlightReticleHeadingSnapshot {
  const { forward } = getCosmicCameraBasis(cam);

  // 1. Explicit hover or active galaxy focus takes immediate precedence so the destination lock is unmistakable!
  let bestGalaxy: CosmicGalaxyNode | null = null;
  let bestAlignment = 0;

  if (options?.hoveredGalaxyId && layout.galaxyById[options.hoveredGalaxyId]) {
    bestGalaxy = layout.galaxyById[options.hoveredGalaxyId];
    bestAlignment = 1;
  } else if (options?.focusedGalaxyId && layout.galaxyById[options.focusedGalaxyId]) {
    bestGalaxy = layout.galaxyById[options.focusedGalaxyId];
    bestAlignment = 1;
  } else {
    // Find galaxy best aligned with Odie's forward flight vector
    let bestConeScore = -Infinity;
    for (const g of layout.galaxies) {
      if (options?.hoveredSubjectId && g.subjectId !== options.hoveredSubjectId) {
        continue;
      }
      const rel = vec3Sub(g.position, cam.pos);
      const dist = vec3Length(rel);
      if (dist < 1e-3) continue;
      const dir = vec3Scale(rel, 1 / dist);
      const dot = vec3Dot(forward, dir);
      const coneScore = dot - dist * 0.000032;
      if (coneScore > bestConeScore) {
        bestConeScore = coneScore;
        bestGalaxy = g;
        bestAlignment = clamp((dot - 0.88) / 0.11, 0, 1);
      }
    }
  }

  if (!bestGalaxy) {
    bestGalaxy = layout.galaxies[0];
  }

  const targetCluster = layout.clusterById[bestGalaxy.subjectId] ?? layout.clusters[0];

  const sheathActiveGalaxyId =
    options?.hoveredGalaxyId ??
    options?.focusedGalaxyId ??
    (options?.allowReticleAutoSheath && bestAlignment > 0.52 ? bestGalaxy.id : null);

  const flaringCousinGalaxyIds: string[] = [];
  const highlightedBridgeIds: string[] = [];

  if (sheathActiveGalaxyId && layout.galaxyById[sheathActiveGalaxyId]) {
    const activeGal = layout.galaxyById[sheathActiveGalaxyId];
    flaringCousinGalaxyIds.push(...activeGal.connectedGalaxyIds);
    for (const br of layout.graph.bridges) {
      if (
        br.sourceSubtopicId === sheathActiveGalaxyId ||
        br.targetSubtopicId === sheathActiveGalaxyId
      ) {
        highlightedBridgeIds.push(br.id);
      }
    }
  } else if (options?.hoveredSubjectId || options?.focusedSubjectId) {
    const subj = options.hoveredSubjectId ?? options.focusedSubjectId!;
    for (const br of layout.graph.bridges) {
      if (br.sourceSubjectId === subj || br.targetSubjectId === subj) {
        highlightedBridgeIds.push(br.id);
        const cousinGal =
          br.sourceSubjectId === subj ? br.targetSubtopicId : br.sourceSubtopicId;
        if (!flaringCousinGalaxyIds.includes(cousinGal)) {
          flaringCousinGalaxyIds.push(cousinGal);
        }
      }
    }
  }

  return {
    targetCluster,
    targetGalaxy: bestGalaxy,
    alignment01: Number(bestAlignment.toFixed(4)),
    sheathActiveGalaxyId,
    flaringCousinGalaxyIds,
    highlightedBridgeIds,
  };
}

export interface StarMonolithBloomOptions {
  distToHomeGalaxy?: number;
  isCompactViewport?: boolean;
  /**
   * Normalized [0..1] progress of an active inward galaxy/strand autopilot flight from outside.
   * Delays card emergence until Odie is deep inside the specific target galaxy's golden core!
   */
  inwardFlightProgress01?: number | null;
}

/**
 * Continuous [0..1] measure of how deeply Odie has crossed into a specific galaxy's outer spiral
 * arms and golden core sanctuary:
 *   • 0.0 outside the galaxy approach envelope (> 580 units)
 *   • ~0.5 crossing through the expanding outer spiral arms (~395 units)
 *   • 1.0 settled deep inside the galaxy's card sanctuary (<= 218 desktop / <= 252 mobile)
 */
export function computeGalaxyEntryProximity(
  distToGalaxyCenter: number,
  isCompactViewport = false
): number {
  const innerSettled = isCompactViewport ? 252 : 218;
  const outerEnvelope = isCompactViewport ? 600 : 570;
  return Number((1 - smoothstep(innerSettled, outerEnvelope, distToGalaxyCenter)).toFixed(4));
}

/**
 * Smooth continuous bloom alpha [0..1] for how fully a star has unfurled from the golden core
 * of its specific home galaxy into a full 3D Glass-Stone Monolith Card.
 *
 * Strictly delayed until Odie has flown past the galaxy's outer spiral arms and entered deep
 * inside its golden core (`<= 266` desktop / `<= 300` mobile, and `inwardFlightProgress01 > 0.74`).
 */
export function computeStarMonolithBloom(
  distToCamera: number,
  options?: StarMonolithBloomOptions
): number {
  const compact = Boolean(options?.isCompactViewport);
  const innerFull = compact ? 250 : 216;
  const outerStart = compact ? 298 : 266;
  const farBloom = 1 - smoothstep(innerFull, outerStart, distToCamera);
  const nearGuard = smoothstep(26, 52, distToCamera);

  let galaxyEnvelopeGate = 1;
  if (typeof options?.distToHomeGalaxy === 'number') {
    const galInner = compact ? 252 : 218;
    const galOuter = compact ? 302 : 270;
    galaxyEnvelopeGate = 1 - smoothstep(galInner, galOuter, options.distToHomeGalaxy);
  }

  let flightThresholdGate = 1;
  if (
    typeof options?.inwardFlightProgress01 === 'number' &&
    Number.isFinite(options.inwardFlightProgress01)
  ) {
    flightThresholdGate = smoothstep(0.74, 0.96, options.inwardFlightProgress01);
  }

  return Number(
    (farBloom * nearGuard * galaxyEnvelopeGate * flightThresholdGate).toFixed(4)
  );
}

export interface TetheredCousinCardSlot {
  bridge: ConceptBridgeEdge;
  homeStar: CosmicStarNode;
  cousinStar: CosmicStarNode;
  cousinSubjectId: SubjectId;
  cousinGalaxyId: string;
  slotIndex: number;
  totalSlots: number;
  /** 3D world position of the Angled 3D Cousin Card tethered above/flanking the Curved 3D Card Arc. */
  tetherWorldPos: Vec3;
  /** Quadratic Bezier control point for the luminous two-color gossamer strand from homeStar to tetherWorldPos. */
  tetherCtrlPos: Vec3;
  /** Continuation point extending from tetherWorldPos toward the distant cousin galaxy in open space. */
  outwardContinuationPos: Vec3;
  /** Subtle 3D perspective inward yaw tilt (degrees) so the Cousin Card faces Odie at an angle. */
  tiltYawDeg: number;
  /** Subtle 3D perspective pitch tilt (degrees). */
  tiltPitchDeg: number;
}

/**
 * Computes non-overlapping 3D world positions and perspective tilts for up to 3 Angled 3D Cousin Cards
 * (up to 2 on narrow portrait mobile) tethered on outgoing gossamer light strands above the active
 * Curved 3D Spatial Room Card Arc inside a galaxy.
 */
export function computeTetheredCousinCardSlots(
  layout: CosmicUniverseLayout,
  galaxy: CosmicGalaxyNode,
  focusedStar: CosmicStarNode | null,
  bridges: ConceptBridgeEdge[],
  isCompactViewport = false
): TetheredCousinCardSlot[] {
  const maxSlots = isCompactViewport ? 2 : 3;
  const anchorStar =
    focusedStar ??
    (galaxy.starIds[0] ? layout.starById[galaxy.starIds[0]] : null);
  if (!anchorStar) return [];

  const resolvedPairs: Array<{
    bridge: ConceptBridgeEdge;
    homeStar: CosmicStarNode;
    cousinStar: CosmicStarNode;
    cousinSubjectId: SubjectId;
    cousinGalaxyId: string;
  }> = [];
  const seenCousinLessons = new Set<string>();

  for (const br of bridges) {
    if (resolvedPairs.length >= maxSlots) break;
    const fromSource =
      br.sourceLessonId === anchorStar.id ||
      (br.targetLessonId !== anchorStar.id && br.sourceSubtopicId === galaxy.id);
    const homeStar =
      layout.starById[fromSource ? br.sourceLessonId : br.targetLessonId] ?? anchorStar;
    const cousinStar =
      layout.starById[fromSource ? br.targetLessonId : br.sourceLessonId];
    if (!cousinStar || cousinStar.id === homeStar.id) continue;
    if (seenCousinLessons.has(cousinStar.id)) continue;
    seenCousinLessons.add(cousinStar.id);

    resolvedPairs.push({
      bridge: br,
      homeStar,
      cousinStar,
      cousinSubjectId: fromSource ? br.targetSubjectId : br.sourceSubjectId,
      cousinGalaxyId: fromSource ? br.targetSubtopicId : br.sourceSubtopicId,
    });
  }

  const totalSlots = resolvedPairs.length;
  if (totalSlots === 0) return [];

  const anchorBlend = isCompactViewport ? 0.2 : 0.28;
  const baseOrigin: Vec3 = {
    x: lerp(galaxy.position.x, anchorStar.position.x, anchorBlend),
    y: lerp(galaxy.position.y, anchorStar.position.y, anchorBlend),
    z: lerp(galaxy.position.z, anchorStar.position.z, anchorBlend),
  };

  return resolvedPairs.map((item, idx) => {
    let u = 0;
    if (totalSlots === 1) {
      u = isCompactViewport ? -0.08 : 0.14;
    } else if (totalSlots === 2) {
      u = idx === 0 ? -0.5 : 0.5;
    } else {
      u = idx - 1; // -1, 0, +1
    }

    const lateralSpan = isCompactViewport
      ? totalSlots === 2
        ? 46
        : 32
      : totalSlots === 2
        ? 122
        : 84;
    const mobileLeftShift = isCompactViewport ? -8 : 0;
    const lateralOffset = u * lateralSpan + mobileLeftShift;
    const verticalOffset = (isCompactViewport ? 62 : 60) - Math.abs(u) * 6;
    const depthOffset = -12 - Math.abs(u) * 8;

    const tetherWorldPos: Vec3 = {
      x:
        baseOrigin.x +
        galaxy.galleryRight.x * lateralOffset +
        galaxy.galleryUp.x * verticalOffset +
        galaxy.approachNormal.x * depthOffset,
      y:
        baseOrigin.y +
        galaxy.galleryRight.y * lateralOffset +
        galaxy.galleryUp.y * verticalOffset +
        galaxy.approachNormal.y * depthOffset,
      z:
        baseOrigin.z +
        galaxy.galleryRight.z * lateralOffset +
        galaxy.galleryUp.z * verticalOffset +
        galaxy.approachNormal.z * depthOffset,
    };

    const mid = vec3Scale(vec3Add(item.homeStar.position, tetherWorldPos), 0.5);
    const tetherCtrlPos: Vec3 = vec3Add(
      mid,
      vec3Add(
        vec3Scale(galaxy.galleryUp, 14),
        vec3Scale(galaxy.galleryRight, lateralOffset * 0.22)
      )
    );

    const toDistantCousin = vec3Normalize(
      vec3Sub(item.cousinStar.position, tetherWorldPos)
    );
    const outwardDir = vec3Normalize({
      x: toDistantCousin.x * 0.55 + galaxy.galleryUp.x * 0.35 - galaxy.approachNormal.x * 0.4,
      y: toDistantCousin.y * 0.55 + galaxy.galleryUp.y * 0.35 - galaxy.approachNormal.y * 0.4,
      z: toDistantCousin.z * 0.55 + galaxy.galleryUp.z * 0.35 - galaxy.approachNormal.z * 0.4,
    });
    const outwardContinuationPos = vec3Add(tetherWorldPos, vec3Scale(outwardDir, 155));

    const tiltYawDeg =
      totalSlots === 1
        ? isCompactViewport
          ? 8
          : -12
        : clamp(-u * 16, -17, 17);
    const tiltPitchDeg = 6;

    return {
      ...item,
      slotIndex: idx,
      totalSlots,
      tetherWorldPos,
      tetherCtrlPos,
      outwardContinuationPos,
      tiltYawDeg,
      tiltPitchDeg,
    };
  });
}

/**
 * Computes symmetric side-by-side 3D world positions and camera framing when a learner clicks
 * an Angled 3D Cousin Card to pull it beside the focused home lesson card for comparison.
 */
export function computeSideBySideComparisonPose(
  galaxy: CosmicGalaxyNode,
  homeStar: CosmicStarNode,
  referenceYaw = 0,
  isCompactViewport = false
): {
  homeSlotPos: Vec3;
  cousinSlotPos: Vec3;
  pairMidpoint: Vec3;
  camPos: Vec3;
  lookAt: Vec3;
  yaw: number;
  pitch: number;
} {
  const halfGap = isCompactViewport ? 22 : 38;
  const mobileShift = 0;
  const centerAnchor = vec3Add(
    lerpVec3(galaxy.position, homeStar.position, isCompactViewport ? 0.22 : 0.34),
    vec3Add(
      vec3Scale(galaxy.galleryUp, isCompactViewport ? 16 : 12),
      vec3Scale(galaxy.galleryRight, mobileShift)
    )
  );

  const homeSlotPos = vec3Add(
    centerAnchor,
    vec3Scale(galaxy.galleryRight, -halfGap)
  );
  const cousinSlotPos = vec3Add(
    centerAnchor,
    vec3Scale(galaxy.galleryRight, halfGap)
  );
  const pairMidpoint = vec3Scale(vec3Add(homeSlotPos, cousinSlotPos), 0.5);
  const standOff = isCompactViewport ? 248 : 206;
  const camPos = vec3Add(
    pairMidpoint,
    vec3Scale(galaxy.approachNormal, standOff)
  );
  const lookAt = vec3Add(
    pairMidpoint,
    vec3Scale(galaxy.galleryUp, isCompactViewport ? -10 : -8)
  );
  const angles = computeLookAnglesFromEyeToTarget(camPos, lookAt, referenceYaw);

  return {
    homeSlotPos,
    cousinSlotPos,
    pairMidpoint,
    camPos,
    lookAt,
    ...angles,
  };
}

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
  };
}

export function computeClusterAnchorAlpha(distToCamera: number): number {
  return Number(
    (
      smoothstep(240, 480, distToCamera) *
      (1 - smoothstep(7800, 9600, distToCamera))
    ).toFixed(4)
  );
}

export function computeGalaxyAnchorAlpha(
  distToCamera: number,
  isHighlightedOrFlaring = false
): number {
  // Quiet, non-crowded star-chart captions at full universe overview (~0.56), brightening to 1.0
  // as you fly into a cluster or highlight/flare a galaxy, and yielding (< 235 units) to 3D cards!
  const overviewSubtle = isHighlightedOrFlaring
    ? 1.0
    : 0.62 + 0.38 * (1 - smoothstep(1450, 4200, distToCamera));
  const farBound = 1 - smoothstep(7800, 9600, distToCamera);
  const yieldToCards = smoothstep(155, 245, distToCamera);
  return Number((overviewSubtle * farBound * yieldToCards).toFixed(4));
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
 * onto their WebGL star cores, golden sequential ribbon, and outgoing gossamer tendrils!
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
  const depthZ = vec3Dot(rel, forward);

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
 * currently outside the camera's field of view when zoomed in.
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
    const vy = -vec3Dot(rel, up);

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

    const tx = Math.abs(dirX) > 1e-4 ? halfW / Math.abs(dirX) : Infinity;
    const ty = Math.abs(dirY) > 1e-4 ? halfH / Math.abs(dirY) : Infinity;
    const t = Math.min(tx, ty);

    const edgeX = clamp(cx + dirX * t, minX, maxX);
    const edgeY = clamp(cy + dirY * t, minY, maxY);
    const angleRad = Math.atan2(dirY, dirX);
    const intensity = clamp(1.15 - dist / 3400, 0.36, 0.95);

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
 *   • Smoothly tucks downward out of sight (`alpha -> 0`) when settled inside a galaxy's
 *     Curved 3D Spatial Room Card Arc so Odie hands over cleanly to his card-side perch!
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
    flight.speed / 165 +
      Math.abs(flight.turnRate) * 0.42 +
      (flight.isAutopilot ? 0.58 : 0),
    0,
    1
  );
  const shouldShow = !flight.isInspectingCard && motionEnergy > 0.08;

  const targetAlpha = shouldShow
    ? clamp(0.34 + motionEnergy * 0.62, 0, flight.isStrandRide ? 0.96 : 0.88)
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
  wings.flapPhaseRad =
    (wings.flapPhaseRad + dt * beatFreqHz * Math.PI * 2) % (Math.PI * 2);
  const beatAmp = shouldShow
    ? 0.18 + motionEnergy * (flight.isStrandRide ? 0.68 : 0.44)
    : 0;
  const rawFlap = Math.sin(wings.flapPhaseRad) * beatAmp;
  wings.flapOffset = damp(wings.flapOffset, rawFlap, 10, dt);

  const targetSlip = shouldShow
    ? clamp((motionEnergy - 0.24) * 1.15, 0, flight.isStrandRide ? 0.88 : 0.62)
    : 0;
  wings.slipstreamAlpha = damp(wings.slipstreamAlpha, targetSlip, 6.5, dt);
}
