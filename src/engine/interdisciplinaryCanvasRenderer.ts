/**
 * High-DPI 60fps HTML5 Canvas Renderer for Odyssey's "Interdisciplinary Connections" Mode.
 *
 * Visually synthesizes cosmic galaxy clusters / star-forming nebulae with living neural
 * filament bundles and traveling light impulses—built directly off Odyssey's warm
 * golden-ivory (#F3C979 / #FFF6D6) and aurora-teal (#2DD4BF) energy spline language.
 */

import type { SubjectId } from '../types/curriculum';
import { clamp, type Vec3 } from './spatialRoomMath';
import {
  buildFilamentStrandControlPoint,
  evalQuadraticBezier3D,
  projectWebPoint,
  type ConceptBridgeEdge,
  type ConnectionLensId,
  type GraphProgressOverlay,
  type InterdisciplinaryGraph,
  type ProjectedWebPoint,
  type WebCameraState,
} from './interdisciplinaryGraph';

interface BackgroundStar {
  pos: Vec3;
  size: number;
  alpha: number;
  phase: number;
  tint: string;
}

function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const DEEP_SKY_STARS: readonly BackgroundStar[] = (() => {
  const rng = createSeededRng(20261210);
  const tints = ['#F8FAFC', '#BAE6FD', '#FDE68A', '#DDD6FE', '#99F6E4'];
  const list: BackgroundStar[] = [];
  for (let i = 0; i < 150; i++) {
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    const r = 740 + rng() * 780;
    list.push({
      pos: {
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta) * 0.72,
        z: r * Math.cos(phi),
      },
      size: 0.7 + rng() * 1.55,
      alpha: 0.18 + rng() * 0.54,
      phase: rng() * Math.PI * 2,
      tint: tints[Math.floor(rng() * tints.length)],
    });
  }
  return list;
})();

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const num = Number.parseInt(clean, 16);
  if (!Number.isFinite(num)) return { r: 243, g: 201, b: 121 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rgbaFromHex(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1).toFixed(3)})`;
}

export interface CardScreenAnchor {
  lessonId: string;
  subjectId: SubjectId;
  accentHex: string;
  x: number;
  y: number;
  isPrimary: boolean;
}

export interface ProjectedSceneCache {
  clusters: Record<SubjectId, ProjectedWebPoint>;
  subtopics: Record<string, ProjectedWebPoint>;
  bundles: Record<string, { x: number; y: number; visible: boolean; strength: number }>;
}

export interface RenderInterdisciplinaryWebOptions {
  timeSec: number;
  activeLens: ConnectionLensId;
  progressOverlay: GraphProgressOverlay;
  selectedSubjectId: SubjectId | null;
  pairSubjects: [SubjectId, SubjectId] | null;
  selectedSubtopicId: string | null;
  hoveredSubjectId: SubjectId | null;
  hoveredSubtopicId: string | null;
  hoveredBundleId: string | null;
  activeBridge: ConceptBridgeEdge | null;
  showFloatingCards: boolean;
  cardAnchors: readonly CardScreenAnchor[];
  reducedMotion: boolean;
}

/**
 * Draws a multi-pass curved 2D/3D filament strand with additive light pulses.
 * Uses gradient shading selectively for hero/card strands and fast zero-allocation
 * dual-pass strokes for background constellation bundles.
 */
function strokeProjectedBezierStrand(
  ctx: CanvasRenderingContext2D,
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  colorA: string,
  colorB: string,
  coreWidth: number,
  alpha: number,
  useGradient = false
): void {
  if (alpha <= 0.012) return;

  ctx.lineCap = 'round';

  // Outer soft halo
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y);
  if (useGradient) {
    const gradOuter = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
    gradOuter.addColorStop(0, rgbaFromHex(colorA, alpha * 0.3));
    gradOuter.addColorStop(0.5, rgbaFromHex('#F3C979', alpha * 0.28));
    gradOuter.addColorStop(1, rgbaFromHex(colorB, alpha * 0.3));
    ctx.strokeStyle = gradOuter;
  } else {
    ctx.strokeStyle = rgbaFromHex(colorA, alpha * 0.25);
  }
  ctx.lineWidth = coreWidth * 3.2;
  ctx.stroke();

  // Inner crisp energy core
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  ctx.quadraticCurveTo(p1.x, p1.y, p2.x, p2.y);
  if (useGradient) {
    const gradCore = ctx.createLinearGradient(p0.x, p0.y, p2.x, p2.y);
    gradCore.addColorStop(0, rgbaFromHex(colorA, alpha * 0.85));
    gradCore.addColorStop(0.5, rgbaFromHex('#FFF5D6', alpha * 0.94));
    gradCore.addColorStop(1, rgbaFromHex(colorB, alpha * 0.85));
    ctx.strokeStyle = gradCore;
  } else {
    ctx.strokeStyle = rgbaFromHex('#FFF3D1', alpha * 0.72);
  }
  ctx.lineWidth = coreWidth;
  ctx.stroke();
}

function drawPulseBead2D(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  tintHex: string,
  alpha: number
): void {
  if (alpha <= 0.02) return;
  ctx.fillStyle = rgbaFromHex(tintHex, alpha * 0.28);
  ctx.beginPath();
  ctx.arc(x, y, radius * 2.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = rgbaFromHex(tintHex, alpha * 0.62);
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = `rgba(255, 250, 232, ${clamp(alpha, 0, 1).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.75, 0, Math.PI * 2);
  ctx.fill();
}

export function renderInterdisciplinaryWebCanvas(
  ctx: CanvasRenderingContext2D,
  vw: number,
  vh: number,
  graph: InterdisciplinaryGraph,
  cam: WebCameraState,
  opts: RenderInterdisciplinaryWebOptions,
  outCache: ProjectedSceneCache
): void {
  // 1. Deep Cosmic / Nocturnal Canvas Sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, vh);
  skyGrad.addColorStop(0, '#030612');
  skyGrad.addColorStop(0.48, '#071124');
  skyGrad.addColorStop(1, '#040814');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, vw, vh);

  // Subtle central galactic core glow
  const coreGlow = ctx.createRadialGradient(
    vw * 0.5,
    vh * 0.46,
    12,
    vw * 0.5,
    vh * 0.46,
    Math.max(vw, vh) * 0.62
  );
  coreGlow.addColorStop(0, 'rgba(45, 212, 191, 0.055)');
  coreGlow.addColorStop(0.42, 'rgba(129, 140, 248, 0.04)');
  coreGlow.addColorStop(0.75, 'rgba(243, 201, 121, 0.02)');
  coreGlow.addColorStop(1, 'rgba(3, 6, 18, 0)');
  ctx.fillStyle = coreGlow;
  ctx.fillRect(0, 0, vw, vh);

  // 2. Distant 3D Parallax Starfield
  for (let i = 0; i < DEEP_SKY_STARS.length; i++) {
    const s = DEEP_SKY_STARS[i];
    const p = projectWebPoint(s.pos, cam, vw, vh);
    if (!p.visible || p.sx < -10 || p.sx > vw + 10 || p.sy < -10 || p.sy > vh + 10) continue;
    const twinkle = opts.reducedMotion
      ? 1
      : 0.72 + 0.28 * Math.sin(opts.timeSec * 1.4 + s.phase);
    const a = clamp(s.alpha * twinkle * (opts.showFloatingCards ? 0.55 : 1), 0.05, 0.85);
    ctx.fillStyle = rgbaFromHex(s.tint, a);
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, s.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Project all 8 Discipline Clusters & 60 Subtopics once per frame
  for (const cluster of graph.clusters) {
    outCache.clusters[cluster.subjectId] = projectWebPoint(cluster.position, cam, vw, vh);
  }
  for (const sub of graph.subtopics) {
    outCache.subtopics[sub.id] = projectWebPoint(sub.position, cam, vw, vh);
  }

  const hasSubjectFocus = Boolean(opts.selectedSubjectId || opts.pairSubjects);
  const isSubjectInFocus = (sid: SubjectId): boolean => {
    if (opts.pairSubjects) {
      return opts.pairSubjects[0] === sid || opts.pairSubjects[1] === sid;
    }
    if (opts.selectedSubjectId) {
      return opts.selectedSubjectId === sid;
    }
    return true;
  };

  const backgroundDim = opts.showFloatingCards ? 0.24 : 1;

  // 3. Volumetric Discipline Nebulae (back-to-front by camera Z)
  const sortedClusters = [...graph.clusters].sort(
    (a, b) => outCache.clusters[b.subjectId].cz - outCache.clusters[a.subjectId].cz
  );

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const cluster of sortedClusters) {
    const proj = outCache.clusters[cluster.subjectId];
    if (!proj.visible) continue;

    const inFocus = isSubjectInFocus(cluster.subjectId);
    const isHovered = opts.hoveredSubjectId === cluster.subjectId;
    const prog = opts.progressOverlay.clusterState[cluster.subjectId];
    const masteryBoost = prog ? prog.completionRatio * 0.35 : 0;

    const focusAlpha = (inFocus ? 1 : 0.28) * backgroundDim;
    const nebulaR = clamp(proj.scale * 185, 58, 280) * (isHovered ? 1.08 : 1);

    const g1 = ctx.createRadialGradient(proj.sx, proj.sy, 0, proj.sx, proj.sy, nebulaR);
    g1.addColorStop(
      0,
      rgbaFromHex(cluster.accentHex, (0.24 + masteryBoost * 0.22) * focusAlpha)
    );
    g1.addColorStop(
      0.45,
      rgbaFromHex(cluster.secondaryHex, (0.11 + masteryBoost * 0.1) * focusAlpha)
    );
    g1.addColorStop(1, rgbaFromHex(cluster.accentHex, 0));

    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.arc(proj.sx, proj.sy, nebulaR, 0, Math.PI * 2);
    ctx.fill();

    // Delicate dendritic inner filaments linking each cluster core to its orbiting subtopic stars
    const subVisibility = clamp((980 - cam.distance) / 360, 0.26, 1) * focusAlpha;
    for (const subId of cluster.subtopicIds) {
      const sp = outCache.subtopics[subId];
      if (!sp?.visible) continue;
      ctx.beginPath();
      ctx.moveTo(proj.sx, proj.sy);
      const ctrlX = (proj.sx + sp.sx) * 0.5 + (sp.sy - proj.sy) * 0.12;
      const ctrlY = (proj.sy + sp.sy) * 0.5 - (sp.sx - proj.sx) * 0.12;
      ctx.quadraticCurveTo(ctrlX, ctrlY, sp.sx, sp.sy);
      ctx.strokeStyle = rgbaFromHex(cluster.accentHex, 0.18 * subVisibility);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  // 4A. Scale 1: Multi-Strand Inter-Discipline Filament Bundles
  const showSubtopicFilaments =
    hasSubjectFocus || cam.distance < 820 || Boolean(opts.selectedSubtopicId);

  for (const bundle of graph.disciplineBundles) {
    if (opts.activeLens !== 'all' && !bundle.lenses.includes(opts.activeLens)) {
      outCache.bundles[bundle.id] = { x: -999, y: -999, visible: false, strength: 0 };
      continue;
    }

    const clusterA = graph.clusterById[bundle.subjectA];
    const clusterB = graph.clusterById[bundle.subjectB];
    const projA = outCache.clusters[bundle.subjectA];
    const projB = outCache.clusters[bundle.subjectB];
    if (!projA?.visible || !projB?.visible) {
      outCache.bundles[bundle.id] = { x: -999, y: -999, visible: false, strength: 0 };
      continue;
    }

    const isPairSelected =
      opts.pairSubjects &&
      ((opts.pairSubjects[0] === bundle.subjectA && opts.pairSubjects[1] === bundle.subjectB) ||
        (opts.pairSubjects[0] === bundle.subjectB && opts.pairSubjects[1] === bundle.subjectA));

    const touchesSelectedSubject =
      opts.selectedSubjectId === bundle.subjectA || opts.selectedSubjectId === bundle.subjectB;

    const touchesHoveredSubject =
      opts.hoveredSubjectId === bundle.subjectA || opts.hoveredSubjectId === bundle.subjectB;

    const isBundleHovered = opts.hoveredBundleId === bundle.id;

    // Count matching bridges under active lens
    let activeCount = bundle.bridgeCount;
    let hasLitProgress = false;
    for (const bid of bundle.bridgeIds) {
      if (opts.progressOverlay.illuminatedBridgeIds.has(bid)) {
        hasLitProgress = true;
      }
      if (opts.activeLens !== 'all') {
        const edge = graph.bridgeById[bid];
        if (!edge?.lenses.includes(opts.activeLens)) activeCount -= 1;
      }
    }
    if (activeCount <= 0) {
      outCache.bundles[bundle.id] = { x: -999, y: -999, visible: false, strength: 0 };
      continue;
    }

    let bundleAlpha = (0.22 + bundle.strength * 0.48) * backgroundDim;
    if (showSubtopicFilaments && !isPairSelected) {
      bundleAlpha *= touchesSelectedSubject ? 0.38 : 0.11;
    } else if (opts.hoveredSubjectId) {
      bundleAlpha *= touchesHoveredSubject ? 1.35 : 0.34;
    }
    if (isPairSelected || isBundleHovered) {
      bundleAlpha = Math.min(0.96, bundleAlpha * 1.65 + 0.25);
    }
    if (hasLitProgress) {
      bundleAlpha = Math.min(0.95, bundleAlpha + 0.14);
    }

    // Store midpoint of central strand for interactive bundle badge hit target
    const midCtrl3D = buildFilamentStrandControlPoint(
      clusterA.position,
      clusterB.position,
      Math.floor(bundle.strandCount * 0.5),
      bundle.strandCount,
      opts.timeSec,
      opts.reducedMotion
    );
    const midWorld = evalQuadraticBezier3D(
      clusterA.position,
      midCtrl3D,
      clusterB.position,
      0.5
    );
    const midProj = projectWebPoint(midWorld, cam, vw, vh);
    outCache.bundles[bundle.id] = {
      x: midProj.sx,
      y: midProj.sy,
      visible: midProj.visible && !opts.showFloatingCards && !showSubtopicFilaments,
      strength: bundle.strength,
    };

    const strandsToDraw =
      bundleAlpha < 0.14 ? 1 : isBundleHovered || isPairSelected ? bundle.strandCount : Math.min(bundle.strandCount, 4);

    for (let sIdx = 0; sIdx < strandsToDraw; sIdx++) {
      const ctrl3D = buildFilamentStrandControlPoint(
        clusterA.position,
        clusterB.position,
        sIdx,
        strandsToDraw,
        opts.timeSec,
        opts.reducedMotion
      );
      const ctrlProj = projectWebPoint(ctrl3D, cam, vw, vh);
      if (!ctrlProj.visible) continue;

      const strandWeight = sIdx === Math.floor(strandsToDraw * 0.5) ? 1 : 0.68;
      const coreW = (0.9 + bundle.strength * 1.15) * strandWeight * (isBundleHovered ? 1.25 : 1);

      strokeProjectedBezierStrand(
        ctx,
        { x: projA.sx, y: projA.sy },
        { x: ctrlProj.sx, y: ctrlProj.sy },
        { x: projB.sx, y: projB.sy },
        sIdx % 2 === 0 ? clusterA.accentHex : clusterB.accentHex,
        clusterB.accentHex,
        coreW,
        bundleAlpha * strandWeight,
        Boolean(isBundleHovered || isPairSelected)
      );

      // Traveling starlight / neural action-potential pulse along strand
      if (!opts.reducedMotion && bundleAlpha >= 0.18 && sIdx <= 2) {
        const dir = sIdx % 2 === 0 ? 1 : -1;
        const rawPhase =
          (opts.timeSec * bundle.pulseFrequencyHz + sIdx * 0.37 + bundle.strength * 0.5) % 1;
        const t = dir === 1 ? rawPhase : 1 - rawPhase;
        const pulseWorld = evalQuadraticBezier3D(
          clusterA.position,
          ctrl3D,
          clusterB.position,
          t
        );
        const pulseProj = projectWebPoint(pulseWorld, cam, vw, vh);
        if (pulseProj.visible) {
          const edgeFade = Math.sin(t * Math.PI);
          const pulseHex = hasLitProgress
            ? '#F3C979'
            : dir === 1
              ? clusterA.accentHex
              : clusterB.accentHex;
          drawPulseBead2D(
            ctx,
            pulseProj.sx,
            pulseProj.sy,
            (1.9 + bundle.strength * 1.6) * clamp(pulseProj.scale, 0.65, 1.4),
            pulseHex,
            bundleAlpha * edgeFade * 0.95
          );
        }
      }
    }
  }

  // 4B. Scale 2: Subtopic-to-Subtopic Cross-Disciplinary Filaments
  if (showSubtopicFilaments && !opts.showFloatingCards) {
    const subtopicAlphaScale = hasSubjectFocus
      ? 1
      : clamp((820 - cam.distance) / 260, 0, 0.85);

    for (const sb of graph.subtopicBundles) {
      if (opts.activeLens !== 'all' && !sb.lenses.includes(opts.activeLens)) continue;

      const involvesFocus = opts.selectedSubtopicId
        ? sb.subtopicA === opts.selectedSubtopicId || sb.subtopicB === opts.selectedSubtopicId
        : opts.pairSubjects
          ? (sb.subjectA === opts.pairSubjects[0] && sb.subjectB === opts.pairSubjects[1]) ||
            (sb.subjectA === opts.pairSubjects[1] && sb.subjectB === opts.pairSubjects[0])
          : opts.selectedSubjectId
            ? sb.subjectA === opts.selectedSubjectId || sb.subjectB === opts.selectedSubjectId
            : true;

      if (!involvesFocus) continue;

      const nodeA = graph.subtopicById[sb.subtopicA];
      const nodeB = graph.subtopicById[sb.subtopicB];
      const pA = outCache.subtopics[sb.subtopicA];
      const pB = outCache.subtopics[sb.subtopicB];
      if (!nodeA || !nodeB || !pA?.visible || !pB?.visible) continue;

      const isHoveredEdge =
        opts.hoveredSubtopicId === sb.subtopicA ||
        opts.hoveredSubtopicId === sb.subtopicB ||
        (opts.activeBridge &&
          ((opts.activeBridge.sourceSubtopicId === sb.subtopicA &&
            opts.activeBridge.targetSubtopicId === sb.subtopicB) ||
            (opts.activeBridge.sourceSubtopicId === sb.subtopicB &&
              opts.activeBridge.targetSubtopicId === sb.subtopicA)));

      const isLit = sb.bridgeIds.some((id) =>
        opts.progressOverlay.illuminatedBridgeIds.has(id)
      );

      const alpha =
        clamp(
          (0.34 + Math.min(3, sb.bridgeIds.length) * 0.14 + (isLit ? 0.18 : 0)) *
            (isHoveredEdge ? 1.45 : 1),
          0.16,
          0.95
        ) * subtopicAlphaScale;

      const ctrl3D = buildFilamentStrandControlPoint(
        nodeA.position,
        nodeB.position,
        0,
        1,
        opts.timeSec,
        opts.reducedMotion
      );
      const ctrlProj = projectWebPoint(ctrl3D, cam, vw, vh);
      if (!ctrlProj.visible) continue;

      strokeProjectedBezierStrand(
        ctx,
        { x: pA.sx, y: pA.sy },
        { x: ctrlProj.sx, y: ctrlProj.sy },
        { x: pB.sx, y: pB.sy },
        nodeA.accentHex,
        nodeB.accentHex,
        isHoveredEdge ? 2.1 : 1.25,
        alpha
      );

      if (!opts.reducedMotion && (isHoveredEdge || isLit || sb.bridgeIds.length >= 2)) {
        const t = (opts.timeSec * 0.42 + (nodeA.number * 0.19)) % 1;
        const pw = evalQuadraticBezier3D(nodeA.position, ctrl3D, nodeB.position, t);
        const pp = projectWebPoint(pw, cam, vw, vh);
        if (pp.visible) {
          drawPulseBead2D(
            ctx,
            pp.sx,
            pp.sy,
            isHoveredEdge ? 3.2 : 2.3,
            isLit ? '#F3C979' : '#2DD4BF',
            alpha * Math.sin(t * Math.PI)
          );
        }
      }
    }
  }

  // 5. 60 Orbiting 3D Subtopic Star-Nodes
  for (const sub of graph.subtopics) {
    const p = outCache.subtopics[sub.id];
    if (!p?.visible) continue;

    const inSubjectFocus = isSubjectInFocus(sub.subjectId);
    const isPartnerOfSelected =
      opts.selectedSubjectId &&
      sub.connectedSubjectIds.includes(opts.selectedSubjectId);

    const mastery = opts.progressOverlay.subtopicState[sub.id]?.state ?? 'unexplored';
    const isSelected = opts.selectedSubtopicId === sub.id;
    const isHovered = opts.hoveredSubtopicId === sub.id;

    let starAlpha =
      (inSubjectFocus ? 0.92 : isPartnerOfSelected ? 0.78 : 0.24) * backgroundDim;
    if (isSelected || isHovered) starAlpha = 1;

    const baseR = clamp(p.scale * 3.8, 2.1, 6.8) * (isSelected || isHovered ? 1.45 : 1);

    let coreColor = '#F8FAFC';
    let haloColor = sub.accentHex;
    if (mastery === 'completed') {
      coreColor = '#FFF8E1';
      haloColor = '#F3C979';
    } else if (mastery === 'connected-ready') {
      coreColor = '#FFEAD5';
      haloColor = '#F07143';
    } else if (mastery === 'in-progress') {
      coreColor = '#FEF3C7';
      haloColor = '#FBBF24';
    }

    ctx.fillStyle = rgbaFromHex(haloColor, starAlpha * 0.22);
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, baseR * 2.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = rgbaFromHex(sub.accentHex, starAlpha * 0.42);
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, baseR * 1.65, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = rgbaFromHex(coreColor, starAlpha);
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, baseR, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Scale 3: Live Pulsing Golden-Teal Filaments Tethering Materialized Floating 3D Monolith Cards!
  if (opts.showFloatingCards && opts.cardAnchors.length >= 2) {
    const primary = opts.cardAnchors.find((c) => c.isPrimary) ?? opts.cardAnchors[0];
    for (let i = 0; i < opts.cardAnchors.length; i++) {
      const other = opts.cardAnchors[i];
      if (other.lessonId === primary.lessonId) continue;

      const isMainCounterpart = i === 1;
      const dx = other.x - primary.x;
      const dy = other.y - primary.y;
      const chord = Math.hypot(dx, dy) || 1;
      const nx = -dy / chord;
      const ny = dx / chord;

      const strandTotal = isMainCounterpart ? 3 : 2;
      for (let s = 0; s < strandTotal; s++) {
        const offset = (s - (strandTotal - 1) * 0.5) * 16;
        const arch = (isMainCounterpart ? -22 : 18) + offset;
        const breath = opts.reducedMotion
          ? 0
          : Math.sin(opts.timeSec * 1.7 + s * 1.4 + i) * 4;

        const ctrl = {
          x: (primary.x + other.x) * 0.5 + nx * (arch + breath),
          y: (primary.y + other.y) * 0.5 + ny * (arch + breath) - 12,
        };

        strokeProjectedBezierStrand(
          ctx,
          { x: primary.x, y: primary.y },
          ctrl,
          { x: other.x, y: other.y },
          primary.accentHex,
          other.accentHex,
          isMainCounterpart && s === 1 ? 2.4 : 1.5,
          isMainCounterpart ? 0.92 : 0.68,
          true
        );

        if (!opts.reducedMotion) {
          const t = (opts.timeSec * (isMainCounterpart ? 0.52 : 0.38) + s * 0.33) % 1;
          const u = 1 - t;
          const px = u * u * primary.x + 2 * u * t * ctrl.x + t * t * other.x;
          const py = u * u * primary.y + 2 * u * t * ctrl.y + t * t * other.y;
          drawPulseBead2D(
            ctx,
            px,
            py,
            isMainCounterpart ? 3.8 : 2.8,
            s % 2 === 0 ? '#F3C979' : '#2DD4BF',
            0.95 * Math.sin(t * Math.PI)
          );
        }
      }
    }
  }

  ctx.restore();
}
