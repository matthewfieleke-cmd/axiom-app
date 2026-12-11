/**
 * Three.js WebGL 3D Cosmic Universe Stage for Odyssey's Interdisciplinary Connections Mode.
 *
 * Renders a JWST & Cosmic-Web inspired navigable 3D universe across three continuous scales:
 *   1. Deep-Space Velvet Starfield framed by Sculpted Carina-Style Amber Nebula Dust Pillars
 *   2. 8 Volumetric Discipline Cluster Nebulae + 60 Tilted JWST Subtopic Galaxies featuring
 *      warm golden-ivory stellar bulges, dark logarithmic/equatorial dust lanes, star-forming
 *      H-II knots, and varied 3D inclinations (face-on, inclined, and edge-on discs)
 *   3. Silky Fibrous Cosmic-Web Gossamer Sheaths wrapping highlighted galaxies & surging
 *      outward along Two-Color Braided Gossamer Bridges while flaring connected cousin galaxies
 *   4. Warm Golden Sequential Lesson Ribbon linking cards along each galaxy's Curved 3D Spatial
 *      Room Arc while feathery gossamer tendrils branch outward into open space
 *   5. Layer-1 3D Raycasting + Software-WebGL (`isSoftwareGl`) `gl.fenceSync` frame pacing
 */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  COSMOS_NURSERY_VEIL_URL,
  COSMOS_SKYBOX_IMAGE_URL,
} from '../components/cosmicUniverseAssets';
import {
  buildFilamentStrandControlPoint,
  evalQuadraticBezier3D,
  type ConceptBridgeEdge,
  type GraphProgressOverlay,
} from './interdisciplinaryGraph';
import {
  computeGalaxyEntryProximity,
  computeStarMonolithBloom,
  smoothstep,
  vec3Add,
  vec3Distance,
  vec3Normalize,
  vec3Scale,
  vec3Sub,
  type CosmicFlightCameraState,
  type CosmicGalaxyNode,
  type CosmicUniverseLayout,
  type GalaxyMorphologyKind,
  type GossamerStreamSpec,
} from './cosmicUniverseMath';
import { clamp, damp, type Vec3 } from './spatialRoomMath';
import type { SubjectId } from '../types/curriculum';

export interface CosmicRaycastHit {
  kind: 'cluster' | 'galaxy' | 'stream';
  subjectId?: SubjectId;
  galaxyId?: string;
  streamId?: string;
  bridgeId?: string;
  subjectA?: SubjectId;
  subjectB?: SubjectId;
  worldPoint: Vec3;
}

export interface TetheredCousinStrandTarget {
  bridgeId: string;
  homePos: Vec3;
  tetherPos: Vec3;
  ctrlPos: Vec3;
  outwardPos: Vec3;
  colorA: string;
  colorB: string;
  isSelected: boolean;
}

export interface CosmicWebglFrameHighlight {
  focusedSubjectId: SubjectId | null;
  focusedGalaxyId: string | null;
  focusedStarId: string | null;
  hoveredSubjectId: SubjectId | null;
  hoveredGalaxyId: string | null;
  hoveredStreamId: string | null;
  sheathGalaxyId: string | null;
  flaringCousinGalaxyIds: string[];
  activeBridgeId: string | null;
  pulledCousinStarId: string | null;
  pulledHomeWorldPos?: Vec3 | null;
  pulledCousinWorldPos: Vec3 | null;
  inwardFlightProgress01?: number | null;
  tetheredCousinTargets?: TetheredCousinStrandTarget[];
}

export interface CosmicWebglStageController {
  readonly isSoftwareGl: boolean;
  resize: (width: number, height: number) => void;
  syncProgress: (overlay: GraphProgressOverlay) => void;
  syncHighlights: (hl: CosmicWebglFrameHighlight) => void;
  renderFrame: (
    cam: CosmicFlightCameraState,
    timeSec: number,
    reducedMotion: boolean
  ) => void;
  raycastTarget: (
    clientX: number,
    clientY: number,
    containerRect: DOMRect
  ) => CosmicRaycastHit | null;
  scheduleNextFrame: (cb: (nowMs: number) => void) => void;
  cancelScheduledFrame: () => void;
  dispose: () => void;
}

export function detectIsSoftwareWebGl(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function deterministicSeed01(index: number, salt: number): number {
  const x = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Deep obsidian sky dome texture with subtle amber dust rim glow along the cosmic perimeter.
 */
function createProceduralDeepVoidSkyTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#02040B');
    bg.addColorStop(0.5, '#040814');
    bg.addColorStop(1, '#03050C');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    const blobs = [
      { x: 64, y: 142, r: 125, color: 'rgba(156, 86, 32, 0.22)' },
      { x: 448, y: 174, r: 130, color: 'rgba(142, 74, 28, 0.20)' },
      { x: 256, y: 118, r: 160, color: 'rgba(22, 46, 86, 0.18)' },
      { x: 140, y: 205, r: 110, color: 'rgba(118, 56, 38, 0.18)' },
    ];
    for (const b of blobs) {
      const g = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, b.r);
      g.addColorStop(0, b.color);
      g.addColorStop(1, 'rgba(2, 4, 11, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 256);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Procedurally paints sculpted Carina-style amber-umber cosmic dust pillars (sRGB)
 * with dark chocolate dust cores and warm sunlit amber-gold rim crests to frame the
 * deep starfield void (inspired by the JWST Carina cliffs in IMG_2310).
 */
function createCarinaAmberPillarTexture(maxAnisotropy: number, variantSeed: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    // 1. Subtle warm Carina ionization backlight along the outer dust ridge
    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const px = size * (0.28 + 0.44 * deterministicSeed01(i + variantSeed * 31, 4));
      const py = size * (0.14 + 0.72 * t);
      const pr = 46 + deterministicSeed01(i, 9 + variantSeed) * 68;
      const g = ctx.createRadialGradient(px, py, 2, px, py, pr);
      if (i % 4 === 0) {
        g.addColorStop(0, 'rgba(156, 72, 102, 0.22)');
        g.addColorStop(0.55, 'rgba(92, 40, 56, 0.08)');
      } else {
        g.addColorStop(0, 'rgba(226, 142, 58, 0.28)');
        g.addColorStop(0.5, 'rgba(132, 66, 24, 0.13)');
      }
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Fine multi-scale craggy Carina dust-cliff silhouettes: crisp sunlit gold crest + dark umber interior
    for (let p = 0; p < 58; p++) {
      const frac = p / 57;
      const spineX =
        size * 0.46 +
        Math.sin(frac * 7.4 + variantSeed * 1.9) * 52 +
        Math.cos(frac * 15.2 + variantSeed) * 22 +
        (deterministicSeed01(p, 17 + variantSeed) - 0.5) * 44;
      const spineY = size * (0.08 + frac * 0.84);
      const r = 18 + deterministicSeed01(p, 23 + variantSeed) * 34;

      // Crisp sunlit amber-gold crest facing the interior starfield
      const rimX = spineX + 9;
      const rimY = spineY - 7;
      const rimGrad = ctx.createRadialGradient(rimX, rimY, 1, spineX, spineY, r * 1.15);
      rimGrad.addColorStop(0, 'rgba(252, 196, 112, 0.44)');
      rimGrad.addColorStop(0.28, 'rgba(188, 104, 38, 0.28)');
      rimGrad.addColorStop(0.7, 'rgba(72, 34, 15, 0.12)');
      rimGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.arc(spineX, spineY, r * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Deep dark-chocolate dust core carving crisp shadowed crags
      const coreGrad = ctx.createRadialGradient(
        spineX - 5,
        spineY + 4,
        1.5,
        spineX - 4,
        spineY + 3,
        r * 0.88
      );
      coreGrad.addColorStop(0, 'rgba(12, 7, 6, 0.86)');
      coreGrad.addColorStop(0.58, 'rgba(30, 15, 10, 0.54)');
      coreGrad.addColorStop(1, 'rgba(12, 7, 6, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(spineX - 4, spineY + 3, r * 0.88, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Pinprick newborn golden & sapphire stars emerging from the dust cliff tips
    ctx.globalCompositeOperation = 'lighter';
    for (let s = 0; s < 36; s++) {
      const sx = size * (0.24 + 0.52 * deterministicSeed01(s, 41 + variantSeed));
      const sy = size * (0.12 + 0.78 * deterministicSeed01(s, 53 + variantSeed));
      const sr = 1.6 + deterministicSeed01(s, 61) * 3.8;
      const sg = ctx.createRadialGradient(sx, sy, 0.2, sx, sy, sr);
      sg.addColorStop(0, s % 3 === 0 ? 'rgba(218, 236, 255, 0.85)' : 'rgba(255, 232, 174, 0.90)');
      sg.addColorStop(0.45, 'rgba(236, 156, 72, 0.22)');
      sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Soft cluster nebula envelope sprite texture (kept delicate so the tilted JWST spiral galaxies
 * inside each cluster remain razor-sharp and dominant).
 */
function createClusterNebulaCloudTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size * 0.5;
    const cy = size * 0.5;

    const base = ctx.createRadialGradient(cx, cy, 6, cx, cy, size * 0.48);
    base.addColorStop(0, 'rgba(255, 246, 226, 0.48)');
    base.addColorStop(0.26, 'rgba(215, 232, 250, 0.26)');
    base.addColorStop(0.58, 'rgba(155, 195, 235, 0.10)');
    base.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);

    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 + deterministicSeed01(i, 3) * 0.7;
      const dist = 18 + deterministicSeed01(i, 7) * 44;
      const lx = cx + Math.cos(ang) * dist;
      const ly = cy + Math.sin(ang) * dist * 0.84;
      const lr = 26 + deterministicSeed01(i, 11) * 42;
      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, lr);
      lg.addColorStop(0, 'rgba(255, 250, 240, 0.14)');
      lg.addColorStop(0.5, 'rgba(195, 225, 250, 0.06)');
      lg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, lr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Procedurally paints a high-resolution (512×512) JWST-inspired spiral galaxy disc texture:
 *   • Radiant warm golden-ivory stellar bulge core (#FFF7E2 -> #F2B95E -> #B86F2A)
 *   • Pearlescent silver-blue & starlight spiral arms (#DCE9FF -> #95B4E2)
 *   • Rose-magenta & amber H-II star-forming knots (#E580A8, #FFD186)
 *   • Dark logarithmic spiral dust lanes (#120A08) carved directly along the inner spiral arms!
 */
function createJwstGalaxyDiscTexture(
  morphology: GalaxyMorphologyKind,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size * 0.5;
    const cy = size * 0.5;

    // 1. Smooth pearlescent silver-blue & warm ivory galactic disc stellar bed
    const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.48);
    halo.addColorStop(0, 'rgba(255, 242, 208, 0.72)');
    halo.addColorStop(0.18, 'rgba(235, 214, 182, 0.42)');
    halo.addColorStop(0.45, 'rgba(176, 198, 236, 0.24)');
    halo.addColorStop(0.74, 'rgba(116, 148, 206, 0.10)');
    halo.addColorStop(0.92, 'rgba(72, 98, 156, 0.025)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);

    // Optional warm golden central stellar bar for barred-spiral galaxies
    if (morphology === 'barred-spiral') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(0.38);
      const barGrad = ctx.createRadialGradient(0, 0, 3, 0, 0, 74);
      barGrad.addColorStop(0, 'rgba(255, 244, 212, 0.76)');
      barGrad.addColorStop(0.55, 'rgba(232, 174, 94, 0.30)');
      barGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.scale(1.9, 0.44);
      ctx.fillStyle = barGrad;
      ctx.beginPath();
      ctx.arc(0, 0, 68, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Tightly Wound Multi-Turn Logarithmic Spiral Arms + Feathery Spurs (matching IMG_2310!)
    const armCount = morphology === 'flocculent-disc' ? 5 : 2;
    const twistTurns =
      morphology === 'barred-spiral'
        ? 6.4
        : morphology === 'flocculent-disc'
          ? 8.2
          : 7.5;
    const startR = morphology === 'barred-spiral' ? 32 : 14;

    ctx.globalCompositeOperation = 'lighter';
    for (let arm = 0; arm < armCount; arm++) {
      const baseTheta = (arm / armCount) * Math.PI * 2;
      const steps = 165;
      for (let s = 0; s < steps; s++) {
        const u = s / (steps - 1);
        const r = startR + Math.pow(u, 0.86) * (size * 0.44 - startR);
        // True logarithmic-feeling tightly wound spiral wrap
        const theta = baseTheta + Math.pow(u, 0.72) * twistTurns;

        // Primary gossamer stellar arm + 2 fine trailing feather spurs
        for (let sub = 0; sub < 3; sub++) {
          const spurAngle = theta + (sub === 0 ? 0 : sub === 1 ? 0.26 * u : -0.19 * u);
          const spurR = r + (sub === 0 ? 0 : sub === 1 ? 12 * u : -8 * u);
          const jitter =
            (deterministicSeed01(arm * 300 + s * 5 + sub, 19) - 0.5) * (5 + 13 * u);
          const px = cx + Math.cos(spurAngle) * spurR + jitter;
          const py = cy + Math.sin(spurAngle) * spurR - jitter * 0.7;
          const knotR = (1 - u * 0.45) * (sub === 0 ? 18 : 11) + 4.5;
          const alpha = (1 - u * 0.75) * (sub === 0 ? 0.115 : 0.052);

          const kg = ctx.createRadialGradient(px, py, 0.4, px, py, knotR);
          if (u < 0.28) {
            kg.addColorStop(0, `rgba(255, 240, 204, ${(alpha * 1.2).toFixed(3)})`);
            kg.addColorStop(0.5, `rgba(232, 184, 118, ${(alpha * 0.52).toFixed(3)})`);
          } else {
            kg.addColorStop(0, `rgba(224, 238, 255, ${alpha.toFixed(3)})`);
            kg.addColorStop(0.55, `rgba(146, 182, 240, ${(alpha * 0.46).toFixed(3)})`);
          }
          kg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = kg;
          ctx.beginPath();
          ctx.arc(px, py, knotR, 0, Math.PI * 2);
          ctx.fill();
        }

        // Hundreds of crisp pinprick star clusters & rose-amber H-II nurseries along the arms
        if (u > 0.12 && u < 0.94) {
          const pinAng =
            theta + (deterministicSeed01(s * 7 + arm * 53, 37) - 0.5) * 0.22;
          const pinR = r + (deterministicSeed01(s * 11 + arm, 29) - 0.5) * 10;
          const kx = cx + Math.cos(pinAng) * pinR;
          const ky = cy + Math.sin(pinAng) * pinR;
          const kr = 1.6 + deterministicSeed01(s + arm * 17, 43) * 4.4;
          const h2 = ctx.createRadialGradient(kx, ky, 0.2, kx, ky, kr);
          const pick = (s + arm) % 5;
          if (pick === 0 || pick === 3) {
            h2.addColorStop(0, 'rgba(246, 148, 186, 0.46)'); // rose H-II star nursery
            h2.addColorStop(0.5, 'rgba(188, 86, 134, 0.16)');
          } else if (pick === 1) {
            h2.addColorStop(0, 'rgba(255, 226, 162, 0.52)'); // warm golden cluster
            h2.addColorStop(0.5, 'rgba(226, 158, 76, 0.16)');
          } else {
            h2.addColorStop(0, 'rgba(232, 244, 255, 0.58)'); // crisp sapphire-white OB association
            h2.addColorStop(0.5, 'rgba(148, 188, 248, 0.18)');
          }
          h2.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = h2;
          ctx.beginPath();
          ctx.arc(kx, ky, kr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 3. Carve Fine Dark Chocolate-Umber Logarithmic Spiral Dust Lanes (matching IMG_2310!)
    ctx.globalCompositeOperation = 'source-over';
    const dustArms = armCount * 2;
    for (let da = 0; da < dustArms; da++) {
      const baseTheta = (da / dustArms) * Math.PI * 2 + 0.15;
      const dustSteps = 135;
      for (let s = 0; s < dustSteps; s++) {
        const u = s / (dustSteps - 1);
        if (u < 0.06 || u > 0.9) continue;
        const r = 13 + Math.pow(u, 0.86) * (size * 0.41 - 13);
        const theta = baseTheta + Math.pow(u, 0.72) * twistTurns;
        const wig = Math.sin(u * 34 + da * 2.3) * 3.2;
        const dx = cx + Math.cos(theta) * (r - 4) + wig;
        const dy = cy + Math.sin(theta) * (r - 4) - wig * 0.6;
        const dr = 4.2 + u * 9.5;
        const dustAlpha =
          (da < armCount ? 0.68 : 0.42) * Math.sin(((u - 0.06) / 0.84) * Math.PI);

        const dg = ctx.createRadialGradient(dx, dy, 0.4, dx, dy, dr);
        dg.addColorStop(0, `rgba(11, 7, 6, ${dustAlpha.toFixed(3)})`);
        dg.addColorStop(0.55, `rgba(26, 15, 11, ${(dustAlpha * 0.54).toFixed(3)})`);
        dg.addColorStop(1, 'rgba(11, 7, 6, 0)');
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Compact Radiant Warm Golden-Ivory Galactic Bulge Core
    ctx.globalCompositeOperation = 'lighter';
    const bulgeOuter = ctx.createRadialGradient(cx, cy, 0.8, cx, cy, size * 0.16);
    bulgeOuter.addColorStop(0, 'rgba(255, 252, 240, 0.98)');
    bulgeOuter.addColorStop(0.16, 'rgba(255, 228, 166, 0.82)');
    bulgeOuter.addColorStop(0.42, 'rgba(232, 162, 78, 0.34)');
    bulgeOuter.addColorStop(0.76, 'rgba(162, 92, 38, 0.09)');
    bulgeOuter.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bulgeOuter;
    ctx.beginPath();
    ctx.arc(cx, cy, size * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// ── Custom GLSL Shaders ──────────────────────────────────────────────────────

/**
 * JWST Tilted 3D Galaxy Disc Shader:
 * Preserves dark logarithmic dust-lane absorption via NormalBlending, automatically deepens
 * an equatorial dust band when viewed edge-on (matching the tilted & edge-on galaxies in IMG_2310),
 * keeps the stellar bulge warm golden-ivory, and tints outer star-forming arms subtly by discipline!
 */
const GALAXY_DISC_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying float vCamDist;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * vec3(0.0, 0.0, 1.0));
    vCamDist = distance(cameraPosition, worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const GALAXY_DISC_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uDisciplineColor;
  uniform float uBaseOpacity;
  uniform float uEntryProximity;
  uniform float uHighlight;
  uniform float uCousinFlare;
  uniform float uTime;

  varying vec2 vUv;
  varying float vCamDist;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  void main() {
    vec2 centered = vUv - vec2(0.5);
    float radial = clamp(length(centered) * 2.0, 0.0, 1.0);
    if (radial >= 1.0) discard;

    vec4 tex = texture2D(uMap, vUv);

    // When Odie enters a galaxy (uEntryProximity > 0), the disc expands 3.65x around the 3D Card Arc.
    // Dissolve magnified 1-texel canvas dots with a velvety 9-tap Gaussian filter + analytical GLSL spiral arms,
    // dark chocolate dust lanes, and crisp sub-pixel starlight knots!
    if (uEntryProximity > 0.01) {
      float blurR = uEntryProximity * 0.0085;
      vec4 smoothTex =
        tex * 0.24 +
        texture2D(uMap, vUv + vec2(blurR, 0.0)) * 0.12 +
        texture2D(uMap, vUv - vec2(blurR, 0.0)) * 0.12 +
        texture2D(uMap, vUv + vec2(0.0, blurR)) * 0.12 +
        texture2D(uMap, vUv - vec2(0.0, blurR)) * 0.12 +
        texture2D(uMap, vUv + vec2(blurR * 0.72, blurR * 0.72)) * 0.07 +
        texture2D(uMap, vUv + vec2(-blurR * 0.72, blurR * 0.72)) * 0.07 +
        texture2D(uMap, vUv + vec2(blurR * 0.72, -blurR * 0.72)) * 0.07 +
        texture2D(uMap, vUv + vec2(-blurR * 0.72, -blurR * 0.72)) * 0.07;

      float theta = atan(centered.y, centered.x);
      float logR = pow(max(radial, 0.02), 0.74);
      float spiralPhase = theta * 2.0 - logR * 14.5;
      float fineSpur = sin(theta * 5.0 - logR * 23.0 + sin(spiralPhase) * 1.3);

      // Silky resolution-independent outer spiral arm ridges & dark-umber dust filaments
      float armRidge = pow(0.5 + 0.5 * cos(spiralPhase), 2.4) * (0.72 + 0.28 * (0.5 + 0.5 * fineSpur));
      float dustLane = pow(0.5 + 0.5 * cos(spiralPhase + 1.05), 3.6) * smoothstep(0.22, 0.45, radial) * (1.0 - smoothstep(0.78, 0.96, radial));

      // Crisp sub-pixel pinpoint star nurseries scattered along the outer spiral arms
      vec2 starGrid = centered * 64.0;
      vec2 cellId = floor(starGrid);
      vec2 cellUv = fract(starGrid) - vec2(0.5);
      float rnd = hash21(cellId);
      vec2 starOffset = (vec2(rnd, fract(rnd * 17.3)) - vec2(0.5)) * 0.58;
      float starDist = length(cellUv - starOffset);
      float starPresence = step(0.84, rnd) * smoothstep(0.28, 0.50, radial) * (0.35 + 0.65 * armRidge);
      float pinpointStar = exp(-starDist * starDist * 95.0) * starPresence;
      vec3 starCol = mix(vec3(1.0, 0.89, 0.68), vec3(0.82, 0.91, 1.0), fract(rnd * 31.7));

      vec3 analyticArmCol = mix(vec3(0.80, 0.88, 1.0), uDisciplineColor * 0.65 + vec3(0.45), 0.38) * armRidge * 0.26;
      smoothTex.rgb = smoothTex.rgb * (1.0 - dustLane * 0.48) + analyticArmCol * smoothstep(0.22, 0.48, radial) + starCol * pinpointStar * 0.72;
      smoothTex.a = clamp(smoothTex.a * 0.88 + armRidge * 0.16 * smoothstep(0.20, 0.45, radial) + pinpointStar * 0.45, 0.0, 1.0);
      tex = mix(tex, smoothTex, uEntryProximity);
    }

    // Viewing angle relative to 3D galaxy disc: 1 = face-on, 0 = dramatic edge-on
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float faceOn = abs(dot(viewDir, normalize(vWorldNormal)));
    float edgeOnFactor = smoothstep(0.46, 0.14, faceOn) * (1.0 - uEntryProximity * 0.75);

    // Subtle discipline signature woven into outer spiral arms while keeping core golden-ivory!
    float armZone = smoothstep(0.16, 0.68, radial);
    vec3 naturalRgb = tex.rgb;
    vec3 tintedArms = mix(naturalRgb, naturalRgb * (vec3(0.62) + uDisciplineColor * 0.78), armZone * 0.46);

    // Edge-on equatorial dark dust lane absorption (carves dark band across edge-on discs!)
    float eqBand = exp(-pow(centered.y * 13.5, 2.0)) * smoothstep(0.92, 0.15, radial);
    float dustOcclusion = 1.0 - edgeOnFactor * eqBand * 0.66;
    vec3 shadedRgb = tintedArms * dustOcclusion;

    // Boost warm golden bulge & outer spiral arms when highlighted or flaring as a cousin galaxy,
    // while gently parting the bright inner core as Odie enters the card sanctuary!
    float cousinPulse = uCousinFlare * (0.78 + 0.22 * sin(uTime * 3.6));
    float energy = clamp(uHighlight + cousinPulse * 0.92, 0.0, 1.35);
    float coreDampOnEntry = 1.0 - uEntryProximity * 0.88;
    vec3 goldenCoreBoost = vec3(1.0, 0.86, 0.56) * exp(-radial * radial * 14.0) * (0.18 + energy * 0.42) * coreDampOnEntry;
    vec3 rawCol = shadedRgb * (1.12 + energy * 0.34) + goldenCoreBoost;
    vec3 finalRgb = rawCol / (vec3(1.0) + rawCol * 0.32);

    // Hollow only the central card sanctuary (radial < 0.46) when inside the galaxy so soft outer
    // spiral arms, dark dust lanes, and star-forming knots visibly surround the 3D Card Arc!
    float outerSpiralSanctuaryRing = smoothstep(0.17, 0.46, radial);
    float sanctuaryMask = mix(1.0, outerSpiralSanctuaryRing * 0.92, uEntryProximity);
    float extremeNearSafety = smoothstep(28.0, 75.0, vCamDist);
    float farFade = 1.0 - smoothstep(9500.0, 12500.0, vCamDist);
    float radialSoftEdge = 1.0 - smoothstep(0.84, 1.0, radial);
    float alpha = clamp(tex.a * uBaseOpacity * sanctuaryMask * extremeNearSafety * farFade * radialSoftEdge * (1.0 + energy * 0.20), 0.0, 0.96);

    if (alpha < 0.005) discard;
    gl_FragColor = vec4(finalRgb, alpha);
  }
`;

/**
 * Silky Cosmic-Web Gossamer Sheath Shader (modeled directly on IMG_2309_0e483ada.jpeg):
 * Wraps highlighted & cousin-flaring galaxies in multi-layered, counter-flowing fibrous
 * blue-silver & discipline-tinted gossamer filaments + delicate astronomical diffraction rays!
 */
const GALAXY_SHEATH_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying float vCamDist;

  void main() {
    vUv = uv;
    // Camera-billboarded around the galaxy center so the silky gossamer cocoon wraps cleanly from every 3D flight angle
    vec3 centerWorld = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
    vCamDist = distance(cameraPosition, centerWorld);
    float scaleX = length(vec3(modelMatrix[0][0], modelMatrix[0][1], modelMatrix[0][2]));
    float scaleY = length(vec3(modelMatrix[1][0], modelMatrix[1][1], modelMatrix[1][2]));

    vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
    vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
    vec3 worldPos = centerWorld + camRight * (position.x * scaleX) + camUp * (position.y * scaleY);
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
  }
`;

const GALAXY_SHEATH_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uDisciplineColor;
  uniform float uSheathSurge;   // 0..1 when hovered, focused, or locked in flight reticle
  uniform float uCousinFlare;   // 0..1 when flaring in resonance with a highlighted cousin galaxy
  uniform float uTime;
  uniform float uReducedMotion;
  uniform float uPhaseSeed;

  varying vec2 vUv;
  varying float vCamDist;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;

    float motion = 1.0 - uReducedMotion;
    float theta = atan(p.y, p.x);

    // Silky fibrous cosmic-web cocoon rings & swirling multi-filament tendrils (like IMG_2309)
    float warp1 = sin(theta * 5.0 + r * 9.5 - uTime * 0.85 * motion + uPhaseSeed * 6.28);
    float warp2 = cos(theta * 9.0 - r * 14.0 + uTime * 0.65 * motion - uPhaseSeed * 4.1);
    float warp3 = sin(theta * 15.0 + warp1 * 1.6 + r * 18.0);

    // Nested silky cocoon shell around r = 0.34 .. 0.78
    float cocoonShell = exp(-pow((r - (0.46 + warp1 * 0.055)) * 5.4, 2.0));
    float fineFibers = pow(0.5 + 0.5 * cos(r * 28.0 + warp1 * 2.2 + warp2 * 1.4), 2.2);
    float radialStreamers = pow(0.5 + 0.5 * warp3, 2.6) * smoothstep(0.22, 0.55, r) * (1.0 - smoothstep(0.68, 0.98, r));

    // Outward surging wave rings when highlighted!
    float surgeWave = 0.5 + 0.5 * sin(r * 18.0 - uTime * 3.1 * motion);
    float surgeHalo = cocoonShell * (0.55 + 0.45 * fineFibers) + radialStreamers * (0.45 + 0.55 * surgeWave);

    // Subtle 4-ray JWST golden-silver core diffraction spike when active or flaring as cousin
    float rotA = 0.42;
    vec2 pr = vec2(p.x * cos(rotA) - p.y * sin(rotA), p.x * sin(rotA) + p.y * cos(rotA));
    float spike = (exp(-abs(pr.x) * 32.0) * exp(-abs(pr.y) * 3.8) + exp(-abs(pr.y) * 32.0) * exp(-abs(pr.x) * 3.8)) * (1.0 - r);

    float cousinPulse = uCousinFlare * (0.72 + 0.28 * sin(uTime * 3.6 * motion + uPhaseSeed * 6.28));
    // Whisper-subtle cosmic web connectivity at rest (0.10), surging dramatically on highlight (1.0) or cousin flare!
    float activity = clamp(0.09 + uSheathSurge * 0.95 + cousinPulse * 0.82, 0.0, 1.25);

    vec3 silkSilverBlue = vec3(0.72, 0.83, 0.98);
    vec3 warmGold = vec3(1.0, 0.86, 0.58);
    vec3 sheathTint = mix(silkSilverBlue, uDisciplineColor, 0.42);
    sheathTint = mix(sheathTint, warmGold, cousinPulse * 0.35);

    vec3 rawRgb =
      sheathTint * surgeHalo * (0.75 + uSheathSurge * 0.75) +
      mix(warmGold, vec3(0.92, 0.96, 1.0), 0.45) * spike * (uSheathSurge * 0.55 + cousinPulse * 0.65);

    vec3 finalRgb = rawRgb / (vec3(1.0) + rawRgb * 0.42);

    float innerPart = smoothstep(225.0, 385.0, vCamDist);
    float farFade = 1.0 - smoothstep(9500.0, 12500.0, vCamDist);
    float edgeFade = 1.0 - smoothstep(0.76, 1.0, r);
    float alpha = clamp((surgeHalo * 0.68 + spike * 0.45) * activity * innerPart * farFade * edgeFade, 0.0, 0.88);

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(finalRgb * alpha, alpha);
  }
`;

const GOSSAMER_RIBBON_VERTEX_SHADER = /* glsl */ `
  attribute vec3 aTangent;
  attribute float aSide;
  attribute float aHalfWidth;
  attribute vec3 aColorA;
  attribute vec3 aColorB;
  attribute vec4 aMeta; // x: pulseSpeedHz, y: phaseSeed, z: isGoldenMastery, w: highlightBoost

  uniform float uTime;
  uniform float uReducedMotion;

  varying vec2 vUv;
  varying vec3 vColorA;
  varying vec3 vColorB;
  varying vec4 vMeta;
  varying float vCamDist;

  void main() {
    vUv = uv;
    vColorA = aColorA;
    vColorB = aColorB;
    vMeta = aMeta;

    vec3 worldCenter = position;
    vec3 toCam = cameraPosition - worldCenter;
    float camDist = length(toCam);
    vCamDist = camDist;
    vec3 viewDir = camDist > 0.001 ? toCam / camDist : vec3(0.0, 0.0, 1.0);

    vec3 sideDir = cross(viewDir, normalize(aTangent));
    float sideLen = length(sideDir);
    if (sideLen < 0.001) {
      sideDir = vec3(0.0, 1.0, 0.0);
    } else {
      sideDir /= sideLen;
    }

    float motionMask = 1.0 - uReducedMotion;
    float taper = sin(uv.x * 3.14159265);
    float wave1 = sin(uv.x * 7.85 + uTime * 0.95 + aMeta.y * 6.283) * (0.45 + 0.55 * motionMask);
    float wave2 = cos(uv.x * 13.4 - uTime * 0.72 + aMeta.y * 4.712) * (0.35 + 0.65 * motionMask);
    vec3 driftDir = normalize(cross(normalize(aTangent), sideDir));
    vec3 driftedCenter =
      worldCenter +
      driftDir * (wave1 * aHalfWidth * 0.52 * taper) +
      sideDir * (wave2 * aHalfWidth * 0.34 * taper);

    // Highlighted gossamer bridges widen into lush fibrous cosmic-web sheaths!
    float dynamicWidth = aHalfWidth * (1.08 + aMeta.w * 0.68);
    vec3 displaced = driftedCenter + sideDir * (aSide * dynamicWidth);

    gl_Position = projectionMatrix * viewMatrix * vec4(displaced, 1.0);
  }
`;

const GOSSAMER_RIBBON_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uGlobalOpacity;
  uniform float uReducedMotion;

  varying vec2 vUv;
  varying vec3 vColorA;
  varying vec3 vColorB;
  varying vec4 vMeta;
  varying float vCamDist;

  void main() {
    float u = vUv.x;
    float vCentered = vUv.y * 2.0 - 1.0;
    float absV = abs(vCentered);

    float endFade = smoothstep(0.0, 0.10, u) * smoothstep(1.0, 0.90, u);

    // Multi-filament fibrous cosmic-web braiding (inspired by IMG_2309)
    float wispWave1 = sin(u * 19.0 - uTime * 1.25 + vMeta.y * 6.28 + vCentered * 5.8);
    float wispWave2 = sin(u * 31.0 + uTime * 0.92 - vMeta.y * 4.10 - vCentered * 9.2);
    float fineFibers = 0.5 + 0.5 * cos(vCentered * 14.5 + sin(u * 15.0 + vMeta.y * 6.28) * 2.1);
    float braidedSub = 0.5 + 0.5 * cos(vCentered * 7.8 + cos(u * 10.5 - uTime * 0.6) * 1.6);
    float featheryWisp =
      (0.54 + 0.46 * (0.55 * wispWave1 + 0.45 * wispWave2)) *
      (0.52 + 0.48 * fineFibers);

    float outerVeil = pow(max(0.0, 1.0 - absV), 2.15) * featheryWisp;
    float innerCore = exp(-absV * absV * 11.5) * (0.42 + 0.58 * braidedSub);

    // Traveling bioluminescent pulses surging outward along the bridge
    float motionMask = 1.0 - uReducedMotion;
    float speed = vMeta.x * (0.9 + vMeta.w * 0.55);
    float pulseCoord1 = fract(u * 1.45 - uTime * speed * motionMask + vMeta.y);
    float pulseCoord2 = fract((1.0 - u) * 1.15 - uTime * speed * 0.78 * motionMask + vMeta.y * 1.7);

    float packet1 = exp(-pow((pulseCoord1 - 0.5) * 5.8, 2.0));
    float packet2 = exp(-pow((pulseCoord2 - 0.5) * 6.6, 2.0)) * 0.72;
    float harmonicPulse = (packet1 + packet2) * exp(-absV * absV * 6.8);

    // Two-color braided gradient: weave Color A and Color B across counter-twisting sub-strands!
    float braidSide = clamp(0.5 + 0.45 * sin(u * 12.56 + vCentered * 3.14 + vMeta.y * 6.28), 0.0, 1.0);
    vec3 linearGrad = mix(vColorA, vColorB, smoothstep(0.12, 0.88, u));
    vec3 braidedColors = mix(mix(vColorA, vColorB, braidSide), linearGrad, 0.58);
    // Blend with silky cosmic-web silver-blue sheen so strands feel organic and ethereal
    vec3 cosmicSilk = mix(braidedColors, vec3(0.80, 0.88, 1.0), 0.24);

    vec3 goldenAmber = vec3(0.97, 0.80, 0.44);
    vec3 strandTint = mix(cosmicSilk, goldenAmber, clamp(vMeta.z * 0.72, 0.0, 0.86));
    vec3 pulseTint = mix(vec3(0.96, 0.96, 1.0), goldenAmber, clamp(0.28 + vMeta.z * 0.72, 0.0, 1.0));

    // Silky surge when highlighted while preserving rich two-color braided discipline hues
    float focusGain = 0.28 + vMeta.w * 0.78 + vMeta.z * 0.28;
    float baseGlow = (outerVeil * 0.54 + innerCore * 0.34) * focusGain;

    vec3 rawRgb =
      strandTint * baseGlow * 1.14 +
      pulseTint * harmonicPulse * (0.28 + vMeta.w * 0.68);
    vec3 finalRgb = rawRgb / (vec3(1.0) + rawRgb * 0.48);

    float nearPart = smoothstep(32.0, 135.0, vCamDist);
    float distFade = 1.0 - smoothstep(9500.0, 12500.0, vCamDist);
    float boostOpacity = mix(uGlobalOpacity, min(0.74, uGlobalOpacity * 1.85 + 0.16), clamp(vMeta.w, 0.0, 1.0));
    float alpha = clamp((baseGlow * 0.70 + harmonicPulse * 0.46) * endFade * nearPart * distFade * boostOpacity, 0.0, 0.84);

    if (alpha < 0.004) discard;
    gl_FragColor = vec4(finalRgb * alpha, alpha);
  }
`;

const STARFIELD_VERTEX_SHADER = /* glsl */ `
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aBloomSuppress;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSizeScale;
  uniform float uReducedMotion;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    float dist = max(20.0, -mvPos.z);

    float twinkle = 0.84 + 0.16 * sin(uTime * 1.9 + aPhase * 6.28318) * (1.0 - uReducedMotion);
    float bloomMask = max(0.0, aBloomSuppress);
    float bgIsolationMask = clamp(1.0 + min(0.0, aBloomSuppress), 0.0, 1.0);
    vAlpha = twinkle * (1.0 - bloomMask * 0.72) * bgIsolationMask;

    float ptSize = aSize * uSizeScale * uPixelRatio * (360.0 / dist) * (1.0 + bloomMask * 0.85);
    gl_PointSize = clamp(ptSize, 1.4, 54.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const STARFIELD_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    float r = sqrt(r2);
    float core = exp(-r * r * 10.5);
    float halo = pow(max(0.0, 1.0 - r), 2.4) * 0.52;
    float crossGlint = exp(-abs(p.x) * 14.0) * exp(-abs(p.y) * 3.2) + exp(-abs(p.y) * 14.0) * exp(-abs(p.x) * 3.2);
    float intensity = core + halo + crossGlint * 0.18 * (1.0 - r);

    vec3 rgb = mix(vColor, vec3(1.0, 0.99, 0.95), clamp(core * 0.85, 0.0, 1.0));
    float alpha = clamp(intensity * vAlpha, 0.0, 1.0);
    if (alpha < 0.005) discard;
    gl_FragColor = vec4(rgb * alpha, alpha);
  }
`;

const NEBULA_CLOUD_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying float vCamDist;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vCamDist = distance(cameraPosition, worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const NEBULA_CLOUD_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform float uBaseOpacity;
  uniform float uInnerClearStart;
  uniform float uInnerClearEnd;
  uniform float uHighlight;

  varying vec2 vUv;
  varying float vCamDist;

  void main() {
    vec4 tex = texture2D(uMap, vUv);
    float radial = clamp(length(vUv - vec2(0.5)) * 2.0, 0.0, 1.0);
    vec3 col = mix(uSecondaryColor, uPrimaryColor, smoothstep(0.1, 0.72, radial));
    col = mix(col, vec3(1.0, 0.95, 0.84), clamp((1.0 - radial) * 0.36, 0.0, 0.42));

    float innerPart = smoothstep(uInnerClearStart, uInnerClearEnd, vCamDist);
    float farFade = 1.0 - smoothstep(9500.0, 12500.0, vCamDist);
    float alpha = clamp(tex.a * uBaseOpacity * innerPart * farFade * (1.0 + uHighlight * 0.28), 0.0, 0.72);

    if (alpha < 0.004) discard;
    vec3 rawNeb = col * tex.rgb * (1.02 + uHighlight * 0.22);
    vec3 tonedNeb = rawNeb / (vec3(1.0) + rawNeb * 0.62);
    gl_FragColor = vec4(tonedNeb * alpha, alpha);
  }
`;

// ── Ribbon Geometry Builder ──────────────────────────────────────────────────

interface RibbonCurveDescriptor {
  p0: Vec3;
  p1: Vec3;
  p2: Vec3;
  halfWidth: number;
  colorA: THREE.Color;
  colorB: THREE.Color;
  pulseSpeedHz: number;
  phaseSeed: number;
  isGoldenMastery: number;
  highlightBoost: number;
  streamGroupKey: string;
}

interface DynamicRibbonMeshBundle {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  descriptors: RibbonCurveDescriptor[];
  segmentsPerCurve: number;
  metaAttr: THREE.BufferAttribute;
}

function buildGossamerRibbonMesh(
  descriptors: RibbonCurveDescriptor[],
  segmentsPerCurve: number,
  globalOpacity: number,
  renderOrder: number
): DynamicRibbonMeshBundle {
  const curveCount = descriptors.length;
  const vertsPerCurve = (segmentsPerCurve + 1) * 2;
  const trisPerCurve = segmentsPerCurve * 2;

  const totalVerts = Math.max(4, curveCount * vertsPerCurve);
  const totalIndices = Math.max(6, curveCount * trisPerCurve * 3);

  const positions = new Float32Array(totalVerts * 3);
  const tangents = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const sides = new Float32Array(totalVerts);
  const halfWidths = new Float32Array(totalVerts);
  const colorsA = new Float32Array(totalVerts * 3);
  const colorsB = new Float32Array(totalVerts * 3);
  const metas = new Float32Array(totalVerts * 4);
  const indices = new Uint32Array(totalIndices);

  let vCursor = 0;
  let iCursor = 0;

  for (let c = 0; c < curveCount; c++) {
    const desc = descriptors[c];
    const baseVert = vCursor;

    for (let s = 0; s <= segmentsPerCurve; s++) {
      const u = s / segmentsPerCurve;
      const pt = evalQuadraticBezier3D(desc.p0, desc.p1, desc.p2, u);

      const txRaw =
        2 * (1 - u) * (desc.p1.x - desc.p0.x) + 2 * u * (desc.p2.x - desc.p1.x);
      const tyRaw =
        2 * (1 - u) * (desc.p1.y - desc.p0.y) + 2 * u * (desc.p2.y - desc.p1.y);
      const tzRaw =
        2 * (1 - u) * (desc.p1.z - desc.p0.z) + 2 * u * (desc.p2.z - desc.p1.z);
      const tNorm = vec3Normalize({ x: txRaw, y: tyRaw, z: tzRaw });

      const endPinch = 0.42 + 0.58 * Math.sin(u * Math.PI);
      const w = desc.halfWidth * endPinch;

      for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
        const sideSign = sideIdx === 0 ? -1 : 1;
        const p3 = vCursor * 3;
        const p2 = vCursor * 2;
        const p4 = vCursor * 4;

        positions[p3] = pt.x;
        positions[p3 + 1] = pt.y;
        positions[p3 + 2] = pt.z;

        tangents[p3] = tNorm.x;
        tangents[p3 + 1] = tNorm.y;
        tangents[p3 + 2] = tNorm.z;

        uvs[p2] = u;
        uvs[p2 + 1] = sideIdx === 0 ? 0 : 1;

        sides[vCursor] = sideSign;
        halfWidths[vCursor] = w;

        colorsA[p3] = desc.colorA.r;
        colorsA[p3 + 1] = desc.colorA.g;
        colorsA[p3 + 2] = desc.colorA.b;

        colorsB[p3] = desc.colorB.r;
        colorsB[p3 + 1] = desc.colorB.g;
        colorsB[p3 + 2] = desc.colorB.b;

        metas[p4] = desc.pulseSpeedHz;
        metas[p4 + 1] = desc.phaseSeed;
        metas[p4 + 2] = desc.isGoldenMastery;
        metas[p4 + 3] = desc.highlightBoost;

        vCursor++;
      }

      if (s < segmentsPerCurve) {
        const row0 = baseVert + s * 2;
        const row1 = row0 + 2;
        indices[iCursor++] = row0;
        indices[iCursor++] = row1;
        indices[iCursor++] = row0 + 1;

        indices[iCursor++] = row0 + 1;
        indices[iCursor++] = row1;
        indices[iCursor++] = row1 + 1;
      }
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('aTangent', new THREE.BufferAttribute(tangents, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setAttribute('aSide', new THREE.BufferAttribute(sides, 1));
  geom.setAttribute('aHalfWidth', new THREE.BufferAttribute(halfWidths, 1));
  geom.setAttribute('aColorA', new THREE.BufferAttribute(colorsA, 3));
  geom.setAttribute('aColorB', new THREE.BufferAttribute(colorsB, 3));
  const metaAttr = new THREE.BufferAttribute(metas, 4);
  geom.setAttribute('aMeta', metaAttr);
  geom.setIndex(new THREE.BufferAttribute(indices, 1));
  geom.setDrawRange(0, curveCount * trisPerCurve * 3);
  geom.computeBoundingSphere();

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uGlobalOpacity: { value: globalOpacity },
      uReducedMotion: { value: 0 },
    },
    vertexShader: GOSSAMER_RIBBON_VERTEX_SHADER,
    fragmentShader: GOSSAMER_RIBBON_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = renderOrder;

  return {
    mesh,
    descriptors,
    segmentsPerCurve,
    metaAttr,
  };
}

// ── Main WebGL Stage Factory ─────────────────────────────────────────────────

export function createCosmicWebglStage(
  container: HTMLElement,
  layout: CosmicUniverseLayout,
  initialProgress: GraphProgressOverlay
): CosmicWebglStageController {
  const isSoftwareGl = detectIsSoftwareWebGl();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.setClearColor(0x03060e, 1);
  renderer.setPixelRatio(
    isSoftwareGl
      ? 1
      : Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2)
  );
  renderer.shadowMap.enabled = false;

  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  let contextLost = false;
  const onContextLost = (e: Event) => {
    e.preventDefault();
    contextLost = true;
  };
  const onContextRestored = () => {
    contextLost = false;
  };
  canvas.addEventListener('webglcontextlost', onContextLost, false);
  canvas.addEventListener('webglcontextrestored', onContextRestored, false);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x03060e);
  scene.fog = new THREE.FogExp2(0x03060e, 0.000056);

  let envRT: THREE.WebGLRenderTarget | null = null;
  if (!isSoftwareGl) {
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();
  }

  const hemiLight = new THREE.HemisphereLight(0x88b8e8, 0x24160d, 0.85);
  scene.add(hemiLight);
  const keyLight = new THREE.DirectionalLight(0xfff0d2, 1.28);
  keyLight.position.set(420, 680, 460);
  scene.add(keyLight);

  const initW = Math.max(1, container.clientWidth || 1280);
  const initH = Math.max(1, container.clientHeight || 800);
  const camera = new THREE.PerspectiveCamera(56, initW / initH, 4, 20000);
  camera.rotation.order = 'YXZ';

  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];
  const disposableTextures: THREE.Texture[] = [];

  const sharedPlaneGeo = new THREE.PlaneGeometry(1, 1, 1, 1);
  const proxySphereGeo = new THREE.SphereGeometry(1, 12, 10);
  disposableGeometries.push(sharedPlaneGeo, proxySphereGeo);

  // ── 1. Deep-Space Obsidian Sky Dome + Sculpted Carina Amber Nebula Dust Pillars ─
  const fallbackSkyTex = createProceduralDeepVoidSkyTexture(maxAnisotropy);
  disposableTextures.push(fallbackSkyTex);

  const skyGeo = new THREE.SphereGeometry(11500, 40, 28);
  const skyMat = new THREE.MeshBasicMaterial({
    map: fallbackSkyTex,
    color: 0x42536b,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.renderOrder = -30;
  skyDome.frustumCulled = false;
  scene.add(skyDome);
  disposableGeometries.push(skyGeo);
  disposableMaterials.push(skyMat);

  const veilGeo = new THREE.SphereGeometry(9600, 32, 22);
  const veilMat = new THREE.MeshBasicMaterial({
    map: fallbackSkyTex,
    color: 0x92a8cf,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.08,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const veilDome = new THREE.Mesh(veilGeo, veilMat);
  veilDome.renderOrder = -29;
  veilDome.frustumCulled = false;
  scene.add(veilDome);
  disposableGeometries.push(veilGeo);
  disposableMaterials.push(veilMat);

  const texLoader = new THREE.TextureLoader();
  let disposed = false;

  texLoader.load(
    COSMOS_SKYBOX_IMAGE_URL,
    (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAnisotropy;
      disposableTextures.push(tex);
      skyMat.map = tex;
      skyMat.needsUpdate = true;
    },
    undefined,
    () => {}
  );

  texLoader.load(
    COSMOS_NURSERY_VEIL_URL,
    (tex) => {
      if (disposed) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(2, 1);
      tex.anisotropy = maxAnisotropy;
      disposableTextures.push(tex);
      veilMat.map = tex;
      veilMat.opacity = 0.09;
      veilMat.needsUpdate = true;
    },
    undefined,
    () => {}
  );

  // Sculpted Carina-style Amber Nebula Dust Pillars framing the left, bottom-left,
  // bottom-right, and upper perimeter of the deep starfield void (true 3D parallax!)
  const carinaTexA = createCarinaAmberPillarTexture(maxAnisotropy, 1);
  const carinaTexB = createCarinaAmberPillarTexture(maxAnisotropy, 2);
  disposableTextures.push(carinaTexA, carinaTexB);

  const isPortraitLayout = layout.orientation === 'portrait';
  const pillarPlacements: Array<{
    pos: Vec3;
    sx: number;
    sy: number;
    rotZ: number;
    tex: THREE.CanvasTexture;
    opacity: number;
  }> = isPortraitLayout
    ? [
        // Portrait mobile Carina amber cliffs framing top-left, top-right, left flank, and lower corners
        // while keeping the central vertical cluster spine crisp and dark!
        { pos: { x: -870, y: 1460, z: -720 }, sx: 1180, sy: 1620, rotZ: -0.28, tex: carinaTexA, opacity: 0.56 },
        { pos: { x: 990, y: 1580, z: -840 }, sx: 1140, sy: 1480, rotZ: -2.45, tex: carinaTexB, opacity: 0.46 },
        { pos: { x: -1010, y: -110, z: -640 }, sx: 940, sy: 1860, rotZ: 0.14, tex: carinaTexB, opacity: 0.50 },
        { pos: { x: -800, y: -1580, z: -560 }, sx: 1280, sy: 1320, rotZ: 1.12, tex: carinaTexA, opacity: 0.56 },
        { pos: { x: 930, y: -1540, z: -620 }, sx: 1260, sy: 1340, rotZ: -0.88, tex: carinaTexB, opacity: 0.52 },
        { pos: { x: 120, y: -1250, z: 2650 }, sx: 1750, sy: 1320, rotZ: 1.55, tex: carinaTexA, opacity: 0.44 },
      ]
    : [
        // Widescreen desktop Carina perimeter cliffs scaled proportionally for the spacious overview camera
        { pos: { x: -3520, y: -90, z: -980 }, sx: 2120, sy: 3700, rotZ: 0.12, tex: carinaTexA, opacity: 0.62 },
        { pos: { x: -2790, y: -1830, z: -620 }, sx: 2350, sy: 2000, rotZ: 1.18, tex: carinaTexB, opacity: 0.56 },
        { pos: { x: 2960, y: -1770, z: -740 }, sx: 2440, sy: 2090, rotZ: -0.86, tex: carinaTexA, opacity: 0.58 },
        { pos: { x: -3310, y: 1710, z: -1360 }, sx: 2100, sy: 1860, rotZ: -0.45, tex: carinaTexB, opacity: 0.48 },
        { pos: { x: 3720, y: 230, z: -1280 }, sx: 1920, sy: 3050, rotZ: 2.85, tex: carinaTexB, opacity: 0.50 },
        { pos: { x: 340, y: -1950, z: 3650 }, sx: 2820, sy: 2040, rotZ: 1.55, tex: carinaTexA, opacity: 0.48 },
      ];

  for (const pp of pillarPlacements) {
    const pMat = new THREE.MeshBasicMaterial({
      map: pp.tex,
      transparent: true,
      opacity: pp.opacity,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
      fog: false,
    });
    disposableMaterials.push(pMat);
    const pMesh = new THREE.Mesh(sharedPlaneGeo, pMat);
    pMesh.position.set(pp.pos.x, pp.pos.y, pp.pos.z);
    pMesh.lookAt(0, 40, 1400);
    pMesh.rotateZ(pp.rotZ);
    pMesh.scale.set(pp.sx, pp.sy, 1);
    pMesh.renderOrder = -16;
    scene.add(pMesh);
  }

  // ── 2. 360° Multi-Depth Ambient Parallax Starfield + Distant Tiny Background Galaxies ─
  const bgStarCount = 2150;
  const bgPositions = new Float32Array(bgStarCount * 3);
  const bgSizes = new Float32Array(bgStarCount);
  const bgColors = new Float32Array(bgStarCount * 3);
  const bgPhases = new Float32Array(bgStarCount);
  const bgBloomSuppress = new Float32Array(bgStarCount);

  const starPalette = [
    new THREE.Color('#FFF8E7'),
    new THREE.Color('#E5F0FF'),
    new THREE.Color('#F5C87A'),
    new THREE.Color('#FFE3B8'),
    new THREE.Color('#B8D2FF'),
  ];

  for (let i = 0; i < bgStarCount; i++) {
    const u = deterministicSeed01(i, 1) * 2 - 1;
    const theta = deterministicSeed01(i, 2) * Math.PI * 2;
    const sqrtOneMinusU2 = Math.sqrt(Math.max(0, 1 - u * u));
    const r = 820 + Math.pow(deterministicSeed01(i, 3), 0.78) * 6900;

    bgPositions[i * 3] = r * sqrtOneMinusU2 * Math.cos(theta);
    bgPositions[i * 3 + 1] = r * u;
    bgPositions[i * 3 + 2] = r * sqrtOneMinusU2 * Math.sin(theta);

    bgSizes[i] = 3.2 + Math.pow(deterministicSeed01(i, 4), 2.5) * 12.5;
    const c = starPalette[i % starPalette.length];
    bgColors[i * 3] = c.r;
    bgColors[i * 3 + 1] = c.g;
    bgColors[i * 3 + 2] = c.b;
    bgPhases[i] = deterministicSeed01(i, 5);
    bgBloomSuppress[i] = 0;
  }

  const bgStarGeo = new THREE.BufferGeometry();
  bgStarGeo.setAttribute('position', new THREE.BufferAttribute(bgPositions, 3));
  bgStarGeo.setAttribute('aSize', new THREE.BufferAttribute(bgSizes, 1));
  bgStarGeo.setAttribute('aColor', new THREE.BufferAttribute(bgColors, 3));
  bgStarGeo.setAttribute('aPhase', new THREE.BufferAttribute(bgPhases, 1));
  bgStarGeo.setAttribute('aBloomSuppress', new THREE.BufferAttribute(bgBloomSuppress, 1));

  const bgStarMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uSizeScale: { value: 1.0 },
      uReducedMotion: { value: 0 },
    },
    vertexShader: STARFIELD_VERTEX_SHADER,
    fragmentShader: STARFIELD_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const bgStarPoints = new THREE.Points(bgStarGeo, bgStarMat);
  bgStarPoints.frustumCulled = false;
  bgStarPoints.renderOrder = -12;
  scene.add(bgStarPoints);
  disposableGeometries.push(bgStarGeo);
  disposableMaterials.push(bgStarMat);

  // ── 3. Cluster Nebulae (8) & JWST Golden-Core Tilted Galaxies + Gossamer Sheaths (60) ─
  const clusterCloudTex = createClusterNebulaCloudTexture(maxAnisotropy);
  const jwstGrandSpiralTex = createJwstGalaxyDiscTexture('grand-spiral', maxAnisotropy);
  const jwstBarredSpiralTex = createJwstGalaxyDiscTexture('barred-spiral', maxAnisotropy);
  const jwstFlocculentTex = createJwstGalaxyDiscTexture('flocculent-disc', maxAnisotropy);
  disposableTextures.push(
    clusterCloudTex,
    jwstGrandSpiralTex,
    jwstBarredSpiralTex,
    jwstFlocculentTex
  );

  const galaxyTexByMorphology: Record<GalaxyMorphologyKind, THREE.CanvasTexture> = {
    'grand-spiral': jwstGrandSpiralTex,
    'barred-spiral': jwstBarredSpiralTex,
    'flocculent-disc': jwstFlocculentTex,
  };

  const proxyInvisibleMat = new THREE.MeshBasicMaterial({ visible: false });
  disposableMaterials.push(proxyInvisibleMat);
  const interactableProxies: THREE.Object3D[] = [];

  interface ClusterVisualEntry {
    id: string;
    subjectId: SubjectId;
    group: THREE.Group;
    spinDisc: THREE.Mesh;
    materials: THREE.ShaderMaterial[];
    spinSpeed: number;
  }

  interface GalaxyVisualEntry {
    id: string;
    subjectId: SubjectId;
    galaxyRef: CosmicGalaxyNode;
    group: THREE.Group;
    spinDisc: THREE.Mesh;
    baseDiscScale: number;
    restQuat: THREE.Quaternion;
    sanctuaryQuat: THREE.Quaternion;
    discMat: THREE.ShaderMaterial;
    sheathMat: THREE.ShaderMaterial;
    spinSpeed: number;
    targetHighlight: number;
    currentHighlight: number;
    targetCousinFlare: number;
    currentCousinFlare: number;
  }

  const clusterVisuals: ClusterVisualEntry[] = [];
  const galaxyVisuals: GalaxyVisualEntry[] = [];
  const galaxyVisualById = new Map<string, GalaxyVisualEntry>();

  // 8 Subtle Discipline Cluster Atmospheric Halos
  for (let i = 0; i < layout.clusters.length; i++) {
    const cluster = layout.clusters[i];
    const group = new THREE.Group();
    group.position.set(cluster.position.x, cluster.position.y, cluster.position.z);
    group.lookAt(0, 40, 1400);

    const primaryCol = new THREE.Color(cluster.accentHex);
    const secondaryCol = new THREE.Color(cluster.secondaryHex);

    const matOuter = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: clusterCloudTex },
        uPrimaryColor: { value: primaryCol },
        uSecondaryColor: { value: secondaryCol },
        uBaseOpacity: { value: 0.30 },
        uInnerClearStart: { value: 280 },
        uInnerClearEnd: { value: 780 },
        uHighlight: { value: 0 },
      },
      vertexShader: NEBULA_CLOUD_VERTEX_SHADER,
      fragmentShader: NEBULA_CLOUD_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    disposableMaterials.push(matOuter);

    const planeA = new THREE.Mesh(sharedPlaneGeo, matOuter);
    planeA.scale.set(isPortraitLayout ? 610 : 920, isPortraitLayout ? 510 : 800, 1);
    planeA.rotation.z = i * 0.7;
    planeA.renderOrder = -8;
    group.add(planeA);

    const proxy = new THREE.Mesh(proxySphereGeo, proxyInvisibleMat);
    proxy.scale.setScalar(195);
    proxy.layers.set(1);
    proxy.userData = {
      hit: {
        kind: 'cluster',
        subjectId: cluster.subjectId,
        worldPoint: cluster.position,
      } satisfies CosmicRaycastHit,
    };
    group.add(proxy);
    interactableProxies.push(proxy);

    scene.add(group);
    clusterVisuals.push({
      id: cluster.subjectId,
      subjectId: cluster.subjectId,
      group,
      spinDisc: planeA,
      materials: [matOuter],
      spinSpeed: (i % 2 === 0 ? 1 : -1) * 0.018,
    });
  }

  // 60 JWST Golden-Core + Dark-Dust-Lane Tilted 3D Galaxies + Silky Cosmic-Web Gossamer Sheaths
  const _upRef = new THREE.Vector3(0, 0, 1);
  const _discNorm = new THREE.Vector3();
  const _approachNorm = new THREE.Vector3();
  const _tmpGalaxyQuat = new THREE.Quaternion();

  for (let i = 0; i < layout.galaxies.length; i++) {
    const galaxy = layout.galaxies[i];
    const group = new THREE.Group();
    group.position.set(galaxy.position.x, galaxy.position.y, galaxy.position.z);

    _discNorm
      .set(galaxy.discNormal.x, galaxy.discNormal.y, galaxy.discNormal.z)
      .normalize();
    group.quaternion.setFromUnitVectors(_upRef, _discNorm);
    const restQuat = group.quaternion.clone();

    _approachNorm
      .set(galaxy.approachNormal.x, galaxy.approachNormal.y, galaxy.approachNormal.z)
      .normalize();
    const sanctuaryQuat = new THREE.Quaternion().setFromUnitVectors(_upRef, _approachNorm);

    const disciplineCol = new THREE.Color(galaxy.accentHex);
    const discTex = galaxyTexByMorphology[galaxy.morphology];

    const discMat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: discTex },
        uDisciplineColor: { value: disciplineCol },
        uBaseOpacity: { value: 0.96 },
        uEntryProximity: { value: 0 },
        uHighlight: { value: 0 },
        uCousinFlare: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: GALAXY_DISC_VERTEX_SHADER,
      fragmentShader: GALAXY_DISC_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
    });

    const sheathMat = new THREE.ShaderMaterial({
      uniforms: {
        uDisciplineColor: { value: disciplineCol },
        uSheathSurge: { value: 0 },
        uCousinFlare: { value: 0 },
        uTime: { value: 0 },
        uReducedMotion: { value: 0 },
        uPhaseSeed: { value: deterministicSeed01(i, 89) },
      },
      vertexShader: GALAXY_SHEATH_VERTEX_SHADER,
      fragmentShader: GALAXY_SHEATH_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    disposableMaterials.push(discMat, sheathMat);

    const discScale = (isPortraitLayout ? 108 : 134) + (i % 3) * (isPortraitLayout ? 11 : 14);
    const spiralDisc = new THREE.Mesh(sharedPlaneGeo, discMat);
    spiralDisc.scale.set(discScale, discScale, 1);
    spiralDisc.rotation.z = deterministicSeed01(i, 31) * Math.PI * 2;
    spiralDisc.renderOrder = -4;
    group.add(spiralDisc);

    // Silky Cosmic-Web Gossamer Sheath wrapping the galaxy & surging outward on highlight!
    const sheathMesh = new THREE.Mesh(sharedPlaneGeo, sheathMat);
    sheathMesh.scale.set(discScale * 1.64, discScale * 1.64, 1);
    sheathMesh.renderOrder = -3;
    group.add(sheathMesh);

    const proxy = new THREE.Mesh(proxySphereGeo, proxyInvisibleMat);
    proxy.scale.setScalar(isPortraitLayout ? 82 : 98);
    proxy.layers.set(1);
    proxy.userData = {
      hit: {
        kind: 'galaxy',
        subjectId: galaxy.subjectId,
        galaxyId: galaxy.id,
        worldPoint: galaxy.position,
      } satisfies CosmicRaycastHit,
    };
    group.add(proxy);
    interactableProxies.push(proxy);

    scene.add(group);
    const entry: GalaxyVisualEntry = {
      id: galaxy.id,
      subjectId: galaxy.subjectId,
      galaxyRef: galaxy,
      group,
      spinDisc: spiralDisc,
      baseDiscScale: discScale,
      restQuat,
      sanctuaryQuat,
      discMat,
      sheathMat,
      spinSpeed: (i % 2 === 0 ? 1 : -1) * (0.045 + (i % 5) * 0.01),
      targetHighlight: 0,
      currentHighlight: 0,
      targetCousinFlare: 0,
      currentCousinFlare: 0,
    };
    galaxyVisuals.push(entry);
    galaxyVisualById.set(galaxy.id, entry);
  }

  // ── 4. 424 Living Lesson Star Jewels (Cross-Fading into Curved 3D Monolith Cards) ─
  const starCount = layout.stars.length;
  const lessonPositions = new Float32Array(starCount * 3);
  const lessonSizes = new Float32Array(starCount);
  const lessonColors = new Float32Array(starCount * 3);
  const lessonPhases = new Float32Array(starCount);
  const lessonBloomSuppress = new Float32Array(starCount);

  const goldColor = new THREE.Color('#F5C869');
  const activeAmberColor = new THREE.Color('#F59E0B');

  for (let i = 0; i < starCount; i++) {
    const s = layout.stars[i];
    lessonPositions[i * 3] = s.position.x;
    lessonPositions[i * 3 + 1] = s.position.y;
    lessonPositions[i * 3 + 2] = s.position.z;
    lessonSizes[i] = 14.0 + (s.bridgeIds.length > 1 ? 3.2 : 0);

    const c = new THREE.Color(s.accentHex).lerp(new THREE.Color('#FFF8E8'), 0.45);
    lessonColors[i * 3] = c.r;
    lessonColors[i * 3 + 1] = c.g;
    lessonColors[i * 3 + 2] = c.b;
    lessonPhases[i] = deterministicSeed01(i, 43);
    lessonBloomSuppress[i] = 0;
  }

  const lessonStarGeo = new THREE.BufferGeometry();
  lessonStarGeo.setAttribute('position', new THREE.BufferAttribute(lessonPositions, 3));
  lessonStarGeo.setAttribute('aSize', new THREE.BufferAttribute(lessonSizes, 1));
  const lessonColorAttr = new THREE.BufferAttribute(lessonColors, 3);
  lessonStarGeo.setAttribute('aColor', lessonColorAttr);
  lessonStarGeo.setAttribute('aPhase', new THREE.BufferAttribute(lessonPhases, 1));
  const lessonBloomAttr = new THREE.BufferAttribute(lessonBloomSuppress, 1);
  lessonStarGeo.setAttribute('aBloomSuppress', lessonBloomAttr);

  const lessonStarMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uSizeScale: { value: 1.25 },
      uReducedMotion: { value: 0 },
    },
    vertexShader: STARFIELD_VERTEX_SHADER,
    fragmentShader: STARFIELD_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const lessonStarPoints = new THREE.Points(lessonStarGeo, lessonStarMat);
  lessonStarPoints.frustumCulled = false;
  lessonStarPoints.renderOrder = -1;
  scene.add(lessonStarPoints);
  disposableGeometries.push(lessonStarGeo);
  disposableMaterials.push(lessonStarMat);

  // ── 5. Two-Color Braided Gossamer Bridges + Warm Golden Sequential Lesson Path ─
  const buildStreamDescriptors = (
    streams: GossamerStreamSpec[],
    maxSubStrands: number,
    overlay: GraphProgressOverlay
  ): RibbonCurveDescriptor[] => {
    const list: RibbonCurveDescriptor[] = [];
    for (let idx = 0; idx < streams.length; idx++) {
      const st = streams[idx];
      const count = clamp(st.strandCount, 2, maxSubStrands);
      const isLit = st.bridgeIds.some((bid) => overlay.illuminatedBridgeIds.has(bid))
        ? 1
        : 0;
      const colA = new THREE.Color(st.colorA);
      const colB = new THREE.Color(st.colorB);

      for (let s = 0; s < count; s++) {
        const subCtrl = buildFilamentStrandControlPoint(
          st.fromPos,
          st.toPos,
          s,
          count,
          0,
          true
        );
        const braidedCtrl: Vec3 = {
          x: st.ctrlPos.x * 0.65 + subCtrl.x * 0.35,
          y: st.ctrlPos.y * 0.65 + subCtrl.y * 0.35,
          z: st.ctrlPos.z * 0.65 + subCtrl.z * 0.35,
        };
        list.push({
          p0: st.fromPos,
          p1: braidedCtrl,
          p2: st.toPos,
          halfWidth: st.ribbonHalfWidth * (s === 0 ? 1.0 : 0.68),
          colorA: s % 2 === 0 ? colA : colB,
          colorB: s % 2 === 0 ? colB : colA,
          pulseSpeedHz: st.pulseSpeedHz * (0.9 + s * 0.14),
          phaseSeed: deterministicSeed01(idx * 17 + s, 71),
          isGoldenMastery: isLit,
          highlightBoost: 0,
          streamGroupKey: st.id,
        });
      }
    }
    return list;
  };

  const clusterRibbonBundle = buildGossamerRibbonMesh(
    buildStreamDescriptors(layout.clusterStreams, 3, initialProgress),
    24,
    0.58,
    1
  );
  scene.add(clusterRibbonBundle.mesh);
  disposableGeometries.push(clusterRibbonBundle.mesh.geometry);
  disposableMaterials.push(clusterRibbonBundle.mesh.material);

  const galaxyRibbonBundle = buildGossamerRibbonMesh(
    buildStreamDescriptors(layout.galaxyStreams, 3, initialProgress),
    18,
    0.34,
    2
  );
  scene.add(galaxyRibbonBundle.mesh);
  disposableGeometries.push(galaxyRibbonBundle.mesh.geometry);
  disposableMaterials.push(galaxyRibbonBundle.mesh.material);

  // Layer-1 raycast proxy spheres along inter-cluster gossamer streams
  for (const st of layout.clusterStreams) {
    for (const tSample of [0.35, 0.5, 0.65]) {
      const pt = evalQuadraticBezier3D(st.fromPos, st.ctrlPos, st.toPos, tSample);
      const proxy = new THREE.Mesh(proxySphereGeo, proxyInvisibleMat);
      proxy.position.set(pt.x, pt.y, pt.z);
      proxy.scale.setScalar(66);
      proxy.layers.set(1);
      proxy.userData = {
        hit: {
          kind: 'stream',
          streamId: st.id,
          bridgeId: st.featuredBridgeId,
          subjectA: st.subjectA,
          subjectB: st.subjectB,
          worldPoint: pt,
        } satisfies CosmicRaycastHit,
      };
      scene.add(proxy);
      interactableProxies.push(proxy);
    }
  }

  // Warm Golden Sequential Lesson Path inside the active galaxy's Curved 3D Spatial Room Arc
  // + Outward-branching Feathery Gossamer Star Tendrils!
  let goldenSequenceBundle: DynamicRibbonMeshBundle | null = null;
  let lastGoldenGalaxyId = '';
  let starTendrilBundle: DynamicRibbonMeshBundle | null = null;
  let lastTendrilSignature = '';
  let currentProgress = initialProgress;
  let currentHighlight: CosmicWebglFrameHighlight = {
    focusedSubjectId: null,
    focusedGalaxyId: null,
    focusedStarId: null,
    hoveredSubjectId: null,
    hoveredGalaxyId: null,
    hoveredStreamId: null,
    sheathGalaxyId: null,
    flaringCousinGalaxyIds: [],
    activeBridgeId: null,
    pulledCousinStarId: null,
    pulledCousinWorldPos: null,
  };

  function rebuildGoldenSequencePathIfNeeded(activeGalId: string | null) {
    const targetGalId = activeGalId ?? '';
    if (targetGalId === lastGoldenGalaxyId) return;
    lastGoldenGalaxyId = targetGalId;

    if (goldenSequenceBundle) {
      scene.remove(goldenSequenceBundle.mesh);
      goldenSequenceBundle.mesh.geometry.dispose();
      goldenSequenceBundle.mesh.material.dispose();
      goldenSequenceBundle = null;
    }

    if (!targetGalId || !layout.galaxyById[targetGalId]) return;
    const gal = layout.galaxyById[targetGalId];
    const pts = gal.goldenSequencePoints;
    if (pts.length < 2) return;

    const goldStart = new THREE.Color('#F7C95C');
    const goldEnd = new THREE.Color('#FFE8A3');
    const seqDescriptors: RibbonCurveDescriptor[] = [];

    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p2 = pts[i + 1];
      const mid = vec3Scale(vec3Add(p0, p2), 0.5);
      // Gentle golden arch linking sequential lessons along the curved 3D Spatial Room arc
      const ctrl = vec3Add(mid, vec3Scale(gal.galleryUp, -4.5));
      seqDescriptors.push({
        p0,
        p1: ctrl,
        p2,
        halfWidth: 3.4,
        colorA: goldStart,
        colorB: goldEnd,
        pulseSpeedHz: 0.42,
        phaseSeed: i * 0.21,
        isGoldenMastery: 1.0,
        highlightBoost: 0.95,
        streamGroupKey: `seq-${i}`,
      });
    }

    goldenSequenceBundle = buildGossamerRibbonMesh(seqDescriptors, 16, 0.92, 3);
    scene.add(goldenSequenceBundle.mesh);
  }

  function rebuildStarTendrilsIfNeeded(hl: CosmicWebglFrameHighlight) {
    const posTag = hl.pulledCousinWorldPos
      ? `${Math.round(hl.pulledCousinWorldPos.x)},${Math.round(hl.pulledCousinWorldPos.y)},${Math.round(hl.pulledCousinWorldPos.z)}`
      : 'none';
    const homePosTag = hl.pulledHomeWorldPos
      ? `${Math.round(hl.pulledHomeWorldPos.x)},${Math.round(hl.pulledHomeWorldPos.y)},${Math.round(hl.pulledHomeWorldPos.z)}`
      : 'none';
    const tetherTag =
      hl.tetheredCousinTargets && hl.tetheredCousinTargets.length > 0
        ? hl.tetheredCousinTargets
            .map(
              (t) =>
                `${t.bridgeId}:${t.isSelected ? 1 : 0}:${Math.round(t.tetherPos.x)},${Math.round(t.tetherPos.y)}`
            )
            .join(';')
        : 'none';
    const sig = `${hl.focusedStarId ?? ''}|${hl.focusedGalaxyId ?? ''}|${hl.sheathGalaxyId ?? ''}|${hl.activeBridgeId ?? ''}|${hl.pulledCousinStarId ?? ''}|${posTag}|${homePosTag}|${tetherTag}`;
    if (sig === lastTendrilSignature) return;
    lastTendrilSignature = sig;

    if (starTendrilBundle) {
      scene.remove(starTendrilBundle.mesh);
      starTendrilBundle.mesh.geometry.dispose();
      starTendrilBundle.mesh.material.dispose();
      starTendrilBundle = null;
    }

    const descriptors: RibbonCurveDescriptor[] = [];

    // Case A: Side-by-Side 3D Cousin Card Comparison — weave a luminous 3-strand braided gossamer bridge
    // directly between the left home lesson card and the right pulled Cousin Card!
    if (
      hl.pulledCousinStarId &&
      hl.pulledCousinWorldPos &&
      (hl.pulledHomeWorldPos || (hl.focusedStarId && layout.starById[hl.focusedStarId]))
    ) {
      const homePos =
        hl.pulledHomeWorldPos ?? layout.starById[hl.focusedStarId!]!.position;
      const cousinPos = hl.pulledCousinWorldPos;
      const activeBr = hl.activeBridgeId
        ? layout.graph.bridgeById[hl.activeBridgeId]
        : null;
      const homeStar = hl.focusedStarId ? layout.starById[hl.focusedStarId] : null;
      const cousinStar = layout.starById[hl.pulledCousinStarId];
      const colA = new THREE.Color(homeStar?.accentHex ?? '#2DD4BF');
      const colB = new THREE.Color(cousinStar?.accentHex ?? '#F3C979');
      const isLit =
        activeBr && currentProgress.illuminatedBridgeIds.has(activeBr.id) ? 1 : 0;
      const mid = vec3Scale(vec3Add(homePos, cousinPos), 0.5);

      for (let k = 0; k < 3; k++) {
        const archY = (k - 1) * 5.5 + 4.5;
        const ctrl: Vec3 = {
          x: mid.x,
          y: mid.y + archY,
          z: mid.z + (k === 1 ? 4 : -2),
        };
        descriptors.push({
          p0: homePos,
          p1: ctrl,
          p2: cousinPos,
          halfWidth: k === 1 ? 4.8 : 3.2,
          colorA: k % 2 === 0 ? colA : colB,
          colorB: k % 2 === 0 ? colB : colA,
          pulseSpeedHz: 0.62 + k * 0.11,
          phaseSeed: k * 0.33,
          isGoldenMastery: isLit,
          highlightBoost: 1.28,
          streamGroupKey: activeBr?.id ?? 'pair-bridge',
        });
      }
    } else if (hl.tetheredCousinTargets && hl.tetheredCousinTargets.length > 0) {
      // Case B: Inside a Galaxy — tether luminous two-color braided gossamer strands directly from
      // the active lesson card up to each floating Angled 3D Cousin Card, with a wispy continuation
      // strand extending outward into the surrounding spiral arms!
      hl.tetheredCousinTargets.forEach((t, idx) => {
        const colA = new THREE.Color(t.colorA);
        const colB = new THREE.Color(t.colorB);
        const isLit = currentProgress.illuminatedBridgeIds.has(t.bridgeId) ? 1 : 0;

        for (let k = 0; k < 2; k++) {
          const offsetCtrl: Vec3 = {
            x: t.ctrlPos.x + (k === 0 ? -3.5 : 3.5),
            y: t.ctrlPos.y + (k === 0 ? 3.2 : -2.2),
            z: t.ctrlPos.z,
          };
          descriptors.push({
            p0: t.homePos,
            p1: offsetCtrl,
            p2: t.tetherPos,
            halfWidth: (t.isSelected ? 4.4 : 3.1) * (k === 0 ? 1 : 0.68),
            colorA: k === 0 ? colA : colB,
            colorB: k === 0 ? colB : colA,
            pulseSpeedHz: t.isSelected ? 0.64 + k * 0.1 : 0.44,
            phaseSeed: deterministicSeed01(idx * 13 + k, 61),
            isGoldenMastery: isLit,
            highlightBoost: t.isSelected ? 1.24 : 0.86,
            streamGroupKey: t.bridgeId,
          });
        }

        // Delicate outward continuation strand toward the distant cousin galaxy
        const outMid = vec3Scale(vec3Add(t.tetherPos, t.outwardPos), 0.5);
        descriptors.push({
          p0: t.tetherPos,
          p1: { x: outMid.x, y: outMid.y + 10, z: outMid.z },
          p2: t.outwardPos,
          halfWidth: t.isSelected ? 2.2 : 1.5,
          colorA: colB,
          colorB: colA,
          pulseSpeedHz: 0.36,
          phaseSeed: deterministicSeed01(idx * 17 + 5, 83),
          isGoldenMastery: isLit,
          highlightBoost: t.isSelected ? 0.78 : 0.42,
          streamGroupKey: `${t.bridgeId}-out`,
        });
      });
    } else {
      // Case C: Cluster / Universe scale — radiate feathery gossamer tendrils toward connected cousin galaxies
      const relevantBridges: ConceptBridgeEdge[] = [];
      const seen = new Set<string>();
      const pushBridge = (br: ConceptBridgeEdge | undefined) => {
        if (!br || seen.has(br.id)) return;
        seen.add(br.id);
        relevantBridges.push(br);
      };

      if (hl.activeBridgeId && layout.graph.bridgeById[hl.activeBridgeId]) {
        pushBridge(layout.graph.bridgeById[hl.activeBridgeId]);
      }
      if (hl.focusedStarId && layout.starById[hl.focusedStarId]) {
        for (const bid of layout.starById[hl.focusedStarId].bridgeIds) {
          pushBridge(layout.graph.bridgeById[bid]);
        }
      }
      const galId = hl.focusedGalaxyId ?? hl.sheathGalaxyId;
      if (galId) {
        for (const br of layout.graph.bridges) {
          if (br.sourceSubtopicId === galId || br.targetSubtopicId === galId) {
            pushBridge(br);
            if (relevantBridges.length >= 8) break;
          }
        }
      }

      relevantBridges.forEach((br, idx) => {
        const sA = layout.starById[br.sourceLessonId];
        const sB = layout.starById[br.targetLessonId];
        if (!sA || !sB) return;

        const posA = sA.position;
        const posB = sB.position;
        const dist = vec3Distance(posA, posB) || 1;
        const mid = vec3Scale(vec3Add(posA, posB), 0.5);
        const isPrimary =
          br.id === hl.activeBridgeId ||
          sA.id === hl.focusedStarId ||
          sB.id === hl.focusedStarId;
        const isLit = currentProgress.illuminatedBridgeIds.has(br.id) ? 1 : 0;

        const strandCopies = isPrimary ? 3 : 2;
        for (let k = 0; k < strandCopies; k++) {
          const bowOffset = buildFilamentStrandControlPoint(
            posA,
            posB,
            k,
            strandCopies,
            0,
            true
          );
          const ctrl: Vec3 = {
            x: mid.x * 0.5 + bowOffset.x * 0.5,
            y: mid.y * 0.5 + bowOffset.y * 0.5 + clamp(dist * 0.08, 8, 95),
            z: mid.z * 0.5 + bowOffset.z * 0.5,
          };
          descriptors.push({
            p0: posA,
            p1: ctrl,
            p2: posB,
            halfWidth: (isPrimary ? 5.0 : 3.0) * (k === 0 ? 1 : 0.65),
            colorA: new THREE.Color(sA.accentHex),
            colorB: new THREE.Color(sB.accentHex),
            pulseSpeedHz: isPrimary ? 0.58 + k * 0.09 : 0.36,
            phaseSeed: deterministicSeed01(idx * 19 + k, 97),
            isGoldenMastery: isLit,
            highlightBoost: isPrimary ? 1.15 : 0.55,
            streamGroupKey: br.id,
          });
        }
      });
    }

    if (descriptors.length === 0) return;
    starTendrilBundle = buildGossamerRibbonMesh(descriptors, 22, 0.94, 4);
    scene.add(starTendrilBundle.mesh);
  }

  function updateRibbonMetaAttributes(
    bundle: DynamicRibbonMeshBundle,
    getHighlight: (key: string) => number,
    getGolden: (key: string) => number
  ) {
    const vertsPerCurve = (bundle.segmentsPerCurve + 1) * 2;
    const arr = bundle.metaAttr.array as Float32Array;
    let changed = false;

    for (let c = 0; c < bundle.descriptors.length; c++) {
      const desc = bundle.descriptors[c];
      const nextGold = getGolden(desc.streamGroupKey);
      const nextBoost = getHighlight(desc.streamGroupKey);
      if (
        Math.abs(desc.isGoldenMastery - nextGold) < 0.001 &&
        Math.abs(desc.highlightBoost - nextBoost) < 0.001
      ) {
        continue;
      }
      desc.isGoldenMastery = nextGold;
      desc.highlightBoost = nextBoost;
      changed = true;
      const base = c * vertsPerCurve;
      for (let v = 0; v < vertsPerCurve; v++) {
        const p4 = (base + v) * 4;
        arr[p4 + 2] = nextGold;
        arr[p4 + 3] = nextBoost;
      }
    }

    if (changed) {
      bundle.metaAttr.needsUpdate = true;
    }
  }

  function applyStarProgressColors(overlay: GraphProgressOverlay) {
    const arr = lessonColorAttr.array as Float32Array;
    for (let i = 0; i < layout.stars.length; i++) {
      const s = layout.stars[i];
      let c: THREE.Color;
      if (overlay.completedLessons.has(s.id)) {
        c = goldColor;
      } else if (overlay.inProgressLessons.has(s.id)) {
        c = activeAmberColor;
      } else {
        c = new THREE.Color(s.accentHex).lerp(new THREE.Color('#FFF8E8'), 0.45);
      }
      arr[i * 3] = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    }
    lessonColorAttr.needsUpdate = true;
  }
  applyStarProgressColors(initialProgress);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const _ndc = new THREE.Vector2();

  let scheduledRafId = 0;
  let scheduledTimerId = 0;

  function cancelScheduledFrame() {
    if (scheduledRafId) {
      window.cancelAnimationFrame(scheduledRafId);
      scheduledRafId = 0;
    }
    if (scheduledTimerId) {
      window.clearTimeout(scheduledTimerId);
      scheduledTimerId = 0;
    }
  }

  function scheduleNextFrame(cb: (nowMs: number) => void) {
    cancelScheduledFrame();
    if (disposed) return;

    if (!isSoftwareGl) {
      scheduledRafId = window.requestAnimationFrame(cb);
      return;
    }

    const gl = renderer.getContext() as WebGL2RenderingContext | null;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          scheduledTimerId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          scheduledTimerId = window.setTimeout(() => {
            if (!disposed) {
              cb(typeof performance !== 'undefined' ? performance.now() : Date.now());
            }
          }, 80);
        }
      };
      scheduledTimerId = window.setTimeout(poll, 5);
    } else {
      scheduledTimerId = window.setTimeout(() => {
        if (!disposed) {
          cb(typeof performance !== 'undefined' ? performance.now() : Date.now());
        }
      }, 85);
    }
  }

  let lastTimeSec = 0;

  return {
    isSoftwareGl,

    resize(width: number, height: number) {
      if (disposed || width <= 0 || height <= 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      const pr = renderer.getPixelRatio();
      bgStarMat.uniforms.uPixelRatio.value = pr;
      lessonStarMat.uniforms.uPixelRatio.value = pr;
    },

    syncProgress(overlay: GraphProgressOverlay) {
      currentProgress = overlay;
      applyStarProgressColors(overlay);

      const clusterLitByStream = new Map<string, number>();
      for (const st of layout.clusterStreams) {
        clusterLitByStream.set(
          st.id,
          st.bridgeIds.some((bid) => overlay.illuminatedBridgeIds.has(bid)) ? 1 : 0
        );
      }
      updateRibbonMetaAttributes(
        clusterRibbonBundle,
        (key) => (key === currentHighlight.hoveredStreamId ? 1.1 : 0),
        (key) => clusterLitByStream.get(key) ?? 0
      );

      const galaxyLitByStream = new Map<string, number>();
      for (const st of layout.galaxyStreams) {
        galaxyLitByStream.set(
          st.id,
          st.bridgeIds.some((bid) => overlay.illuminatedBridgeIds.has(bid)) ? 1 : 0
        );
      }
      updateRibbonMetaAttributes(
        galaxyRibbonBundle,
        () => 0,
        (key) => galaxyLitByStream.get(key) ?? 0
      );
      lastTendrilSignature = '';
      rebuildStarTendrilsIfNeeded(currentHighlight);
    },

    syncHighlights(hl: CosmicWebglFrameHighlight) {
      currentHighlight = hl;
      const cousinSet = new Set(hl.flaringCousinGalaxyIds);
      const primarySheathGal =
        hl.hoveredGalaxyId ?? hl.sheathGalaxyId ?? hl.focusedGalaxyId;

      for (const cv of clusterVisuals) {
        const active =
          cv.subjectId === hl.focusedSubjectId || cv.subjectId === hl.hoveredSubjectId
            ? 1
            : 0;
        for (const m of cv.materials) {
          m.uniforms.uHighlight.value = active;
        }
      }

      for (const gv of galaxyVisuals) {
        const isPrimary =
          gv.id === primarySheathGal ||
          gv.id === hl.hoveredGalaxyId ||
          gv.id === hl.focusedGalaxyId;
        const isCousin = !isPrimary && cousinSet.has(gv.id);
        gv.targetHighlight = isPrimary ? 1.0 : 0.0;
        gv.targetCousinFlare = isCousin ? 1.0 : 0.0;
      }

      const clusterStreamMap = new Map<string, GossamerStreamSpec>();
      for (const st of layout.clusterStreams) clusterStreamMap.set(st.id, st);

      const sheathSubj = primarySheathGal
        ? layout.galaxyById[primarySheathGal]?.subjectId ?? null
        : null;

      updateRibbonMetaAttributes(
        clusterRibbonBundle,
        (key) => {
          if (key === hl.hoveredStreamId) return 1.25;
          const st = clusterStreamMap.get(key);
          if (!st) return 0;
          if (hl.activeBridgeId && st.bridgeIds.includes(hl.activeBridgeId)) return 1.05;
          if (
            primarySheathGal &&
            st.bridgeIds.some((bid) => {
              const b = layout.graph.bridgeById[bid];
              return (
                b &&
                (b.sourceSubtopicId === primarySheathGal ||
                  b.targetSubtopicId === primarySheathGal)
              );
            })
          ) {
            return 0.95;
          }
          const activeSubj = hl.hoveredSubjectId ?? hl.focusedSubjectId ?? sheathSubj;
          if (
            activeSubj &&
            (st.subjectA === activeSubj || st.subjectB === activeSubj)
          ) {
            return 0.55;
          }
          return 0;
        },
        (key) => {
          const st = clusterStreamMap.get(key);
          return st && st.bridgeIds.some((b) => currentProgress.illuminatedBridgeIds.has(b))
            ? 1
            : 0;
        }
      );

      const galaxyStreamMap = new Map<string, GossamerStreamSpec>();
      for (const st of layout.galaxyStreams) galaxyStreamMap.set(st.id, st);

      updateRibbonMetaAttributes(
        galaxyRibbonBundle,
        (key) => {
          const st = galaxyStreamMap.get(key);
          if (!st) return 0;
          if (hl.activeBridgeId && st.bridgeIds.includes(hl.activeBridgeId)) return 1.3;
          if (
            primarySheathGal &&
            (st.galaxyA === primarySheathGal || st.galaxyB === primarySheathGal)
          ) {
            return 1.25;
          }
          if (
            hl.focusedGalaxyId &&
            (st.galaxyA === hl.focusedGalaxyId || st.galaxyB === hl.focusedGalaxyId)
          ) {
            return 1.05;
          }
          return 0;
        },
        (key) => {
          const st = galaxyStreamMap.get(key);
          return st && st.bridgeIds.some((b) => currentProgress.illuminatedBridgeIds.has(b))
            ? 1
            : 0;
        }
      );

      rebuildGoldenSequencePathIfNeeded(hl.focusedGalaxyId);
      rebuildStarTendrilsIfNeeded(hl);
    },

    renderFrame(
      cam: CosmicFlightCameraState,
      timeSec: number,
      reducedMotion: boolean
    ) {
      if (disposed || contextLost) return;

      const dt = clamp(timeSec - lastTimeSec, 0.004, 0.1);
      lastTimeSec = timeSec;
      const rmVal = reducedMotion ? 1 : 0;

      camera.position.set(cam.pos.x, cam.pos.y, cam.pos.z);
      camera.rotation.set(cam.pitch, cam.yaw, cam.bankRoll);
      if (Math.abs(camera.fov - cam.fovDeg) > 0.02) {
        camera.fov = cam.fovDeg;
        camera.updateProjectionMatrix();
      }

      skyDome.position.copy(camera.position);
      veilDome.position.copy(camera.position);
      if (!reducedMotion) {
        veilDome.rotation.y = timeSec * 0.006;
        veilDome.rotation.x = Math.sin(timeSec * 0.004) * 0.05;
      }

      // Smoothly damp galaxy cosmic-web gossamer sheaths & cousin galaxy flares (~160ms response)
      for (let i = 0; i < clusterVisuals.length; i++) {
        if (!reducedMotion) {
          clusterVisuals[i].spinDisc.rotation.z += clusterVisuals[i].spinSpeed * dt;
        }
      }

      const isCompact = camera.aspect < 0.95;
      let minGalDistSq = Infinity;
      let nearestGalId: string | null = null;
      let focusedGalEntryProx = 0;

      for (let i = 0; i < galaxyVisuals.length; i++) {
        const gv = galaxyVisuals[i];
        const gp = gv.galaxyRef.position;
        const dx = gp.x - cam.pos.x;
        const dy = gp.y - cam.pos.y;
        const dz = gp.z - cam.pos.z;
        const dSq = dx * dx + dy * dy + dz * dz;
        if (dSq < minGalDistSq) {
          minGalDistSq = dSq;
          nearestGalId = gv.id;
        }
        const galDist = Math.sqrt(dSq);
        const entryProx = computeGalaxyEntryProximity(galDist, isCompact);
        if (currentHighlight.focusedGalaxyId === gv.id) {
          focusedGalEntryProx = entryProx;
        }

        if (!reducedMotion) {
          gv.spinDisc.rotation.z += gv.spinSpeed * dt;
        }
        gv.currentHighlight = reducedMotion
          ? gv.targetHighlight
          : damp(gv.currentHighlight, gv.targetHighlight, 9.5, dt);
        gv.currentCousinFlare = reducedMotion
          ? gv.targetCousinFlare
          : damp(gv.currentCousinFlare, gv.targetCousinFlare, 8.5, dt);

        // Expand the entered galaxy's spiral arms & dark dust lanes generously around the camera
        // so Odie unmistakably dives deep into THAT specific galaxy before its cards unfurl!
        const dynDiscScale = gv.baseDiscScale * (1 + entryProx * 3.85);
        gv.spinDisc.scale.set(dynDiscScale, dynDiscScale, 1);
        if (entryProx > 0.001) {
          _tmpGalaxyQuat.copy(gv.restQuat).slerp(gv.sanctuaryQuat, entryProx * 0.78);
          gv.group.quaternion.copy(_tmpGalaxyQuat);
        } else {
          gv.group.quaternion.copy(gv.restQuat);
        }

        // Keep golden core luminous during inward flight and hollow the inner sanctuary right on deep entry
        gv.discMat.uniforms.uEntryProximity.value = Math.pow(entryProx, 1.32);
        gv.discMat.uniforms.uHighlight.value = gv.currentHighlight;
        gv.discMat.uniforms.uCousinFlare.value = gv.currentCousinFlare;
        gv.discMat.uniforms.uTime.value = timeSec;
        gv.sheathMat.uniforms.uTime.value = timeSec;
        gv.sheathMat.uniforms.uReducedMotion.value = rmVal;
      }

      const minGalDist = Math.sqrt(minGalDistSq);
      const nearestEntryProx = computeGalaxyEntryProximity(minGalDist, isCompact);

      // Identify the single specific galaxy being flown into or inhabited so neighboring galaxies
      // smoothly recede and never photobomb behind the target galaxy's card sanctuary!
      const specificTargetGalId =
        currentHighlight.focusedGalaxyId ??
        (nearestEntryProx > 0.05 ? nearestGalId : null);
      const flightFocusIso =
        currentHighlight.focusedGalaxyId &&
        typeof currentHighlight.inwardFlightProgress01 === 'number'
          ? smoothstep(0.18, 0.78, currentHighlight.inwardFlightProgress01)
          : 0;
      const targetSpatialProx =
        currentHighlight.focusedGalaxyId === specificTargetGalId && currentHighlight.focusedGalaxyId
          ? Math.max(focusedGalEntryProx, flightFocusIso)
          : nearestEntryProx;
      const isolation01 = specificTargetGalId ? clamp(targetSpatialProx, 0, 1) : 0;

      const isComparing = Boolean(currentHighlight.pulledCousinStarId);
      const nonTargetOpacity = isComparing
        ? 0.05
        : 0.96 * (1 - clamp(isolation01 * 1.05, 0, 0.92));
      const targetSanctuaryOpacity = isComparing ? 0.78 : 0.95;

      for (let i = 0; i < galaxyVisuals.length; i++) {
        const gv = galaxyVisuals[i];
        const isSpecificTarget = gv.id === specificTargetGalId;
        gv.discMat.uniforms.uBaseOpacity.value = isSpecificTarget
          ? targetSanctuaryOpacity
          : nonTargetOpacity;

        const nonTargetSheathDamp = isSpecificTarget ? 1 : 1 - isolation01 * 0.92;
        gv.sheathMat.uniforms.uSheathSurge.value = gv.currentHighlight * nonTargetSheathDamp;
        gv.sheathMat.uniforms.uCousinFlare.value = gv.currentCousinFlare * nonTargetSheathDamp;
      }

      const bloomArr = lessonBloomAttr.array as Float32Array;
      let bloomDirty = false;
      for (let i = 0; i < layout.stars.length; i++) {
        const s = layout.stars[i];
        let nextBloom = 0;
        if (specificTargetGalId && s.galaxyId !== specificTargetGalId && isolation01 > 0.12) {
          // Negative value dims background stars belonging to non-target galaxies during deep galaxy dive
          nextBloom = -clamp(isolation01 * 0.92, 0, 0.92);
        } else {
          const dx = s.position.x - cam.pos.x;
          const dy = s.position.y - cam.pos.y;
          const dz = s.position.z - cam.pos.z;
          const distSq = dx * dx + dy * dy + dz * dz;
          if (distSq < 330 * 330) {
            const homeGal = layout.galaxyById[s.galaxyId];
            const distToHomeGalaxy = homeGal
              ? vec3Distance(cam.pos, homeGal.position)
              : undefined;
            nextBloom = computeStarMonolithBloom(Math.sqrt(distSq), {
              distToHomeGalaxy,
              isCompactViewport: isCompact,
              inwardFlightProgress01: currentHighlight.inwardFlightProgress01,
            });
          }
        }
        if (Math.abs(bloomArr[i] - nextBloom) > 0.015) {
          bloomArr[i] = nextBloom;
          bloomDirty = true;
        }
      }
      if (bloomDirty) {
        lessonBloomAttr.needsUpdate = true;
      }

      // Ensure the Warm Golden Sequential Lesson Path threads only the specific entered galaxy
      const desiredGoldenGal =
        currentHighlight.focusedGalaxyId ??
        (minGalDist < (isCompact ? 310 : 285) ? nearestGalId : null);
      rebuildGoldenSequencePathIfNeeded(desiredGoldenGal);

      const cardScaleBlend = 1 - clamp((minGalDist - 220) / 115, 0, 1);
      const clusterScaleBlend = 1 - clamp((minGalDist - 480) / 520, 0, 1);

      const clusterStreamOpacity = isComparing
        ? 0.03
        : (0.29 - clusterScaleBlend * 0.08) * (1 - isolation01 * 0.82);
      const galaxyStreamOpacity = isComparing
        ? 0.05
        : (0.12 + clusterScaleBlend * 0.24) * (1 - isolation01 * 0.72);

      clusterRibbonBundle.mesh.material.uniforms.uGlobalOpacity.value = clamp(
        clusterStreamOpacity,
        0.03,
        0.46
      );
      galaxyRibbonBundle.mesh.material.uniforms.uGlobalOpacity.value = clamp(
        galaxyStreamOpacity,
        0.04,
        0.44
      );

      bgStarMat.uniforms.uTime.value = timeSec;
      bgStarMat.uniforms.uReducedMotion.value = rmVal;
      lessonStarMat.uniforms.uTime.value = timeSec;
      lessonStarMat.uniforms.uReducedMotion.value = rmVal;

      clusterRibbonBundle.mesh.material.uniforms.uTime.value = timeSec;
      clusterRibbonBundle.mesh.material.uniforms.uReducedMotion.value = rmVal;

      galaxyRibbonBundle.mesh.material.uniforms.uTime.value = timeSec;
      galaxyRibbonBundle.mesh.material.uniforms.uReducedMotion.value = rmVal;

      if (goldenSequenceBundle) {
        goldenSequenceBundle.mesh.material.uniforms.uTime.value = timeSec;
        goldenSequenceBundle.mesh.material.uniforms.uReducedMotion.value = rmVal;
        goldenSequenceBundle.mesh.material.uniforms.uGlobalOpacity.value = isComparing
          ? 0.22
          : clamp(cardScaleBlend * 0.94, 0, 0.94);
      }

      if (starTendrilBundle) {
        starTendrilBundle.mesh.material.uniforms.uTime.value = timeSec;
        starTendrilBundle.mesh.material.uniforms.uReducedMotion.value = rmVal;
        starTendrilBundle.mesh.material.uniforms.uGlobalOpacity.value = isComparing
          ? 0.96
          : clamp(0.18 + clusterScaleBlend * 0.30 + cardScaleBlend * 0.34, 0.18, 0.78);
      }

      renderer.render(scene, camera);
    },

    raycastTarget(
      clientX: number,
      clientY: number,
      containerRect: DOMRect
    ): CosmicRaycastHit | null {
      if (disposed || containerRect.width <= 0 || containerRect.height <= 0) return null;
      _ndc.x = ((clientX - containerRect.left) / containerRect.width) * 2 - 1;
      _ndc.y = -((clientY - containerRect.top) / containerRect.height) * 2 + 1;

      camera.updateMatrixWorld();
      raycaster.setFromCamera(_ndc, camera);
      const hits = raycaster.intersectObjects(interactableProxies, false);
      if (hits.length === 0) return null;

      // Prefer direct galaxy or stream hit over broad outer cluster proxy sphere
      for (const h of hits) {
        const data = h.object.userData?.hit as CosmicRaycastHit | undefined;
        if (data && (data.kind === 'galaxy' || data.kind === 'stream')) {
          return data;
        }
      }
      return (hits[0].object.userData?.hit as CosmicRaycastHit | undefined) ?? null;
    },

    scheduleNextFrame,
    cancelScheduledFrame,

    dispose() {
      if (disposed) return;
      disposed = true;
      cancelScheduledFrame();

      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      if (goldenSequenceBundle) {
        scene.remove(goldenSequenceBundle.mesh);
        goldenSequenceBundle.mesh.geometry.dispose();
        goldenSequenceBundle.mesh.material.dispose();
        goldenSequenceBundle = null;
      }
      if (starTendrilBundle) {
        scene.remove(starTendrilBundle.mesh);
        starTendrilBundle.mesh.geometry.dispose();
        starTendrilBundle.mesh.material.dispose();
        starTendrilBundle = null;
      }

      galaxyVisualById.clear();
      envRT?.dispose();
      for (const g of disposableGeometries) g.dispose();
      for (const m of disposableMaterials) m.dispose();
      for (const t of disposableTextures) t.dispose();

      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    },
  };
}
