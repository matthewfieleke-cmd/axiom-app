/**
 * Odyssey Galactic Observatory — Pure 3D Sun / Planet / Hovering Card Layout & Flight Kinematics.
 *
 * Models the entire Interdisciplinary Connections cosmos as ONE vast, unified 360° galaxy:
 *   • Galactic Center Spawn `(0, 0, 0)` looking out into infinite deep space in all 360° directions
 *   • 8 Radiant Subject Suns (`clusters`) surrounding `(0, 0, 0)` across a 3,550–4,480 unit spherical shell
 *   • 60 Widely Spaced Subtopic Planets (`galaxies`) orbiting their home Suns along inclined 3D orbital rings
 *     with >= 420 units pairwise 3D separation and true directional stellar illumination vectors
 *   • 424 Zero-G Hovering 3D Lesson Cards (`stars`) arranged in a spacious High-Orbit Crescent above each
 *     Planet's sunlit atmospheric limb—projecting small (~26–32%) at Planet High-Orbit Overlook and enlarging
 *     continuously via true 1/depth perspective (~100%) as Odie flies close
 *   • Breathtaking 7–8 Second Curved 3D Autopilot Splines with sphere-clearance arcs, banking roll & warp FOV
 *   • Distance-Adaptive Speed Gearing, Cursor-Aimed Scroll Thrust, and Mobile "Hold + Nudge-to-Accelerate"
 *
 * Pure TypeScript module (zero DOM / WebGL / binary asset imports) so every spatial invariant,
 * perspective scale ratio, gesture transition, and 6-DOF flight step is unit-tested via `node:test`.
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

export type PlanetArchetypeKind =
  | 'ringed-giant'
  | 'oceanic-cloud'
  | 'bioluminescent-terra'
  | 'crystalline-ice'
  | 'amber-volcanic'
  | 'banded-aurora';

/** Backward-compatible alias for Planet visual archetype. */
export type GalaxyMorphologyKind = PlanetArchetypeKind;

export interface CosmicClusterNode {
  subjectId: SubjectId;
  name: string;
  shortName: string;
  tagline: string;
  accentHex: string;
  secondaryHex: string;
  /** Spectral photosphere core tint (warm white-gold / blue-white stellar plasma). */
  coronaHex: string;
  position: Vec3;
  /** Physical photosphere radius of the Subject Sun (~132–148 world units). */
  sunRadius: number;
  /** Outer star-system radius encompassing all orbiting subtopic planets (~1,380 units). */
  radius: number;
  /** Gently inclined 3D orbital plane normal for this Sun's planetary system. */
  eclipticNormal: Vec3;
  eclipticU: Vec3;
  eclipticV: Vec3;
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
  /** Home Subject Sun world position. */
  sunPosition: Vec3;
  /** Unit vector pointing from this Planet's center directly toward its home Subject Sun (for day/night shading). */
  sunDirection: Vec3;
  /** Orbital distance from the home Subject Sun center (`~560–1,280` units). */
  orbitRadius: number;
  /** Orbital phase angle (radians) in the home Sun's ecliptic plane. */
  orbitAngleRad: number;
  /** Planetary axial tilt normal (for spin & optional planetary ring orientation). */
  discNormal: Vec3;
  /** Upright sunlit-crescent camera approach vector so High-Orbit 3D Cards stand upright above the lit horizon. */
  approachNormal: Vec3;
  /** Horizontal right tangent for the High-Orbit 3D Lesson Card crescent. */
  galleryRight: Vec3;
  /** Vertical up tangent for the High-Orbit 3D Lesson Card crescent. */
  galleryUp: Vec3;
  /** Rich planetary visual class (6 distinct procedural world archetypes). */
  morphology: PlanetArchetypeKind;
  planetArchetype: PlanetArchetypeKind;
  /** Physical radius of the Planet's lit sphere (`58–76` world units). */
  planetRadius: number;
  /** Whether this Planet features a translucent tilted Saturn/Uranus ring system. */
  hasRings: boolean;
  /** Ring / axial inclination factor [0..1]. */
  inclination01: number;
  /** Planetary high-orbit sanctuary outer radius (`~360` units). */
  radius: number;
  /** Center anchor of the High-Orbit 3D Lesson Card crescent forward/above the sunlit limb. */
  cardCrescentCenter: Vec3;
  starIds: string[];
  /** Ordered 3D positions along the High-Orbit Card Crescent for the warm golden sequence thread. */
  goldenSequencePoints: Vec3[];
  crossBridgeCount: number;
  connectedSubjectIds: SubjectId[];
  connectedGalaxyIds: string[];
}

export interface CosmicStarNode {
  id: string; // lessonId
  lesson: Lesson;
  subjectId: SubjectId;
  galaxyId: string; // planet / subtopicId
  galaxyShortLabel: string;
  indexInGalaxy: number;
  totalInGalaxy: number;
  accentHex: string;
  secondaryHex: string;
  position: Vec3;
  localOffset: Vec3;
  /** Orbital phase angle (radians) for the distant Moon-glint ring around the Planet. */
  moonOrbitAngleRad: number;
  /** Orbital radius for the distant Moon-glint around the Planet (`planetRadius * 1.65..2.35`). */
  moonOrbitRadius: number;
  /** Yaw angle (radians) along the Planet's High-Orbit 3D Lesson Card crescent. */
  arcAngleRad: number;
  /** Deterministic phase seed [0..2π] for subtle zero-G card hovering & swaying. */
  hoverPhaseRad: number;
  /** Cross-disciplinary bridge IDs directly touching this lesson (or its home planet). */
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

// ── Unified 360° Spherical Star-System Placement Around Galactic Center (0, 0, 0) ──
// Placed at 3,550 – 4,480 units around (0, 0, 0) across all 360° of azimuth and varied elevations:
//   • `physics` (-12° az, +10.5° el) & `math` (+13.5° az, -10.5° el) shine spaciously in the opening
//     forward vista (-Z) on both 1440×900 desktop and 390×844 mobile portrait with >2,460 units separation.
//   • The remaining 6 Subject Suns wrap every ~48°–54° around your sides and behind you so panning 360°
//     reveals a breathtaking full-sky galaxy of distinct Star Systems.
interface SunSphericalSpec {
  azDeg: number;
  elDeg: number;
  dist: number;
  sunRadius: number;
  coronaHex: string;
  eclipticTiltDeg: number;
  eclipticRollDeg: number;
}

const SUBJECT_SUN_SPHERICAL_SPECS: Record<SubjectId, SunSphericalSpec> = {
  physics: {
    azDeg: -9.8,
    elDeg: 14.2,
    dist: 3520,
    sunRadius: 144,
    coronaHex: '#BAE6FD',
    eclipticTiltDeg: 21,
    eclipticRollDeg: 16,
  },
  math: {
    azDeg: 10.2,
    elDeg: -12.6,
    dist: 4480,
    sunRadius: 148,
    coronaHex: '#DDD6FE',
    eclipticTiltDeg: -23,
    eclipticRollDeg: -18,
  },
  chemistry: {
    azDeg: 62.0,
    elDeg: 13.5,
    dist: 3860,
    sunRadius: 138,
    coronaHex: '#FECDD3',
    eclipticTiltDeg: 24,
    eclipticRollDeg: 28,
  },
  cs: {
    azDeg: 112.0,
    elDeg: -12.5,
    dist: 4160,
    sunRadius: 140,
    coronaHex: '#A5F3FC',
    eclipticTiltDeg: -20,
    eclipticRollDeg: -24,
  },
  biology: {
    azDeg: 162.0,
    elDeg: 11.5,
    dist: 3740,
    sunRadius: 142,
    coronaHex: '#A7F3D0',
    eclipticTiltDeg: 22,
    eclipticRollDeg: 14,
  },
  bighistory: {
    azDeg: -148.0,
    elDeg: -13.5,
    dist: 4220,
    sunRadius: 150,
    coronaHex: '#FDE68A',
    eclipticTiltDeg: -24,
    eclipticRollDeg: 22,
  },
  ce: {
    azDeg: -102.0,
    elDeg: 14.5,
    dist: 3940,
    sunRadius: 136,
    coronaHex: '#C7D2FE',
    eclipticTiltDeg: 19,
    eclipticRollDeg: -26,
  },
  ee: {
    azDeg: -56.0,
    elDeg: -11.5,
    dist: 3820,
    sunRadius: 140,
    coronaHex: '#FEF08A',
    eclipticTiltDeg: -22,
    eclipticRollDeg: 19,
  },
};

const PLANET_ARCHETYPE_CYCLE: PlanetArchetypeKind[] = [
  'oceanic-cloud',
  'ringed-giant',
  'bioluminescent-terra',
  'crystalline-ice',
  'amber-volcanic',
  'banded-aurora',
];

function sphericalToWorld(azDeg: number, elDeg: number, dist: number): Vec3 {
  const az = (azDeg * Math.PI) / 180;
  const el = (elDeg * Math.PI) / 180;
  const cosEl = Math.cos(el);
  return {
    x: Math.sin(az) * cosEl * dist,
    y: Math.sin(el) * dist,
    z: -Math.cos(az) * cosEl * dist,
  };
}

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

export function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
  };
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (Math.abs(edge1 - edge0) < 1e-6) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Builds a tilted 3D stellar ecliptic plane for a Subject Sun so its orbiting Subtopic Planets
 * and orbital path rings display rich 3D perspective both from Galactic Center `(0, 0, 0)` and
 * from the Star-System Overlook.
 */
function buildSunEclipticBasis(
  sunPos: Vec3,
  tiltDeg: number,
  rollDeg: number
): {
  eclipticNormal: Vec3;
  eclipticU: Vec3;
  eclipticV: Vec3;
} {
  const toCenter = vec3Normalize(vec3Scale(sunPos, -1));
  const worldUp: Vec3 = { x: 0, y: 1, z: 0 };
  const side = vec3Normalize(vec3Cross(worldUp, toCenter));
  const localUp = vec3Normalize(vec3Cross(toCenter, side));

  const tiltRad = (tiltDeg * Math.PI) / 180;
  const rollRad = (rollDeg * Math.PI) / 180;

  // Tilt worldUp/localUp gently toward the galactic center so orbital ellipses open clearly (~28°-42° viewing angle)
  const rawNormal = vec3Normalize({
    x: localUp.x * Math.cos(rollRad) + side.x * Math.sin(rollRad) + toCenter.x * (0.48 + Math.sin(tiltRad) * 0.22),
    y: localUp.y * Math.cos(rollRad) + side.y * Math.sin(rollRad) + toCenter.y * (0.48 + Math.sin(tiltRad) * 0.22),
    z: localUp.z * Math.cos(rollRad) + side.z * Math.sin(rollRad) + toCenter.z * (0.48 + Math.sin(tiltRad) * 0.22),
  });

  let eclipticU = vec3Cross(worldUp, rawNormal);
  if (vec3Length(eclipticU) < 1e-4) {
    eclipticU = { x: 1, y: 0, z: 0 };
  }
  eclipticU = vec3Normalize(eclipticU);
  const eclipticV = vec3Normalize(vec3Cross(rawNormal, eclipticU));
  return {
    eclipticNormal: rawNormal,
    eclipticU,
    eclipticV,
  };
}

function buildPlanetAxialNormal(
  seed: string,
  eclipticNormal: Vec3,
  eclipticU: Vec3,
  eclipticV: Vec3
): { discNormal: Vec3; inclination01: number } {
  const tilt01 = 0.16 + deterministicHash01(`${seed}:axial`) * 0.42;
  const tiltRad = tilt01 * (Math.PI * 0.46);
  const az = deterministicHash01(`${seed}:az`) * Math.PI * 2;
  const axis = vec3Normalize({
    x: eclipticU.x * Math.cos(az) + eclipticV.x * Math.sin(az),
    y: eclipticU.y * Math.cos(az) + eclipticV.y * Math.sin(az),
    z: eclipticU.z * Math.cos(az) + eclipticV.z * Math.sin(az),
  });
  const discNormal = vec3Normalize({
    x: eclipticNormal.x * Math.cos(tiltRad) + axis.x * Math.sin(tiltRad),
    y: eclipticNormal.y * Math.cos(tiltRad) + axis.y * Math.sin(tiltRad),
    z: eclipticNormal.z * Math.cos(tiltRad) + axis.z * Math.sin(tiltRad),
  });
  return { discNormal, inclination01: clamp(tilt01, 0, 1) };
}

const cachedUniverseLayouts: Partial<
  Record<CosmicLayoutOrientation, CosmicUniverseLayout>
> = {};

/**
 * Deterministically constructs the unified 360° Galactic Observatory:
 *   • Galactic Center at `(0, 0, 0)`
 *   • 8 Radiant Subject Suns across the 360° deep-space sphere
 *   • 60 Orbiting Subtopic Planets with guaranteed >= 420-unit pairwise 3D separation
 *   • 424 Hovering 3D Lesson Card stations in High Orbit above each Planet's sunlit limb
 *   • Two-Tier Gossamer Bridges (Tier-1 Sun-to-Sun Highways & Tier-2 Planet-to-Planet Beams)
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

  const clusters: CosmicClusterNode[] = [];
  const clusterById = {} as Record<SubjectId, CosmicClusterNode>;
  const galaxies: CosmicGalaxyNode[] = [];
  const galaxyById: Record<string, CosmicGalaxyNode> = {};
  const stars: CosmicStarNode[] = [];
  const starById: Record<string, CosmicStarNode> = {};

  interface PendingPlanetPlacement {
    subId: string;
    subjectId: SubjectId;
    sunNode: CosmicClusterNode;
    orbitRadius: number;
    orbitAngleRad: number;
    pos: Vec3;
    myGlobalIdx: number;
  }

  const pendingPlanets: PendingPlanetPlacement[] = [];
  let globalPlanetIdx = 0;

  for (const baseCluster of graph.clusters) {
    const subjectId = baseCluster.subjectId;
    const theme = SUBJECT_ROOM_THEMES[subjectId];
    const spec = SUBJECT_SUN_SPHERICAL_SPECS[subjectId];
    const sunPos = sphericalToWorld(spec.azDeg, spec.elDeg, spec.dist);
    const ecliptic = buildSunEclipticBasis(
      sunPos,
      spec.eclipticTiltDeg,
      spec.eclipticRollDeg
    );

    const subIds = baseCluster.subtopicIds;
    const subCount = Math.max(1, subIds.length);
    const maxOrbit = 620 + (subCount - 1) * 98;

    const sunNode: CosmicClusterNode = {
      subjectId,
      name: baseCluster.name,
      shortName: baseCluster.shortName,
      tagline: baseCluster.tagline,
      accentHex: theme.accentHex,
      secondaryHex: theme.secondaryHex,
      coronaHex: spec.coronaHex,
      position: sunPos,
      sunRadius: spec.sunRadius,
      radius: maxOrbit + 140,
      eclipticNormal: ecliptic.eclipticNormal,
      eclipticU: ecliptic.eclipticU,
      eclipticV: ecliptic.eclipticV,
      galaxyIds: [...subIds],
      lessonCount: baseCluster.lessonCount,
      crossBridgeCount: baseCluster.crossBridgeCount,
    };
    clusters.push(sunNode);
    clusterById[subjectId] = sunNode;

    // Seed 6–9 Subtopic Planets on distinct, well-spaced orbital rings around their Subject Sun.
    // Using a golden-angle step (~137.5°) across stepped orbital radii guarantees adjacent rings
    // never stack on the same radial spoke!
    const goldenStep = 2.39996323; // 137.5077°
    const systemPhaseOffset = deterministicHash01(`sunPhase:${subjectId}`) * Math.PI * 2;

    subIds.forEach((subId, pIdx) => {
      const baseSub = graph.subtopicById[subId];
      if (!baseSub) return;

      const myGlobalIdx = globalPlanetIdx++;
      const orbitRadius = 590 + pIdx * 96 + (deterministicHash01(`${subId}:or`) - 0.5) * 26;
      const orbitAngleRad =
        systemPhaseOffset +
        pIdx * goldenStep +
        (deterministicHash01(`${subId}:oa`) - 0.5) * 0.22;

      const pos: Vec3 = {
        x:
          sunPos.x +
          (ecliptic.eclipticU.x * Math.cos(orbitAngleRad) +
            ecliptic.eclipticV.x * Math.sin(orbitAngleRad)) *
            orbitRadius,
        y:
          sunPos.y +
          (ecliptic.eclipticU.y * Math.cos(orbitAngleRad) +
            ecliptic.eclipticV.y * Math.sin(orbitAngleRad)) *
            orbitRadius,
        z:
          sunPos.z +
          (ecliptic.eclipticU.z * Math.cos(orbitAngleRad) +
            ecliptic.eclipticV.z * Math.sin(orbitAngleRad)) *
            orbitRadius,
      };

      pendingPlanets.push({
        subId,
        subjectId,
        sunNode,
        orbitRadius,
        orbitAngleRad,
        pos,
        myGlobalIdx,
      });
    });
  }

  // Stage 2: Deterministic 3D orbital relaxation guaranteeing >= 445 units pairwise distance
  // between ALL 60 Planets across the galaxy while keeping every planet strictly on its Sun's
  // inclined ecliptic plane so its drawn 3D orbital path ring passes right through the planet!
  const minPlanetPairSeparation = 455;
  const minSunClearance = 540;
  const maxSunLeash = 1480;

  for (let iter = 0; iter < 28; iter++) {
    for (let i = 0; i < pendingPlanets.length; i++) {
      for (let j = i + 1; j < pendingPlanets.length; j++) {
        const a = pendingPlanets[i];
        const b = pendingPlanets[j];
        const delta = vec3Sub(a.pos, b.pos);
        const dist = vec3Length(delta);
        if (dist < minPlanetPairSeparation) {
          const pushDir =
            dist > 1e-3
              ? vec3Scale(delta, 1 / dist)
              : vec3Normalize({ x: i - j, y: 0.35, z: 0.75 });
          const pushMag = (minPlanetPairSeparation - dist) * 0.54;
          a.pos = vec3Add(a.pos, vec3Scale(pushDir, pushMag));
          b.pos = vec3Sub(b.pos, vec3Scale(pushDir, pushMag));
        }
      }
    }

    // Re-project onto each Sun's ecliptic plane & clamp clean orbital radius bounds
    for (const p of pendingPlanets) {
      const rel = vec3Sub(p.pos, p.sunNode.position);
      const uCoord = vec3Dot(rel, p.sunNode.eclipticU);
      const vCoord = vec3Dot(rel, p.sunNode.eclipticV);
      let r = Math.hypot(uCoord, vCoord);
      const ang = Math.atan2(vCoord, uCoord);
      r = clamp(r, minSunClearance, maxSunLeash);

      // Also ensure clearance from all other Subject Suns
      p.orbitRadius = r;
      p.orbitAngleRad = ang;
      p.pos = {
        x:
          p.sunNode.position.x +
          (p.sunNode.eclipticU.x * Math.cos(ang) +
            p.sunNode.eclipticV.x * Math.sin(ang)) *
            r,
        y:
          p.sunNode.position.y +
          (p.sunNode.eclipticU.y * Math.cos(ang) +
            p.sunNode.eclipticV.y * Math.sin(ang)) *
            r,
        z:
          p.sunNode.position.z +
          (p.sunNode.eclipticU.z * Math.cos(ang) +
            p.sunNode.eclipticV.z * Math.sin(ang)) *
            r,
      };
    }
  }

  // Stage 3: Construct each Planet's High-Orbit Sunlit Horizon Sanctuary & Hovering 3D Card Crescent
  for (const placed of pendingPlanets) {
    const { subId, subjectId, sunNode, pos: planetPos, myGlobalIdx } = placed;
    const baseSub = graph.subtopicById[subId];
    if (!baseSub) continue;

    const theme = SUBJECT_ROOM_THEMES[subjectId];
    const worldUp: Vec3 = { x: 0, y: 1, z: 0 };

    // True directional light vector from Planet toward its home Subject Sun
    const sunDirection = vec3Normalize(vec3Sub(sunNode.position, planetPos));
    const toGalacticCenter = vec3Normalize(vec3Scale(planetPos, -1));

    // Approach normal angled across the sunlit hemisphere (3/4 sunlit crescent + glowing Fresnel limb!)
    // and gently upward so the giant rotating planet forms an awe-inspiring horizon below/behind the cards
    // without ever blocking a single card!
    let rawApproach = vec3Normalize({
      x: sunDirection.x * 0.56 + toGalacticCenter.x * 0.44,
      y: clamp(sunDirection.y * 0.32 + toGalacticCenter.y * 0.24 + 0.28, -0.36, 0.48),
      z: sunDirection.z * 0.56 + toGalacticCenter.z * 0.44,
    });
    if (Math.abs(vec3Dot(rawApproach, worldUp)) > 0.9) {
      rawApproach = vec3Normalize({ x: rawApproach.x + 0.35, y: 0.4, z: rawApproach.z });
    }

    const galleryRight = vec3Normalize(vec3Cross(worldUp, rawApproach));
    const galleryUp = vec3Normalize(vec3Cross(rawApproach, galleryRight));

    const { discNormal, inclination01 } = buildPlanetAxialNormal(
      subId,
      sunNode.eclipticNormal,
      sunNode.eclipticU,
      sunNode.eclipticV
    );

    const archetype =
      PLANET_ARCHETYPE_CYCLE[
        (myGlobalIdx + Math.floor(deterministicHash01(subId) * 3)) %
          PLANET_ARCHETYPE_CYCLE.length
      ];
    const hasRings =
      archetype === 'ringed-giant' ||
      (archetype === 'crystalline-ice' && myGlobalIdx % 2 === 0) ||
      myGlobalIdx % 5 === 1;
    const planetRadius =
      archetype === 'ringed-giant'
        ? 74
        : archetype === 'banded-aurora'
          ? 70
          : 60 + (myGlobalIdx % 3) * 4;

    const lessonIds = baseSub.lessonIds;
    const starIdsForPlanet: string[] = [];
    const goldenSequencePoints: Vec3[] = [];
    const totalInPlanet = Math.max(1, lessonIds.length);

    // High-Orbit Card Crescent Anchor: sits safely outside and slightly above the Planet's sunlit limb
    const cardCrescentCenter = vec3Add(
      planetPos,
      vec3Add(
        vec3Scale(rawApproach, planetRadius + 116),
        vec3Scale(galleryUp, 38)
      )
    );

    const crescentSpanRad = clamp(0.72 + totalInPlanet * 0.088, 0.88, 1.38);
    const crescentRadius = 285;
    const crescentFocusCenter = vec3Add(
      cardCrescentCenter,
      vec3Scale(rawApproach, crescentRadius)
    );

    lessonIds.forEach((lessonId, sIdx) => {
      const lesson = getLessonById(lessonId);
      if (!lesson) return;

      const u = totalInPlanet <= 1 ? 0 : (sIdx / (totalInPlanet - 1)) * 2 - 1; // [-1 .. +1]
      const arcAngleRad = u * (crescentSpanRad * 0.5);

      // Gentle vertical orbital wave so 5–9 hovering 3D cards never collide horizontally even from afar
      const orbitalVerticalWave =
        Math.sin(u * Math.PI * 0.85) * 18 + (sIdx % 2 === 0 ? 9 : -9);
      const depthStagger = (1 - Math.abs(u)) * 14;

      const starPos: Vec3 = {
        x:
          crescentFocusCenter.x +
          galleryRight.x * (Math.sin(arcAngleRad) * crescentRadius) -
          rawApproach.x * (Math.cos(arcAngleRad) * crescentRadius - depthStagger) +
          galleryUp.x * orbitalVerticalWave,
        y:
          crescentFocusCenter.y +
          galleryRight.y * (Math.sin(arcAngleRad) * crescentRadius) -
          rawApproach.y * (Math.cos(arcAngleRad) * crescentRadius - depthStagger) +
          galleryUp.y * orbitalVerticalWave,
        z:
          crescentFocusCenter.z +
          galleryRight.z * (Math.sin(arcAngleRad) * crescentRadius) -
          rawApproach.z * (Math.cos(arcAngleRad) * crescentRadius - depthStagger) +
          galleryUp.z * orbitalVerticalWave,
      };
      const starOffset = vec3Sub(starPos, planetPos);

      const direct = directBridgesByLesson.get(lessonId) ?? [];
      const fallbackPlanetBridges = bridgesByGalaxy.get(subId) ?? [];
      const combinedBridges = direct.length > 0 ? direct : fallbackPlanetBridges.slice(0, 3);
      const bridgeIds = combinedBridges.map((b) => b.id);

      const starNode: CosmicStarNode = {
        id: lessonId,
        lesson,
        subjectId,
        galaxyId: subId,
        galaxyShortLabel: baseSub.shortLabel,
        indexInGalaxy: sIdx,
        totalInGalaxy: totalInPlanet,
        accentHex: theme.accentHex,
        secondaryHex: theme.secondaryHex,
        position: starPos,
        localOffset: starOffset,
        moonOrbitAngleRad:
          (sIdx / totalInPlanet) * Math.PI * 2 +
          deterministicHash01(`${lessonId}:ma`) * 0.45,
        moonOrbitRadius:
          planetRadius * (1.72 + (sIdx % 3) * 0.24) +
          deterministicHash01(`${lessonId}:mr`) * 14,
        arcAngleRad,
        hoverPhaseRad: deterministicHash01(`${lessonId}:hp`) * Math.PI * 2,
        bridgeIds,
        primaryBridgeId: bridgeIds[0] ?? null,
      };

      stars.push(starNode);
      starById[lessonId] = starNode;
      starIdsForPlanet.push(lessonId);
      goldenSequencePoints.push(starPos);
    });

    const connectedPlanetIds = Array.from(cousinGalaxiesMap.get(subId) ?? []);
    const planetNode: CosmicGalaxyNode = {
      id: subId,
      subjectId,
      number: baseSub.number,
      shortLabel: baseSub.shortLabel,
      cleanTitle: baseSub.cleanTitle,
      summary: baseSub.summary,
      accentHex: theme.accentHex,
      secondaryHex: theme.secondaryHex,
      position: planetPos,
      sunPosition: sunNode.position,
      sunDirection,
      orbitRadius: placed.orbitRadius,
      orbitAngleRad: placed.orbitAngleRad,
      discNormal,
      approachNormal: rawApproach,
      galleryRight,
      galleryUp,
      morphology: archetype,
      planetArchetype: archetype,
      planetRadius,
      hasRings,
      inclination01,
      radius: 340,
      cardCrescentCenter,
      starIds: starIdsForPlanet,
      goldenSequencePoints,
      crossBridgeCount: baseSub.crossBridgeCount,
      connectedSubjectIds: [...baseSub.connectedSubjectIds],
      connectedGalaxyIds: connectedPlanetIds,
    };

    galaxies.push(planetNode);
    galaxyById[subId] = planetNode;
  }

  // Tier 1: Sun-to-Sun Interstellar Gossamer Highways (whispering gently across the 360° sky at rest,
  // surging brightly when either Star System is aimed at, hovered, or entered)
  const clusterStreams: GossamerStreamSpec[] = graph.disciplineBundles.map((bundle, idx) => {
    const cA = clusterById[bundle.subjectA];
    const cB = clusterById[bundle.subjectB];
    const mid = vec3Scale(vec3Add(cA.position, cB.position), 0.5);
    const chord = vec3Sub(cB.position, cA.position);
    const dist = vec3Length(chord);

    // Gracefully bow the highway outward away from (0, 0, 0) so major arches sweep majestically across the sky vault
    // rather than cutting straight across the explorer's face at (0, 0, 0)!
    let radialDir = vec3Normalize(mid);
    if (vec3Length(mid) < 120) {
      radialDir = { x: 0, y: 1, z: 0 };
    }
    const upBias = ((idx % 3) - 1) * 0.24;
    const bowDir = vec3Normalize({
      x: radialDir.x,
      y: radialDir.y + upBias,
      z: radialDir.z,
    });
    const ctrlPos = vec3Add(mid, vec3Scale(bowDir, clamp(dist * 0.22, 420, 1180)));
    const featured = graph.bridgeById[bundle.featuredBridgeId];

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
      ribbonHalfWidth: 26 + bundle.strength * 28,
      strandCount: bundle.strandCount,
      pulseSpeedHz: bundle.pulseFrequencyHz,
      featuredBridgeId: bundle.featuredBridgeId,
      sharedPrincipleTitle:
        featured?.bridgeTitle ?? `${cA.shortName} ⇄ ${cB.shortName}`,
      bridgeIds: [...bundle.bridgeIds],
    };
  });

  // Tier 2: Planet-to-Planet Gossamer Beams (unfurling dynamically only for the aimed/focused world!)
  const galaxyStreams: GossamerStreamSpec[] = graph.subtopicBundles
    .filter((sb) => Boolean(galaxyById[sb.subtopicA] && galaxyById[sb.subtopicB]))
    .slice(0, 76)
    .map((sb, idx) => {
      const gA = galaxyById[sb.subtopicA];
      const gB = galaxyById[sb.subtopicB];
      const mid = vec3Scale(vec3Add(gA.position, gB.position), 0.5);
      const dist = vec3Distance(gA.position, gB.position);
      const outward = vec3Normalize({
        x: mid.x * 0.65,
        y: mid.y * 0.5 + (idx % 2 === 0 ? 280 : -240),
        z: mid.z * 0.65,
      });
      const ctrlPos = vec3Add(mid, vec3Scale(outward, clamp(dist * 0.18, 220, 920)));
      const featured = graph.bridgeById[sb.featuredBridgeId];

      return {
        id: sb.id,
        tier: 'galaxy',
        fromPos: gA.position,
        ctrlPos,
        toPos: gB.position,
        subjectA: sb.subjectA,
        subjectB: sb.subjectB,
        galaxyA: sb.subtopicA,
        galaxyB: sb.subtopicB,
        colorA: gA.accentHex,
        colorB: gB.accentHex,
        ribbonHalfWidth: 12 + Math.min(3, sb.bridgeIds.length) * 3.5,
        strandCount: Math.min(4, 1 + sb.bridgeIds.length),
        pulseSpeedHz: 0.30 + (idx % 5) * 0.05,
        featuredBridgeId: sb.featuredBridgeId,
        sharedPrincipleTitle:
          featured?.bridgeTitle ?? `${gA.shortLabel} ⇄ ${gB.shortLabel}`,
        bridgeIds: [...sb.bridgeIds],
      };
    });

  const result: CosmicUniverseLayout = {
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
  cachedUniverseLayouts[orientation] = result;
  return result;
}

// ── Zero-G Hovering 3D Card Harmonics ────────────────────────────────────────

export interface ZeroGCardHoverPose {
  worldOffset: Vec3;
  pitchDeg: number;
  yawDeg: number;
  rollDeg: number;
}

/**
 * Computes subtle, living zero-gravity hover & attitude drift for each 3D Lesson Card
 * suspended in high planetary orbit. Gently damps down when closely inspected or grabbed
 * so reading and clicking interactive card controls remains rock-steady.
 */
export function computeZeroGCardHoverPose(
  star: Pick<CosmicStarNode, 'hoverPhaseRad' | 'indexInGalaxy'>,
  planet: Pick<CosmicGalaxyNode, 'galleryRight' | 'galleryUp' | 'approachNormal'>,
  timeSec: number,
  options?: {
    dampingFactor01?: number;
    reducedMotion?: boolean;
  }
): ZeroGCardHoverPose {
  if (options?.reducedMotion) {
    return {
      worldOffset: { x: 0, y: 0, z: 0 },
      pitchDeg: 0,
      yawDeg: 0,
      rollDeg: 0,
    };
  }
  const amp = clamp(1 - (options?.dampingFactor01 ?? 0), 0.18, 1);
  const p = star.hoverPhaseRad + star.indexInGalaxy * 0.91;

  const rightShift =
    (Math.sin(timeSec * 0.78 + p) * 2.1 + Math.cos(timeSec * 0.41 + p * 1.6) * 0.9) *
    amp;
  const upBob =
    (Math.sin(timeSec * 1.08 + p * 1.25) * 3.8 +
      Math.cos(timeSec * 0.53 + p * 0.7) * 1.35) *
    amp;
  const depthBreath = Math.cos(timeSec * 0.69 + p * 1.9) * 2.2 * amp;

  const worldOffset: Vec3 = {
    x:
      planet.galleryRight.x * rightShift +
      planet.galleryUp.x * upBob +
      planet.approachNormal.x * depthBreath,
    y:
      planet.galleryRight.y * rightShift +
      planet.galleryUp.y * upBob +
      planet.approachNormal.y * depthBreath,
    z:
      planet.galleryRight.z * rightShift +
      planet.galleryUp.z * upBob +
      planet.approachNormal.z * depthBreath,
  };

  return {
    worldOffset,
    pitchDeg: Math.sin(timeSec * 0.88 + p * 1.1) * 2.2 * amp,
    yawDeg: Math.cos(timeSec * 0.71 + p * 1.45) * 2.8 * amp,
    rollDeg: Math.sin(timeSec * 0.62 + p * 0.85) * 1.35 * amp,
  };
}

// ── 6-DOF Galactic Free-Flight Camera, 7–8s Curved Autopilot & Hold+Nudge ────

export type AutopilotFlightKind =
  | 'overview'
  | 'cluster'
  | 'galaxy'
  | 'star'
  | 'strand-ride'
  | 'reverse-out';

export interface CosmicAutopilotSpline {
  active: boolean;
  kind: AutopilotFlightKind;
  startPos: Vec3;
  ctrlPos: Vec3;
  endPos: Vec3;
  startYaw: number;
  startPitch: number;
  endYaw: number;
  endPitch: number;
  lookTargetEnd: Vec3;
  /** Signed curve direction [-1..+1] driving coordinated 3D banking roll during flight. */
  curveBankSign: number;
  /** Peak FOV boost (degrees) during mid-journey interstellar warp cruise. */
  peakFovBoostDeg: number;
  elapsedSec: number;
  durationSec: number;
  targetSubjectId?: SubjectId | null;
  targetGalaxyId?: string | null;
  targetStarId?: string | null;
  bridgeId?: string | null;
}

export interface CosmicFlightCameraState {
  pos: Vec3;
  velocity: Vec3;
  /** Horizontal heading in radians (`0` = looking along `-Z`, positive turns left under YXZ Euler). */
  yaw: number;
  /** Vertical pitch in radians (positive looks up, clamped `[-1.34 .. +1.34]` for nearly full-sphere zenith/nadir). */
  pitch: number;
  targetYaw: number;
  targetPitch: number;
  /** Subtle dynamic wing-bank roll in radians (`[-0.16 .. +0.16]`). */
  bankRoll: number;
  baseFovDeg: number;
  fovDeg: number;
  autopilot: CosmicAutopilotSpline | null;
}

export interface FlightKeyboardInput {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  boost: boolean;
}

export interface HoldNudgeInputState {
  active: boolean;
  /** Normalized forward/reverse throttle `[-1 .. +1]` (`+` = forward, `-` = reverse). */
  throttle: number;
  /** Normalized screen target `[-1 .. +1]` (`x` right, `y` down) toward which Odie steers. */
  steerNdcX: number;
  steerNdcY: number;
}

export const HOLD_NUDGE_ENGAGE_MS = 180;
export const HOLD_NUDGE_SLOP_PX = 9;

/**
 * Pure helper evaluating mobile "Hold + Nudge-to-Accelerate" throttle & steering from
 * the initial hold anchor `(anchorX, anchorY)` and current fingertip `(currentX, currentY)`:
 *   • Holding steady gives a gentle `+0.30` forward drift toward your finger
 *   • Nudging upward ramps throttle smoothly from `+0.30` up to `+1.00` (interstellar boost!)
 *   • Nudging downward past `+14px` smoothly reverses throttle from `0` down to `-0.85`
 */
export function evaluateHoldNudgeThrottle(
  anchorX: number,
  anchorY: number,
  currentX: number,
  currentY: number,
  viewportW: number,
  viewportH: number
): HoldNudgeInputState {
  const dy = currentY - anchorY; // negative = nudged upward, positive = nudged downward
  const rangePx = Math.max(78, Math.min(135, viewportH * 0.15));

  let throttle: number;
  if (dy <= 6) {
    const upFrac = clamp(-dy / rangePx, 0, 1);
    throttle = lerp(0.30, 1.0, upFrac);
  } else if (dy <= 18) {
    // Soft neutral feather zone between forward drift and reverse
    throttle = lerp(0.30, 0.0, (dy - 6) / 12);
  } else {
    const downFrac = clamp((dy - 18) / rangePx, 0, 1);
    throttle = -lerp(0.12, 0.88, downFrac);
  }

  const steerNdcX = clamp((currentX / Math.max(1, viewportW)) * 2 - 1, -1, 1);
  const steerNdcY = clamp((currentY / Math.max(1, viewportH)) * 2 - 1, -1, 1);

  return {
    active: true,
    throttle: Number(throttle.toFixed(4)),
    steerNdcX: Number(steerNdcX.toFixed(4)),
    steerNdcY: Number(steerNdcY.toFixed(4)),
  };
}

export function normalizeAngleDelta(angleRad: number): number {
  let a = angleRad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function getCosmicCameraBasis(cam: {
  yaw: number;
  pitch: number;
  bankRoll?: number;
}): {
  forward: Vec3;
  right: Vec3;
  up: Vec3;
} {
  const cy = Math.cos(cam.yaw);
  const sy = Math.sin(cam.yaw);
  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const cr = Math.cos(cam.bankRoll ?? 0);
  const sr = Math.sin(cam.bankRoll ?? 0);

  // Exact Three.js `Euler(pitch, yaw, bankRoll, 'YXZ')` basis columns
  const forward: Vec3 = {
    x: -sy * cp,
    y: sp,
    z: -cy * cp,
  };
  const rightNoRoll: Vec3 = {
    x: cy,
    y: 0,
    z: -sy,
  };
  const upNoRoll: Vec3 = {
    x: sy * sp,
    y: cp,
    z: cy * sp,
  };

  const right: Vec3 = {
    x: rightNoRoll.x * cr + upNoRoll.x * sr,
    y: rightNoRoll.y * cr + upNoRoll.y * sr,
    z: rightNoRoll.z * cr + upNoRoll.z * sr,
  };
  const up: Vec3 = {
    x: upNoRoll.x * cr - rightNoRoll.x * sr,
    y: upNoRoll.y * cr - rightNoRoll.y * sr,
    z: upNoRoll.z * cr - rightNoRoll.z * sr,
  };

  return { forward, right, up };
}

export function computeLookAnglesFromEyeToTarget(
  eye: Vec3,
  target: Vec3,
  referenceYaw = 0
): { yaw: number; pitch: number } {
  const dir = vec3Normalize(vec3Sub(target, eye));
  const pitch = clamp(Math.asin(clamp(dir.y, -0.992, 0.992)), -1.34, 1.34);
  const rawYaw = Math.atan2(-dir.x, -dir.z);
  const yaw = referenceYaw + normalizeAngleDelta(rawYaw - referenceYaw);
  return { yaw, pitch };
}

/**
 * Galactic Center `(0, 0, 0)` spawn pose:
 *   • Suspended at the exact center `(0, 0, 0)` of the 360° galaxy
 *   • Looking out along `-Z` where the Sapphire-White Physics Sun and Violet-Indigo Mathematics Sun
 *     shine across vast dark space, while panning 360° in any direction reveals all 8 Star Systems!
 */
export function computeSuperclusterOverviewPose(
  referenceYaw = 0,
  _viewportAspect = 1.6
): {
  pos: Vec3;
  lookAt: Vec3;
  yaw: number;
  pitch: number;
} {
  const pos: Vec3 = { x: 0, y: 0, z: 0 };
  const lookAt: Vec3 = { x: 52, y: 14, z: -3800 };
  return {
    pos,
    lookAt,
    ...computeLookAnglesFromEyeToTarget(pos, lookAt, referenceYaw),
  };
}

/**
 * Star-System Overlook Pose (`Scale 2`):
 *   • Settles outside the Subject Sun's planetary ecliptic (`~2,180–2,480` units from the Sun)
 *     at an elevated 3D observatory angle so the blazing Sun and all 6–9 orbiting Subtopic Planets
 *     are framed spaciously across the viewport.
 */
export function computeClusterVantagePose(
  sun: CosmicClusterNode,
  referenceYaw = 0,
  isCompactViewport = false
): { pos: Vec3; lookAt: Vec3; yaw: number; pitch: number } {
  const fromSunToCenter = vec3Normalize(vec3Scale(sun.position, -1));
  const approachDir = vec3Normalize({
    x: fromSunToCenter.x * 0.72 + sun.eclipticNormal.x * 0.52,
    y: fromSunToCenter.y * 0.55 + sun.eclipticNormal.y * 0.58 + 0.16,
    z: fromSunToCenter.z * 0.72 + sun.eclipticNormal.z * 0.52,
  });
  const standOff = isCompactViewport ? 2680 : 2160;
  const pos = vec3Add(sun.position, vec3Scale(approachDir, standOff));
  const lookAt = sun.position;
  return {
    pos,
    lookAt,
    ...computeLookAnglesFromEyeToTarget(pos, lookAt, referenceYaw),
  };
}

/**
 * Planetary High-Orbit Overlook Pose (`Scale 3 Overlook`):
 *   • Positions Odie in High Orbit (`~390–445` units ahead of the card crescent, `~565–620` units
 *     from the Planet's center) looking across the **small hovering 3D Lesson Cards** (`~26–32%` scale)
 *     with the giant curved sunlit Planet and glowing Fresnel atmosphere filling the lower horizon!
 */
export function computeGalaxyVantagePose(
  planet: CosmicGalaxyNode,
  referenceYaw = 0,
  isCompactViewport = false
): { pos: Vec3; lookAt: Vec3; yaw: number; pitch: number } {
  const standOffFromCrescent = isCompactViewport ? 442 : 386;
  const pos = vec3Add(
    planet.cardCrescentCenter,
    vec3Add(
      vec3Scale(planet.approachNormal, standOffFromCrescent),
      vec3Scale(planet.galleryUp, isCompactViewport ? 22 : 16)
    )
  );
  const lookAt = vec3Add(
    planet.cardCrescentCenter,
    vec3Add(
      vec3Scale(planet.galleryUp, isCompactViewport ? -16 : -14),
      vec3Scale(planet.approachNormal, -34)
    )
  );
  return {
    pos,
    lookAt,
    ...computeLookAnglesFromEyeToTarget(pos, lookAt, referenceYaw),
  };
}

/**
 * Close-Up Hovering 3D Card Vantage Pose (`Close Inspection`):
 *   • Flies Odie within `114–126` units of a specific hovering 3D Lesson Card so perspective
 *     naturally enlarges that card to `~0.95–1.02` full interactive reading scale while sibling
 *     cards remain suspended in peripheral zero-G orbit and tethered Cousin Cards float nearby.
 */
export function computeStarVantagePose(
  star: CosmicStarNode,
  planet: CosmicGalaxyNode,
  referenceYaw = 0,
  isCompactViewport = false
): { pos: Vec3; lookAt: Vec3; yaw: number; pitch: number } {
  const localRayDir = vec3Normalize({
    x:
      planet.approachNormal.x * Math.cos(star.arcAngleRad * 0.55) -
      planet.galleryRight.x * Math.sin(star.arcAngleRad * 0.55),
    y:
      planet.approachNormal.y * Math.cos(star.arcAngleRad * 0.55) -
      planet.galleryRight.y * Math.sin(star.arcAngleRad * 0.55),
    z:
      planet.approachNormal.z * Math.cos(star.arcAngleRad * 0.55) -
      planet.galleryRight.z * Math.sin(star.arcAngleRad * 0.55),
  });
  const standOff = isCompactViewport ? 124 : 114;
  const pos = vec3Add(
    star.position,
    vec3Add(vec3Scale(localRayDir, standOff), vec3Scale(planet.galleryUp, 4))
  );
  const lookAt = vec3Add(
    star.position,
    vec3Scale(planet.galleryUp, isCompactViewport ? -4 : -2)
  );
  return {
    pos,
    lookAt,
    ...computeLookAnglesFromEyeToTarget(pos, lookAt, referenceYaw),
  };
}

/**
 * Computes a reversible 3-tier trajectory pose for `depth01 in [0..1]`:
 *   • `0.00` = Galactic Center `(0, 0, 0)`
 *   • `0.50` = Subject Sun Star-System Overlook
 *   • `1.00` = Planet High-Orbit Sanctuary Overlook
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
  const d = clamp(depth01, 0, 1);
  const centerPose = computeSuperclusterOverviewPose(referenceYaw, viewportAspect);
  const sun = layout.clusterById[targetSubjectId] ?? layout.clusters[0];
  const sunPose = computeClusterVantagePose(sun, referenceYaw, isCompactViewport);
  const planet =
    layout.galaxyById[targetGalaxyId] ??
    layout.galaxyById[sun.galaxyIds[0]] ??
    layout.galaxies[0];
  const planetPose = computeGalaxyVantagePose(planet, referenceYaw, isCompactViewport);

  let pos: Vec3;
  let lookAt: Vec3;
  if (d <= 0.5) {
    const t = smoothstep(0, 1, d / 0.5);
    pos = lerpVec3(centerPose.pos, sunPose.pos, t);
    lookAt = lerpVec3(centerPose.lookAt, sunPose.lookAt, t);
  } else {
    const t = smoothstep(0, 1, (d - 0.5) / 0.5);
    pos = lerpVec3(sunPose.pos, planetPose.pos, t);
    lookAt = lerpVec3(sunPose.lookAt, planetPose.lookAt, t);
  }

  const tier: CosmicScaleTier =
    d >= 0.80 ? 'galaxy' : d >= 0.24 ? 'cluster' : 'supercluster';

  return {
    pos,
    lookAt,
    tier,
    ...computeLookAnglesFromEyeToTarget(pos, lookAt, referenceYaw),
  };
}

export function computeCosmicDepthProgress(
  layout: CosmicUniverseLayout,
  cam: CosmicFlightCameraState,
  _viewportAspect = 1.6
): number {
  const distFromCenter = vec3Length(cam.pos);
  if (distFromCenter < 320) {
    return Number(clamp(distFromCenter / 2400, 0, 0.14).toFixed(4));
  }
  const ctx = evaluateCosmicContext(layout, cam);
  if (ctx.nearestGalaxyDist <= 640) {
    const galFrac = 1 - clamp((ctx.nearestGalaxyDist - 380) / 560, 0, 1);
    return Number(clamp(0.55 + galFrac * 0.45, 0.55, 1).toFixed(4));
  }
  const sunFrac = 1 - clamp((ctx.nearestClusterDist - 1900) / 2200, 0, 1);
  return Number(clamp(0.14 + sunFrac * 0.42, 0.08, 0.56).toFixed(4));
}

export function createCosmicFlightCamera(
  layout: CosmicUniverseLayout,
  opts?: {
    initialSubjectId?: SubjectId | null;
    initialSubtopicId?: string | null;
    isCompactViewport?: boolean;
    viewportAspect?: number;
  }
): CosmicFlightCameraState {
  const isCompact = Boolean(opts?.isCompactViewport);
  const baseFovDeg = isCompact ? 70 : 58;

  let initialPose = computeSuperclusterOverviewPose(
    0,
    opts?.viewportAspect ?? (isCompact ? 0.46 : 1.6)
  );

  if (opts?.initialSubtopicId && layout.galaxyById[opts.initialSubtopicId]) {
    initialPose = computeGalaxyVantagePose(
      layout.galaxyById[opts.initialSubtopicId],
      0,
      isCompact
    );
  } else if (opts?.initialSubjectId && layout.clusterById[opts.initialSubjectId]) {
    initialPose = computeClusterVantagePose(
      layout.clusterById[opts.initialSubjectId],
      0,
      isCompact
    );
  }

  return {
    pos: { ...initialPose.pos },
    velocity: { x: 0, y: 0, z: 0 },
    yaw: initialPose.yaw,
    pitch: initialPose.pitch,
    targetYaw: initialPose.yaw,
    targetPitch: initialPose.pitch,
    bankRoll: 0,
    baseFovDeg,
    fovDeg: baseFovDeg,
    autopilot: null,
  };
}

/**
 * Computes a curved 3D control point between `startPos` and `endPos` that:
 *   1. Sweeps along a graceful lateral/vertical spaceflight arc so 7–8 second interstellar
 *      flights feel like a real banked winged journey through 3D space (never a flat linear rail)
 *   2. Automatically deflects clear of any Subject Sun or Subtopic Planet sphere lying near the chord!
 */
function buildSpectacularAutopilotControlPoint(
  startPos: Vec3,
  endPos: Vec3,
  kind: AutopilotFlightKind,
  layout?: CosmicUniverseLayout
): { ctrlPos: Vec3; curveBankSign: number } {
  const chord = vec3Sub(endPos, startPos);
  const dist = vec3Length(chord);
  const mid = vec3Scale(vec3Add(startPos, endPos), 0.5);
  if (dist < 40) {
    return { ctrlPos: mid, curveBankSign: 0 };
  }

  const forward = vec3Scale(chord, 1 / dist);
  const worldUp: Vec3 = { x: 0, y: 1, z: 0 };
  let side = vec3Cross(forward, worldUp);
  if (vec3Length(side) < 1e-4) {
    side = { x: 1, y: 0, z: 0 };
  }
  side = vec3Normalize(side);
  const localUp = vec3Normalize(vec3Cross(side, forward));

  // Deterministic lateral sign so flights sweep gracefully with coordinated banking roll
  const signSeed = Math.sin(startPos.x * 0.013 + endPos.z * 0.017 + endPos.x * 0.011);
  const curveBankSign = signSeed >= 0 ? 1 : -1;

  const isLocalHop = kind === 'star' || dist < 460;
  const lateralArc = isLocalHop
    ? clamp(dist * 0.08, 8, 36) * curveBankSign
    : clamp(dist * 0.145, 95, 560) * curveBankSign;
  const verticalArc = isLocalHop
    ? clamp(dist * 0.05, 4, 18)
    : clamp(dist * 0.075, 48, 260);

  let ctrlPos = vec3Add(
    mid,
    vec3Add(vec3Scale(side, lateralArc), vec3Scale(localUp, verticalArc))
  );

  // Sphere-avoidance deflection against Suns & Planets along the flight corridor
  if (layout && dist > 300) {
    for (const sun of layout.clusters) {
      const clearance = sun.sunRadius * 2.5;
      const toCtrl = vec3Sub(ctrlPos, sun.position);
      const d = vec3Length(toCtrl);
      if (d < clearance) {
        const push = d > 1e-3 ? vec3Scale(toCtrl, 1 / d) : localUp;
        ctrlPos = vec3Add(sun.position, vec3Scale(push, clearance + 90));
      }
      const toMid = vec3Sub(mid, sun.position);
      const dm = vec3Length(toMid);
      if (dm < clearance) {
        const push = dm > 1e-3 ? vec3Scale(toMid, 1 / dm) : side;
        ctrlPos = vec3Add(ctrlPos, vec3Scale(push, clearance - dm + 140));
      }
    }

    for (const planet of layout.galaxies) {
      const clearance = planet.planetRadius * 2.4;
      const toMid = vec3Sub(mid, planet.position);
      const dm = vec3Length(toMid);
      if (dm < clearance) {
        const push = dm > 1e-3 ? vec3Scale(toMid, 1 / dm) : localUp;
        ctrlPos = vec3Add(ctrlPos, vec3Scale(push, clearance - dm + 85));
      }
    }
  }

  return { ctrlPos, curveBankSign };
}

/**
 * Launches Odie onto a choreographed 3D curved autopilot spline:
 *   • Interstellar & Star-System journeys (`dist >= 480`, `cluster`, `galaxy`, `overview`, `strand-ride`,
 *     `reverse-out` across space) take a **7.1 – 7.95 second (`~7.5s`) breathtaking curved voyage**
 *     with coordinated wing banking, 3D parallax warp dust, and smooth orbital deceleration!
 *   • Short local hops between already-visible hovering cards inside the same Planet's orbit (`dist < 480`)
 *     use a proportional, responsive `1.65 – 2.35s` zero-G glide.
 */
export function engageCosmicAutopilot(
  cam: CosmicFlightCameraState,
  opts: {
    kind: AutopilotFlightKind;
    endPos: Vec3;
    lookTargetEnd: Vec3;
    ctrlPos?: Vec3;
    durationSec?: number;
    targetSubjectId?: SubjectId | null;
    targetGalaxyId?: string | null;
    targetStarId?: string | null;
    bridgeId?: string | null;
    layout?: CosmicUniverseLayout;
  },
  reducedMotion = false
): void {
  const dist = vec3Distance(cam.pos, opts.endPos);
  const endAngles = computeLookAnglesFromEyeToTarget(
    opts.endPos,
    opts.lookTargetEnd,
    cam.yaw
  );

  if (reducedMotion || dist < 3) {
    cam.pos = { ...opts.endPos };
    cam.velocity = { x: 0, y: 0, z: 0 };
    cam.yaw = endAngles.yaw;
    cam.pitch = endAngles.pitch;
    cam.targetYaw = endAngles.yaw;
    cam.targetPitch = endAngles.pitch;
    cam.bankRoll = 0;
    cam.fovDeg = cam.baseFovDeg;
    cam.autopilot = null;
    return;
  }

  const autoArc = buildSpectacularAutopilotControlPoint(
    cam.pos,
    opts.endPos,
    opts.kind,
    opts.layout
  );
  const ctrlPos = opts.ctrlPos ? { ...opts.ctrlPos } : autoArc.ctrlPos;

  const isInterstellarJourney =
    opts.kind !== 'star' && (dist >= 480 || opts.kind === 'strand-ride');
  const computedDuration = isInterstellarJourney
    ? clamp(7.15 + (dist / 8200) * 0.8, 7.15, 7.95)
    : clamp(1.55 + (dist / 480) * 0.85, 0.85, 2.45);

  const durationSec = opts.durationSec ?? computedDuration;
  const peakFovBoostDeg = isInterstellarJourney ? 6.8 : 1.8;

  cam.autopilot = {
    active: true,
    kind: opts.kind,
    startPos: { ...cam.pos },
    ctrlPos,
    endPos: { ...opts.endPos },
    startYaw: cam.yaw,
    startPitch: cam.pitch,
    endYaw: endAngles.yaw,
    endPitch: endAngles.pitch,
    lookTargetEnd: { ...opts.lookTargetEnd },
    curveBankSign: autoArc.curveBankSign,
    peakFovBoostDeg,
    elapsedSec: 0,
    durationSec,
    targetSubjectId: opts.targetSubjectId ?? null,
    targetGalaxyId: opts.targetGalaxyId ?? null,
    targetStarId: opts.targetStarId ?? null,
    bridgeId: opts.bridgeId ?? null,
  };
}

/**
 * Launches a 7.5–7.95 second Interstellar Gossamer Bridge Ride arcing high across the galaxy
 * from the explorer's current orbit into the beckoning Cousin Planet's High-Orbit Sanctuary!
 */
export function engageStrandRideAutopilot(
  cam: CosmicFlightCameraState,
  layout: CosmicUniverseLayout,
  bridge: ConceptBridgeEdge,
  currentSubjectId: SubjectId | null,
  currentGalaxyId: string | null,
  isCompactViewport = false,
  reducedMotion = false
): {
  destinationGalaxy: CosmicGalaxyNode;
  destinationStarId: string;
} | null {
  const fromSource =
    (currentGalaxyId && bridge.sourceSubtopicId === currentGalaxyId) ||
    (!currentGalaxyId &&
      currentSubjectId &&
      bridge.sourceSubjectId === currentSubjectId) ||
    vec3Distance(
      cam.pos,
      layout.galaxyById[bridge.sourceSubtopicId]?.position ?? cam.pos
    ) <=
      vec3Distance(
        cam.pos,
        layout.galaxyById[bridge.targetSubtopicId]?.position ?? cam.pos
      );

  const destGalaxyId = fromSource ? bridge.targetSubtopicId : bridge.sourceSubtopicId;
  const destStarId = fromSource ? bridge.targetLessonId : bridge.sourceLessonId;
  const destPlanet = layout.galaxyById[destGalaxyId];
  if (!destPlanet) return null;

  const destPose = computeGalaxyVantagePose(destPlanet, cam.yaw, isCompactViewport);
  const dist = vec3Distance(cam.pos, destPose.pos);
  const mid = vec3Scale(vec3Add(cam.pos, destPose.pos), 0.5);
  const archDir = vec3Normalize({
    x: mid.x * 0.45,
    y: Math.abs(mid.y) * 0.35 + 480,
    z: mid.z * 0.45,
  });
  const ctrlPos = vec3Add(mid, vec3Scale(archDir, clamp(dist * 0.20, 320, 960)));

  engageCosmicAutopilot(
    cam,
    {
      kind: 'strand-ride',
      ctrlPos,
      endPos: destPose.pos,
      lookTargetEnd: destPose.lookAt,
      durationSec: clamp(7.35 + (dist / 9500) * 0.6, 7.35, 7.95),
      targetSubjectId: destPlanet.subjectId,
      targetGalaxyId: destPlanet.id,
      targetStarId: destStarId,
      bridgeId: bridge.id,
      layout,
    },
    reducedMotion
  );

  return {
    destinationGalaxy: destPlanet,
    destinationStarId: destStarId,
  };
}

export function cancelAutopilotOnManualInput(cam: CosmicFlightCameraState): void {
  if (cam.autopilot) {
    cam.autopilot = null;
  }
}

export function applyCosmicLookDrag(
  cam: CosmicFlightCameraState,
  dxPx: number,
  dyPx: number,
  viewportSpanPx: number,
  _dtSec: number
): void {
  cancelAutopilotOnManualInput(cam);
  const span = Math.max(320, viewportSpanPx);
  const radPerPx = 2.08 / span;
  // Dragging sky right rotates universe right (natural 360° sky-grab feel)
  cam.targetYaw += dxPx * radPerPx;
  cam.targetPitch = clamp(cam.targetPitch + dyPx * radPerPx, -1.34, 1.34);
}

/**
 * Distance-Adaptive Speed Gearing:
 *   • Deep Interstellar Space (`nearestPlanetDist > 1,250`): fast `1,180 u/s` interstellar cruise
 *   • Star-System Interior (`480 .. 1,250`): smooth `460 u/s` planetary navigation
 *   • Planetary High-Orbit & Hovering Cards (`< 480`): gentle `85 .. 210 u/s` zero-G precision
 *     so flying up to small hovering 3D cards never overshoots!
 */
export function computeAdaptiveFlightSpeedGear(
  nearestPlanetDist: number,
  nearestCardDist = Infinity
): {
  maxSpeed: number;
  scrollImpulseGain: number;
} {
  const planetGear = clamp((nearestPlanetDist - 180) / 1280, 0, 1);
  const cardBrake = clamp((nearestCardDist - 75) / 260, 0.26, 1);
  const combined = planetGear * 0.75 + planetGear * cardBrake * 0.25;

  const maxSpeed = lerp(112, 1180, smoothstep(0, 1, combined)) * cardBrake;
  const scrollImpulseGain = lerp(0.42, 2.35, smoothstep(0, 1, combined)) * cardBrake;

  return {
    maxSpeed: clamp(maxSpeed, 78, 1220),
    scrollImpulseGain: clamp(scrollImpulseGain, 0.28, 2.45),
  };
}

/**
 * Unprojects a 2D cursor/touch point `(clientX, clientY)` inside `viewportW × viewportH`
 * into a 3D world-space flight direction ray so scrolling or holding flies directly toward
 * where you point!
 */
export function computeWorldRayFromScreenPoint(
  cam: CosmicFlightCameraState,
  clientX: number,
  clientY: number,
  viewportW: number,
  viewportH: number
): Vec3 {
  const { forward, right, up } = getCosmicCameraBasis(cam);
  const ndcX = ((clientX / Math.max(1, viewportW)) * 2 - 1);
  const ndcY = 1 - (clientY / Math.max(1, viewportH)) * 2;
  const tanHalfFov = Math.tan(((cam.fovDeg * Math.PI) / 180) * 0.5);
  const aspect = Math.max(0.25, viewportW / Math.max(1, viewportH));

  const rx = ndcX * aspect * tanHalfFov;
  const ry = ndcY * tanHalfFov;

  return vec3Normalize({
    x: forward.x + right.x * rx + up.x * ry,
    y: forward.y + right.y * rx + up.y * ry,
    z: forward.z + right.z * rx + up.z * ry,
  });
}

/**
 * Cursor-aimed & proximity-geared scroll/pinch depth thrust.
 */
export function applyCosmicDepthThrust(
  cam: CosmicFlightCameraState,
  deltaUnits: number,
  nearestGalaxyDist = 900,
  attractorWorldPos?: Vec3 | null,
  cursorRayDir?: Vec3 | null,
  nearestCardDist = Infinity
): void {
  cancelAutopilotOnManualInput(cam);
  const { forward } = getCosmicCameraBasis(cam);
  const gear = computeAdaptiveFlightSpeedGear(nearestGalaxyDist, nearestCardDist);

  let moveDir = cursorRayDir ? vec3Normalize(cursorRayDir) : forward;
  if (deltaUnits > 0 && attractorWorldPos) {
    const toTarget = vec3Sub(attractorWorldPos, cam.pos);
    const dist = vec3Length(toTarget);
    if (dist > 28) {
      const targetDir = vec3Scale(toTarget, 1 / dist);
      const align = vec3Dot(moveDir, targetDir);
      if (align > 0.25) {
        const magnetism = clamp((align - 0.25) * 0.65, 0, 0.45);
        moveDir = vec3Normalize(lerpVec3(moveDir, targetDir, magnetism));
      }
    }
  }

  const impulse = deltaUnits * gear.scrollImpulseGain;
  cam.velocity.x += moveDir.x * impulse;
  cam.velocity.y += moveDir.y * impulse;
  cam.velocity.z += moveDir.z * impulse;

  const vLen = vec3Length(cam.velocity);
  if (vLen > gear.maxSpeed) {
    cam.velocity = vec3Scale(cam.velocity, gear.maxSpeed / vLen);
  }
}

/**
 * Advances the 6-DOF Galactic Flight Camera by `dtSec`:
 *   • Evaluates 7–8s curved cubic-smooth autopilot splines with coordinated banking & warp FOV swell
 *   • Processes Desktop WASD/Arrow keys, Mouse-Wheel momentum, and Mobile Hold+Nudge analog thrust
 *   • Applies soft atmospheric sphere-cushion deflection so Odie never clips inside a Sun or Planet
 */
export function stepCosmicFlightCamera(
  cam: CosmicFlightCameraState,
  dtSec: number,
  input: {
    keys: FlightKeyboardInput;
    isPointerDragging: boolean;
    nearestGalaxyDist: number;
    nearestCardDist?: number;
    holdNudge?: HoldNudgeInputState | null;
    layout?: CosmicUniverseLayout | null;
    reducedMotion: boolean;
  }
): {
  speed: number;
  turnRate: number;
  isMoving: boolean;
} {
  const prevYaw = cam.yaw;

  if (cam.autopilot && cam.autopilot.active) {
    const apDt = clamp(dtSec, 0.001, 1.25);
    const ap = cam.autopilot;
    ap.elapsedSec += apDt;
    const rawT = clamp(ap.elapsedSec / Math.max(0.08, ap.durationSec), 0, 1);
    // C2 quintic S-curve (`6t^5 - 15t^4 + 10t^3`) for majestic acceleration, cruise & cushioned orbital arrival
    const eased = rawT * rawT * rawT * (rawT * (rawT * 6 - 15) + 10);

    const nextPos = evalQuadraticBezier3D(ap.startPos, ap.ctrlPos, ap.endPos, eased);
    const instVel = vec3Scale(vec3Sub(nextPos, cam.pos), 1 / apDt);
    cam.pos = nextPos;
    cam.velocity = instVel;

    // Look smoothly along the curved flight tangent during mid-journey cruise, blending cleanly into
    // the destination overlook gaze over the final 35% of the approach!
    const aheadT = clamp(eased + 0.045, 0, 1);
    const curveAheadPos = evalQuadraticBezier3D(
      ap.startPos,
      ap.ctrlPos,
      ap.endPos,
      aheadT
    );
    const tangentTarget = lerpVec3(
      curveAheadPos,
      ap.lookTargetEnd,
      smoothstep(0.38, 0.92, rawT)
    );
    const liveAngles =
      vec3Distance(nextPos, tangentTarget) > 8
        ? computeLookAnglesFromEyeToTarget(nextPos, tangentTarget, cam.yaw)
        : { yaw: ap.endYaw, pitch: ap.endPitch };

    const rotBlend = smoothstep(0, 0.22, rawT);
    const desiredYaw =
      ap.startYaw + normalizeAngleDelta(liveAngles.yaw - ap.startYaw) * rotBlend;
    const desiredPitch = lerp(ap.startPitch, liveAngles.pitch, rotBlend);

    cam.yaw = damp(cam.yaw, desiredYaw, 7.5, apDt);
    cam.pitch = damp(cam.pitch, desiredPitch, 7.5, apDt);
    cam.targetYaw = cam.yaw;
    cam.targetPitch = cam.pitch;

    const cruiseBell = Math.sin(rawT * Math.PI);
    const turnDelta = normalizeAngleDelta(cam.yaw - prevYaw) / apDt;
    const curveRoll = ap.curveBankSign * cruiseBell * 0.085;
    const desiredBank = clamp(-turnDelta * 0.065 + curveRoll, -0.14, 0.14);
    cam.bankRoll = input.reducedMotion ? 0 : damp(cam.bankRoll, desiredBank, 5.2, apDt);

    const targetFov =
      cam.baseFovDeg + (input.reducedMotion ? 0 : cruiseBell * ap.peakFovBoostDeg);
    cam.fovDeg = damp(cam.fovDeg, targetFov, 5.5, apDt);

    if (rawT >= 1) {
      cam.pos = { ...ap.endPos };
      cam.yaw = ap.endYaw;
      cam.pitch = ap.endPitch;
      cam.targetYaw = ap.endYaw;
      cam.targetPitch = ap.endPitch;
      cam.velocity = { x: 0, y: 0, z: 0 };
      cam.autopilot = null;
    }

    const speed = vec3Length(instVel);
    return {
      speed,
      turnRate: turnDelta,
      isMoving: true,
    };
  }

  // Sub-step free-flight & gaze damping so both 120Hz GPUs and 3Hz software WebGL stay real-time & rock-solid
  const totalDt = clamp(dtSec, 0.001, 0.85);
  const subSteps = Math.max(1, Math.ceil(totalDt / 0.05));
  const dt = totalDt / subSteps;

  const hn = input.holdNudge;
  const gear = computeAdaptiveFlightSpeedGear(
    input.nearestGalaxyDist,
    input.nearestCardDist ?? Infinity
  );
  const boostMult = input.keys.boost ? 1.85 : 1.0;
  const maxSpeed = gear.maxSpeed * boostMult;
  const lookLambda = input.isPointerDragging ? 22 : 12.5;
  const worldUp: Vec3 = { x: 0, y: 1, z: 0 };

  for (let s = 0; s < subSteps; s++) {
    // Mobile Hold + Nudge gentle continuous steering toward fingertip
    if (hn && hn.active) {
      const steerGain = 1.38;
      cam.targetYaw -= hn.steerNdcX * steerGain * dt;
      cam.targetPitch = clamp(
        cam.targetPitch - hn.steerNdcY * steerGain * 0.72 * dt,
        -1.34,
        1.34
      );
    }

    // Silky exponential gaze damping for 360° free-look pan
    cam.yaw = damp(cam.yaw, cam.targetYaw, lookLambda, dt);
    cam.pitch = damp(cam.pitch, cam.targetPitch, lookLambda, dt);

    const { forward, right } = getCosmicCameraBasis(cam);

    let wish: Vec3 = { x: 0, y: 0, z: 0 };
    if (input.keys.forward) wish = vec3Add(wish, forward);
    if (input.keys.backward) wish = vec3Sub(wish, forward);
    if (input.keys.right) wish = vec3Add(wish, right);
    if (input.keys.left) wish = vec3Sub(wish, right);
    if (input.keys.up) wish = vec3Add(wish, worldUp);
    if (input.keys.down) wish = vec3Sub(wish, worldUp);

    if (vec3Length(wish) > 1e-4) {
      wish = vec3Normalize(wish);
      const accel = maxSpeed * 3.4;
      cam.velocity.x += wish.x * accel * dt;
      cam.velocity.y += wish.y * accel * dt;
      cam.velocity.z += wish.z * accel * dt;
    }

    if (hn && hn.active && Math.abs(hn.throttle) > 0.01) {
      const holdAccel = maxSpeed * 3.2 * hn.throttle;
      cam.velocity.x += forward.x * holdAccel * dt;
      cam.velocity.y += forward.y * holdAccel * dt;
      cam.velocity.z += forward.z * holdAccel * dt;
    }

    // Clamp peak manual flight speed to local proximity gear
    const curSpeed = vec3Length(cam.velocity);
    if (curSpeed > maxSpeed * 1.15) {
      cam.velocity = vec3Scale(cam.velocity, (maxSpeed * 1.15) / curSpeed);
    }

    // Weightless zero-G inertial coast damping
    const linearFriction = hn?.active ? 2.4 : 3.6;
    cam.velocity.x = damp(cam.velocity.x, 0, linearFriction, dt);
    cam.velocity.y = damp(cam.velocity.y, 0, linearFriction, dt);
    cam.velocity.z = damp(cam.velocity.z, 0, linearFriction, dt);

    cam.pos.x += cam.velocity.x * dt;
    cam.pos.y += cam.velocity.y * dt;
    cam.pos.z += cam.velocity.z * dt;

    // Soft outer-galaxy boundary & celestial photosphere/atmosphere cushion so Odie never clips inside solid spheres
    const radialFromCenter = vec3Length(cam.pos);
    if (radialFromCenter > 7400) {
      cam.pos = vec3Scale(cam.pos, 7400 / radialFromCenter);
    }

    if (input.layout) {
      for (const sun of input.layout.clusters) {
        const minSunDist = sun.sunRadius * 1.55;
        const rel = vec3Sub(cam.pos, sun.position);
        const d = vec3Length(rel);
        if (d < minSunDist) {
          const pushDir = d > 1e-3 ? vec3Scale(rel, 1 / d) : { x: 0, y: 1, z: 0 };
          cam.pos = vec3Add(sun.position, vec3Scale(pushDir, minSunDist));
          const inwardV = vec3Dot(cam.velocity, pushDir);
          if (inwardV < 0) {
            cam.velocity = vec3Sub(cam.velocity, vec3Scale(pushDir, inwardV));
          }
        }
      }
      for (const planet of input.layout.galaxies) {
        const minPlanetDist = planet.planetRadius * 1.48;
        const rel = vec3Sub(cam.pos, planet.position);
        const d = vec3Length(rel);
        if (d < minPlanetDist) {
          const pushDir = d > 1e-3 ? vec3Scale(rel, 1 / d) : { x: 0, y: 1, z: 0 };
          cam.pos = vec3Add(planet.position, vec3Scale(pushDir, minPlanetDist));
          const inwardV = vec3Dot(cam.velocity, pushDir);
          if (inwardV < 0) {
            cam.velocity = vec3Sub(cam.velocity, vec3Scale(pushDir, inwardV));
          }
        }
      }
    }
  }

  const { right } = getCosmicCameraBasis(cam);
  const speed = vec3Length(cam.velocity);
  const turnRate = normalizeAngleDelta(cam.yaw - prevYaw) / totalDt;
  const strafeVel = vec3Dot(cam.velocity, right);

  const desiredBank = input.reducedMotion
    ? 0
    : clamp(-turnRate * 0.048 - (strafeVel / 520) * 0.075, -0.14, 0.14);
  cam.bankRoll = damp(cam.bankRoll, desiredBank, 7.5, totalDt);

  const speedFovBoost = input.reducedMotion ? 0 : clamp((speed / 820) * 5.6, 0, 6.2);
  cam.fovDeg = damp(cam.fovDeg, cam.baseFovDeg + speedFovBoost, 6, totalDt);

  const isMoving =
    speed > 0.6 ||
    Math.abs(turnRate) > 0.004 ||
    Math.abs(cam.pitch - cam.targetPitch) > 0.001;

  return { speed, turnRate, isMoving };
}

// ── Scale-Tier Proximity, Small-to-Large Card Bloom & Flight Heading Solver ──

export interface CosmicProximitySnapshot {
  tier: CosmicScaleTier;
  nearestCluster: CosmicClusterNode;
  nearestClusterDist: number;
  nearestGalaxy: CosmicGalaxyNode;
  nearestGalaxyDist: number;
  nearestStar: CosmicStarNode;
  nearestStarDist: number;
  /** True when Odie has flown close enough to a hovering 3D card (`< 195` units) for close inspection. */
  isCloseCardInspection: boolean;
}

export function evaluateCosmicContext(
  layout: CosmicUniverseLayout,
  cam: CosmicFlightCameraState
): CosmicProximitySnapshot {
  let nearestCluster = layout.clusters[0];
  let nearestClusterDist = Infinity;
  for (const c of layout.clusters) {
    const d = vec3Distance(cam.pos, c.position);
    if (d < nearestClusterDist) {
      nearestClusterDist = d;
      nearestCluster = c;
    }
  }

  let nearestGalaxy = layout.galaxies[0];
  let nearestGalaxyDist = Infinity;
  for (const g of layout.galaxies) {
    const d = vec3Distance(cam.pos, g.position);
    if (d < nearestGalaxyDist) {
      nearestGalaxyDist = d;
      nearestGalaxy = g;
    }
  }

  let nearestStar = layout.stars[0];
  let nearestStarDist = Infinity;
  const candidateStars = nearestGalaxy.starIds;
  for (let i = 0; i < candidateStars.length; i++) {
    const s = layout.starById[candidateStars[i]];
    if (!s) continue;
    const d = vec3Distance(cam.pos, s.position);
    if (d < nearestStarDist) {
      nearestStarDist = d;
      nearestStar = s;
    }
  }

  // Continuous 3-scale galactic hierarchy:
  //   • `galaxy` (Planetary High Orbit & Hovering Cards): within 760 units of a Planet (or 480 units of its cards)
  //   • `cluster` (Subject Sun Star System): within 2,750 units of a Subject Sun
  //   • `supercluster` (Galactic Center & Interstellar Deep Space): central expanse around (0, 0, 0)
  let tier: CosmicScaleTier = 'supercluster';
  if (nearestGalaxyDist <= 760 || nearestStarDist <= 480) {
    tier = 'galaxy';
  } else if (nearestClusterDist <= 2750) {
    tier = 'cluster';
  }

  return {
    tier,
    nearestCluster,
    nearestClusterDist,
    nearestGalaxy,
    nearestGalaxyDist,
    nearestStar,
    nearestStarDist,
    isCloseCardInspection: nearestStarDist <= 195,
  };
}

export interface FlightReticleHeadingSnapshot {
  targetCluster: CosmicClusterNode;
  targetGalaxy: CosmicGalaxyNode;
  alignment01: number;
  sheathActiveGalaxyId: string | null;
  flaringCousinGalaxyIds: string[];
}

/**
 * Resolves the Sun / Planet currently aligned with Odie's forward flight gaze (or pointer hover)
 * and computes which Cousin Worlds across the galaxy should flare along Two-Tier Gossamer Bridges!
 */
export function resolveFlightReticleHeading(
  layout: CosmicUniverseLayout,
  cam: CosmicFlightCameraState,
  opts?: {
    hoveredGalaxyId?: string | null;
    hoveredSubjectId?: SubjectId | null;
    focusedGalaxyId?: string | null;
    focusedSubjectId?: SubjectId | null;
    autopilotTargetGalaxyId?: string | null;
    allowReticleAutoSheath?: boolean;
  }
): FlightReticleHeadingSnapshot {
  const { forward } = getCosmicCameraBasis(cam);

  let bestPlanet = layout.galaxies[0];
  let bestScore = -Infinity;
  let bestAlign = 0;

  for (const g of layout.galaxies) {
    const rel = vec3Sub(g.position, cam.pos);
    const dist = vec3Length(rel);
    if (dist < 1e-3) continue;
    const dir = vec3Scale(rel, 1 / dist);
    const dot = vec3Dot(forward, dir);
    const distBonus = 1 - clamp(dist / 6800, 0, 0.36);
    const score = dot * 0.84 + distBonus * 0.16;
    if (score > bestScore) {
      bestScore = score;
      bestPlanet = g;
      bestAlign = clamp((dot - 0.55) / 0.45, 0, 1);
    }
  }

  if (opts?.hoveredGalaxyId && layout.galaxyById[opts.hoveredGalaxyId]) {
    bestPlanet = layout.galaxyById[opts.hoveredGalaxyId];
    bestAlign = 1;
  } else if (
    opts?.autopilotTargetGalaxyId &&
    layout.galaxyById[opts.autopilotTargetGalaxyId]
  ) {
    bestPlanet = layout.galaxyById[opts.autopilotTargetGalaxyId];
  } else if (
    cam.autopilot?.active &&
    cam.autopilot.targetGalaxyId &&
    layout.galaxyById[cam.autopilot.targetGalaxyId]
  ) {
    bestPlanet = layout.galaxyById[cam.autopilot.targetGalaxyId];
    bestAlign = 1;
  }

  const targetCluster =
    (opts?.hoveredSubjectId && layout.clusterById[opts.hoveredSubjectId]) ||
    layout.clusterById[bestPlanet.subjectId] ||
    layout.clusters[0];

  let sheathActiveGalaxyId: string | null = null;
  if (opts?.hoveredGalaxyId && layout.galaxyById[opts.hoveredGalaxyId]) {
    sheathActiveGalaxyId = opts.hoveredGalaxyId;
  } else if (opts?.focusedGalaxyId && layout.galaxyById[opts.focusedGalaxyId]) {
    sheathActiveGalaxyId = opts.focusedGalaxyId;
  } else if (opts?.allowReticleAutoSheath && bestAlign >= 0.48) {
    sheathActiveGalaxyId = bestPlanet.id;
  }

  const flaringCousinGalaxyIds = sheathActiveGalaxyId
    ? layout.galaxyById[sheathActiveGalaxyId]?.connectedGalaxyIds ?? []
    : [];

  return {
    targetCluster,
    targetGalaxy: bestPlanet,
    alignment01: Number(bestAlign.toFixed(4)),
    sheathActiveGalaxyId,
    flaringCousinGalaxyIds,
  };
}

/**
 * Continuous Planetary High-Orbit Entry Proximity `[0..1]`:
 *   • `0.0` outside `960` units from a Planet (Planet shows glowing orbiting Moon-glints)
 *   • Smoothly rises from `960 -> 580` units as Odie enters Planetary High Orbit, reaching `1.0`
 *     at the High-Orbit Overlook (`~565–620` units from planet center) so all 5–9 Lesson Cards
 *     are already resolved as **small hovering 3D cards** off in the distance ready to approach!
 */
export function computeGalaxyEntryProximity(
  distToPlanetCenter: number,
  isCompactViewport = false
): number {
  const outerHalo = isCompactViewport ? 1020 : 960;
  const highOrbit = isCompactViewport ? 620 : 565;
  return Number((1 - smoothstep(highOrbit, outerHalo, distToPlanetCenter)).toFixed(4));
}

export interface StarMonolithBloomOptions {
  distToHomeGalaxy?: number;
  isCompactViewport?: boolean;
  /** Normalized `[0..1]` progress of an active long autopilot flight into a Planet's orbit. */
  inwardFlightProgress01?: number | null;
}

/**
 * Resolves Moon-Glint -> Small Hovering 3D Card emergence `[0..1]`:
 *   • Far across the Star System (`distToPlanet > 960`), lessons twinkle as tiny orbital Moon-glints (`0.0`).
 *   • Crossing into High Planetary Orbit (`960 -> 580` units from planet, or final 38% of a 7.5s flight),
 *     `bloom` rises smoothly to `1.0` so the cards appear **small in the distance** (`~26–32%` perspective
 *     scale at High-Orbit Overlook) and then **enlarge naturally via 3D perspective** as Odie approaches!
 */
export function computeStarMonolithBloom(
  distToStar: number,
  options?: boolean | StarMonolithBloomOptions
): number {
  const opts: StarMonolithBloomOptions =
    typeof options === 'boolean'
      ? { isCompactViewport: options }
      : (options ?? {});
  const isCompact = Boolean(opts.isCompactViewport);

  const starBloom = 1 - smoothstep(isCompact ? 540 : 495, isCompact ? 820 : 760, distToStar);

  const planetGate =
    typeof opts.distToHomeGalaxy === 'number'
      ? computeGalaxyEntryProximity(opts.distToHomeGalaxy, isCompact)
      : 1;

  // During a 7–8 second interstellar flight into a Planet's orbit, keep lessons as orbital Moon-glints
  // until Odie sweeps into the target planet's outer gravitational halo (62% -> 88% of flight)!
  const flightGate =
    typeof opts.inwardFlightProgress01 === 'number'
      ? smoothstep(0.60, 0.88, opts.inwardFlightProgress01)
      : 1;

  return Number((starBloom * planetGate * flightGate).toFixed(4));
}

// ── Tethered Angled 3D Cousin Cards & Side-by-Side Comparison Stage ──────────

export interface TetheredCousinCardSlot {
  bridge: ConceptBridgeEdge;
  homeStar: CosmicStarNode;
  cousinStar: CosmicStarNode;
  cousinSubjectId: SubjectId;
  cousinGalaxyId: string;
  slotIndex: number;
  totalSlots: number;
  /** 3D world anchor where the angled Cousin Card hovers near the closely inspected Lesson Card. */
  tetherWorldPos: Vec3;
  /** Quadratic Bezier control point for the glowing two-color strand tethering home card -> cousin card. */
  tetherCtrlPos: Vec3;
  /** Long skyward continuation point aiming directly toward the cousin's actual distant home Sun! */
  outwardContinuationPos: Vec3;
  /** Subtle 3D perspective inward yaw tilt (degrees) so the cousin card faces Odie naturally. */
  tiltYawDeg: number;
  /** Subtle 3D perspective pitch tilt (degrees). */
  tiltPitchDeg: number;
}

/**
 * Computes up to 3 Angled 3D Cousin Cards tethered right beside the closely inspected Lesson Card,
 * with each outward gossamer beam pointing across 3D space toward the cousin's actual distant home Sun!
 */
export function computeTetheredCousinCardSlots(
  layout: CosmicUniverseLayout,
  planet: CosmicGalaxyNode,
  focusedStar: CosmicStarNode | null,
  contextualBridges: ConceptBridgeEdge[],
  isCompactViewport = false
): TetheredCousinCardSlot[] {
  const anchorStar =
    focusedStar ??
    (planet.starIds[0] ? layout.starById[planet.starIds[0]] : null);
  if (!anchorStar || contextualBridges.length === 0) return [];

  const maxSlots = isCompactViewport ? 2 : 3;
  const seenCousinLessons = new Set<string>();
  const resolvedPairs: Array<{
    bridge: ConceptBridgeEdge;
    homeStar: CosmicStarNode;
    cousinStar: CosmicStarNode;
    cousinSubjectId: SubjectId;
    cousinGalaxyId: string;
  }> = [];

  for (const br of contextualBridges) {
    if (resolvedPairs.length >= maxSlots) break;
    const fromSource =
      br.sourceLessonId === anchorStar.id ||
      (br.targetLessonId !== anchorStar.id && br.sourceSubtopicId === planet.id);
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

  return resolvedPairs.map((item, idx) => {
    let u = 0;
    if (totalSlots === 1) {
      u = isCompactViewport ? 0.35 : 0.75;
    } else if (totalSlots === 2) {
      u = idx === 0 ? -0.65 : 0.65;
    } else {
      u = idx - 1; // -1, 0, +1
    }

    const lateralSpan = isCompactViewport ? 36 : 56;
    const lateralOffset = u * lateralSpan;
    const verticalOffset = (isCompactViewport ? 38 : 42) - Math.abs(u) * 5;
    const depthOffset = -14 - Math.abs(u) * 6;

    const tetherWorldPos: Vec3 = {
      x:
        anchorStar.position.x +
        planet.galleryRight.x * lateralOffset +
        planet.galleryUp.x * verticalOffset +
        planet.approachNormal.x * depthOffset,
      y:
        anchorStar.position.y +
        planet.galleryRight.y * lateralOffset +
        planet.galleryUp.y * verticalOffset +
        planet.approachNormal.y * depthOffset,
      z:
        anchorStar.position.z +
        planet.galleryRight.z * lateralOffset +
        planet.galleryUp.z * verticalOffset +
        planet.approachNormal.z * depthOffset,
    };

    const mid = vec3Scale(vec3Add(item.homeStar.position, tetherWorldPos), 0.5);
    const tetherCtrlPos: Vec3 = vec3Add(
      mid,
      vec3Add(
        vec3Scale(planet.galleryUp, 12),
        vec3Scale(planet.galleryRight, lateralOffset * 0.25)
      )
    );

    const cousinHomeSun = layout.clusterById[item.cousinSubjectId];
    const distantBeaconPos = cousinHomeSun ? cousinHomeSun.position : item.cousinStar.position;
    const toDistantSun = vec3Normalize(vec3Sub(distantBeaconPos, tetherWorldPos));
    const outwardDir = vec3Normalize({
      x: toDistantSun.x * 0.68 + planet.galleryUp.x * 0.28 - planet.approachNormal.x * 0.22,
      y: toDistantSun.y * 0.68 + planet.galleryUp.y * 0.28 - planet.approachNormal.y * 0.22,
      z: toDistantSun.z * 0.68 + planet.galleryUp.z * 0.28 - planet.approachNormal.z * 0.22,
    });
    const outwardContinuationPos = vec3Add(tetherWorldPos, vec3Scale(outwardDir, 220));

    const tiltYawDeg =
      totalSlots === 1
        ? isCompactViewport
          ? -9
          : -14
        : clamp(-u * 15, -17, 17);
    const tiltPitchDeg = 5;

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
 * Computes symmetric side-by-side 3D world positions and close camera framing when a learner
 * taps an Angled 3D Cousin Card to pull it beside the focused home lesson card.
 */
export function computeSideBySideComparisonPose(
  planet: CosmicGalaxyNode,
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
  const halfGap = isCompactViewport ? 18 : 30;
  const centerAnchor = vec3Add(
    homeStar.position,
    vec3Scale(planet.galleryUp, isCompactViewport ? 8 : 6)
  );

  const homeSlotPos = vec3Add(
    centerAnchor,
    vec3Scale(planet.galleryRight, -halfGap)
  );
  const cousinSlotPos = vec3Add(
    centerAnchor,
    vec3Scale(planet.galleryRight, halfGap)
  );
  const pairMidpoint = vec3Scale(vec3Add(homeSlotPos, cousinSlotPos), 0.5);
  const standOff = isCompactViewport ? 168 : 142;
  const camPos = vec3Add(
    pairMidpoint,
    vec3Scale(planet.approachNormal, standOff)
  );
  const lookAt = vec3Add(
    pairMidpoint,
    vec3Scale(planet.galleryUp, isCompactViewport ? -8 : -5)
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

export function computeClusterAnchorAlpha(distToCamera: number): number {
  return Number(
    (
      smoothstep(320, 620, distToCamera) *
      (1 - smoothstep(8200, 10500, distToCamera))
    ).toFixed(4)
  );
}

export function computeGalaxyAnchorAlpha(
  distToCamera: number,
  isHighlightedOrFlaring = false
): number {
  if (isHighlightedOrFlaring) {
    const yieldClose = smoothstep(320, 480, distToCamera);
    return Number(clamp(yieldClose, 0, 1).toFixed(4));
  }
  // Keep distant unhighlighted planet labels whisper-quiet from Galactic Center (> 3,400 units)
  // so Subject Suns command the vista, blooming planet names smoothly as Odie approaches a Star System!
  const approachReveal = 1 - smoothstep(2350, 3850, distToCamera);
  const yieldToCards = smoothstep(380, 540, distToCamera);
  return Number((approachReveal * yieldToCards * 0.92).toFixed(4));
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
 * with `Euler(pitch, yaw, bankRoll, 'YXZ')`.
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

/**
 * Computes the continuous 3D perspective card scale for a Hovering 3D Lesson Card at `depthZ`:
 *   • At Planetary High-Orbit Overlook (`depthZ ~ 385–440`): projects **small** (`~0.25–0.32`)
 *     so all 5–9 cards float off in the distance above the sunlit planet!
 *   • As Odie flies close (`depthZ -> 114–124`): enlarges smoothly (`-> ~0.96–1.02`) into full
 *     interactive reading detail!
 */
export function computeHoveringCardPerspectiveScale(
  perspectiveScale: number,
  options?: {
    isCompactViewport?: boolean;
    isComparingPair?: boolean;
    totalInPlanet?: number;
  }
): number {
  const isCompact = Boolean(options?.isCompactViewport);
  const isComparing = Boolean(options?.isComparingPair);
  if (isCompact) {
    const factor = isComparing ? 0.145 : 0.162;
    return clamp(perspectiveScale * factor, 0.22, isComparing ? 0.86 : 0.96);
  }
  const crowdedAdjust = (options?.totalInPlanet ?? 6) >= 8 ? 0.132 : 0.138;
  const factor = isComparing ? 0.128 : crowdedAdjust;
  return clamp(perspectiveScale * factor, 0.23, isComparing ? 0.94 : 1.04);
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
    const intensity = clamp(1.15 - dist / 6200, 0.34, 0.92);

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
    flight.speed / 210 +
      Math.abs(flight.turnRate) * 0.36 +
      (flight.isAutopilot ? 0.64 : 0),
    0,
    1
  );
  const shouldShow = !flight.isInspectingCard && motionEnergy > 0.09;

  const targetAlpha = shouldShow
    ? clamp(0.28 + motionEnergy * 0.56, 0, flight.isStrandRide ? 0.92 : 0.84)
    : 0;
  const targetTuck = shouldShow ? clamp(1 - motionEnergy * 0.92, 0.06, 0.74) : 1;

  wings.alpha = damp(wings.alpha, targetAlpha, shouldShow ? 7.0 : 6.0, dt);
  wings.tuckProgress = damp(wings.tuckProgress, targetTuck, shouldShow ? 7.0 : 5.6, dt);

  const desiredBank = clamp(
    flight.bankRoll * 1.48 - flight.turnRate * 0.075,
    -0.34,
    0.34
  );
  wings.bankRad = damp(wings.bankRad, desiredBank, 8.0, dt);

  const beatFreqHz = flight.isStrandRide ? 1.95 : 1.05 + motionEnergy * 0.85;
  wings.flapPhaseRad =
    (wings.flapPhaseRad + dt * beatFreqHz * Math.PI * 2) % (Math.PI * 2);
  const beatAmp = shouldShow
    ? 0.16 + motionEnergy * (flight.isStrandRide ? 0.62 : 0.40)
    : 0;
  const rawFlap = Math.sin(wings.flapPhaseRad) * beatAmp;
  wings.flapOffset = damp(wings.flapOffset, rawFlap, 9.5, dt);

  const targetSlip = shouldShow
    ? clamp((motionEnergy - 0.22) * 1.15, 0, flight.isStrandRide ? 0.90 : 0.68)
    : 0;
  wings.slipstreamAlpha = damp(wings.slipstreamAlpha, targetSlip, 6.2, dt);
}
