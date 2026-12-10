/**
 * Three.js WebGL 360° Cosmic Universe Stage for Odyssey's Interdisciplinary Connections Mode.
 *
 * Renders an omni-directional, organic 3D universe across three continuous cosmic scales:
 *   1. 360° Deep-Space Observatory Panorama Sky-Sphere + drifting Gossamer Nursery Veil
 *   2. Multi-Depth 3D Parallax Starfield + 8 Volumetric Galaxy Cluster Nebulae +
 *      60 Tilted Swirling Subtopic Galaxy Star Nurseries + 424 Living Lesson Star Jewels
 *   3. Multi-Scale Organic Gossamer Light Streams (custom camera-billboarded GLSL ribbons
 *      with feathery wisp falloff, traveling harmonic pulses, golden mastery waves, and
 *      dynamic star-to-star bioluminescent tendrils)
 *   4. Layer-1 3D Raycasting for direct click/tap flight to any cluster, galaxy, or light stream
 *   5. Automatic Software-WebGL (`isSoftwareGl`) detection & `gl.fenceSync` frame pacing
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
  computeStarMonolithBloom,
  vec3Add,
  vec3Distance,
  vec3Normalize,
  vec3Scale,
  vec3Sub,
  type CosmicFlightCameraState,
  type CosmicUniverseLayout,
  type GossamerStreamSpec,
} from './cosmicUniverseMath';
import { clamp, type Vec3 } from './spatialRoomMath';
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

export interface CosmicWebglFrameHighlight {
  focusedSubjectId: SubjectId | null;
  focusedGalaxyId: string | null;
  focusedStarId: string | null;
  hoveredSubjectId: SubjectId | null;
  hoveredGalaxyId: string | null;
  hoveredStreamId: string | null;
  activeBridgeId: string | null;
  pulledCousinStarId: string | null;
  pulledCousinWorldPos: Vec3 | null;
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

/**
 * Detects software WebGL rasterizers (SwiftShader in headless Chromium, llvmpipe, WARP)
 * directly from `WEBGL_debug_renderer_info` so rendering cost and frame pacing adapt
 * automatically while preserving identical scene content, layout, and visuals.
 */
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
 * Procedurally paints a rich fallback equirectangular cosmic nebula texture so the 360° sky
 * is immediately atmospheric on frame 0 even before high-res skybox `.jpg` assets decode.
 */
function createProceduralFallbackSkyTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#030814');
    bg.addColorStop(0.48, '#061224');
    bg.addColorStop(1, '#030711');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    const blobs = [
      { x: 110, y: 118, r: 120, color: 'rgba(34, 93, 88, 0.24)' },
      { x: 260, y: 132, r: 145, color: 'rgba(28, 64, 110, 0.24)' },
      { x: 395, y: 112, r: 115, color: 'rgba(217, 140, 58, 0.14)' },
      { x: 190, y: 88, r: 95, color: 'rgba(45, 212, 191, 0.12)' },
    ];
    for (const b of blobs) {
      const g = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, b.r);
      g.addColorStop(0, b.color);
      g.addColorStop(1, 'rgba(3, 8, 20, 0)');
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
 * Procedurally paints a multi-lobed volumetric nebula cloud sprite texture (sRGB)
 * for the 8 Discipline Galaxy Clusters.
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

    // Soft outer atmospheric cloud envelope
    const base = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.48);
    base.addColorStop(0, 'rgba(255, 252, 245, 0.85)');
    base.addColorStop(0.22, 'rgba(235, 246, 255, 0.52)');
    base.addColorStop(0.54, 'rgba(185, 225, 245, 0.20)');
    base.addColorStop(0.82, 'rgba(120, 180, 220, 0.05)');
    base.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);

    // Organic off-center gossamer nebula wisps & star-nursery pockets
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2 + deterministicSeed01(i, 3) * 0.7;
      const dist = 16 + deterministicSeed01(i, 7) * 44;
      const lx = cx + Math.cos(ang) * dist;
      const ly = cy + Math.sin(ang) * dist * 0.84;
      const lr = 28 + deterministicSeed01(i, 11) * 44;
      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, lr);
      lg.addColorStop(0, 'rgba(255, 255, 255, 0.20)');
      lg.addColorStop(0.48, 'rgba(220, 245, 255, 0.08)');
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
 * Procedurally paints a 3-arm logarithmic spiral galaxy star-nursery texture (sRGB)
 * for the 60 Subtopic Galaxies so they look like luminous swirling galaxies from afar.
 */
function createSpiralGalaxyNurseryTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    const cx = size * 0.5;
    const cy = size * 0.5;

    // Warm galactic bulge core
    const core = ctx.createRadialGradient(cx, cy, 1, cx, cy, size * 0.44);
    core.addColorStop(0, 'rgba(255, 252, 240, 0.96)');
    core.addColorStop(0.16, 'rgba(255, 244, 218, 0.62)');
    core.addColorStop(0.44, 'rgba(210, 238, 255, 0.18)');
    core.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = core;
    ctx.fillRect(0, 0, size, size);

    // Three feathery spiral arms cradling glowing star-nursery knots
    ctx.globalCompositeOperation = 'lighter';
    const arms = 3;
    for (let arm = 0; arm < arms; arm++) {
      const armBase = (arm / arms) * Math.PI * 2;
      for (let step = 0; step < 46; step++) {
        const u = step / 45;
        const r = 8 + u * (size * 0.42);
        const theta = armBase + u * 3.35;
        const jitter = (deterministicSeed01(arm * 60 + step, 19) - 0.5) * 9 * u;
        const px = cx + Math.cos(theta) * r + jitter;
        const py = cy + Math.sin(theta) * r - jitter * 0.6;
        const knotR = (1 - u * 0.55) * 20 + 6;
        const alpha = (1 - u) * 0.22;

        const kg = ctx.createRadialGradient(px, py, 0.5, px, py, knotR);
        kg.addColorStop(0, `rgba(255, 253, 246, ${alpha.toFixed(3)})`);
        kg.addColorStop(0.45, `rgba(215, 245, 255, ${(alpha * 0.48).toFixed(3)})`);
        kg.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = kg;
        ctx.beginPath();
        ctx.arc(px, py, knotR, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// ── Custom GLSL Shaders for Organic Gossamer Light Ribbons & Living Star Jewels ─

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

    // Camera-facing ribbon normal perpendicular to 3D strand tangent so strands are lush from all 360° angles
    vec3 sideDir = cross(viewDir, normalize(aTangent));
    float sideLen = length(sideDir);
    if (sideLen < 0.001) {
      sideDir = vec3(0.0, 1.0, 0.0);
    } else {
      sideDir /= sideLen;
    }

    // Organic multi-harmonic S-curve breathing drift so gossamer strands flow like living silk & neural filaments
    float motionMask = 1.0 - uReducedMotion;
    float taper = sin(uv.x * 3.14159265);
    float wave1 = sin(uv.x * 7.85 + uTime * 0.95 + aMeta.y * 6.283) * (0.45 + 0.55 * motionMask);
    float wave2 = cos(uv.x * 13.4 - uTime * 0.72 + aMeta.y * 4.712) * (0.35 + 0.65 * motionMask);
    vec3 driftDir = normalize(cross(normalize(aTangent), sideDir));
    vec3 driftedCenter =
      worldCenter +
      driftDir * (wave1 * aHalfWidth * 0.58 * taper) +
      sideDir * (wave2 * aHalfWidth * 0.36 * taper);

    float dynamicWidth = aHalfWidth * (1.08 + aMeta.w * 0.48);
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
    float vCentered = vUv.y * 2.0 - 1.0; // -1..+1 across ribbon width
    float absV = abs(vCentered);

    // Gentle feathery endpoint taper into nebula/star nurseries
    float endFade = smoothstep(0.0, 0.12, u) * smoothstep(1.0, 0.88, u);

    // Feathery gossamer wisps + delicate braided internal neural sub-filaments (zero harsh solid borders)
    float wispWave1 = sin(u * 18.0 - uTime * 1.25 + vMeta.y * 6.28 + vCentered * 5.4);
    float wispWave2 = sin(u * 29.0 + uTime * 0.92 - vMeta.y * 4.10 - vCentered * 8.6);
    float braidedSub = 0.5 + 0.5 * cos(vCentered * 9.42 + sin(u * 12.5 + vMeta.y * 6.28) * 1.8);
    float featheryWisp = (0.58 + 0.42 * (0.55 * wispWave1 + 0.45 * wispWave2)) * (0.68 + 0.32 * braidedSub);

    float outerVeil = pow(max(0.0, 1.0 - absV), 2.55) * featheryWisp;
    float innerCore = exp(-absV * absV * 14.0) * (0.45 + 0.55 * braidedSub);

    // Traveling bioluminescent conceptual pulses along the bridge
    float motionMask = 1.0 - uReducedMotion;
    float speed = vMeta.x * (0.85 + vMeta.w * 0.35);
    float pulseCoord1 = fract(u * 1.45 - uTime * speed * motionMask + vMeta.y);
    float pulseCoord2 = fract((1.0 - u) * 1.15 - uTime * speed * 0.76 * motionMask + vMeta.y * 1.7);

    float packet1 = exp(-pow((pulseCoord1 - 0.5) * 6.2, 2.0));
    float packet2 = exp(-pow((pulseCoord2 - 0.5) * 7.0, 2.0)) * 0.68;
    float harmonicPulse = (packet1 + packet2) * exp(-absV * absV * 7.5);

    // Blend discipline aurora colors along strand, warming to sunlit amber-gold on completed mastery bridges
    vec3 baseGrad = mix(vColorA, vColorB, smoothstep(0.14, 0.86, u));
    vec3 goldenAmber = vec3(0.95, 0.79, 0.47);
    vec3 warmSilk = mix(baseGrad, vec3(1.0, 0.96, 0.88), 0.38);

    vec3 strandTint = mix(baseGrad, goldenAmber, clamp(vMeta.z * 0.58, 0.0, 0.72));
    vec3 pulseTint = mix(warmSilk, goldenAmber, clamp(0.32 + vMeta.z * 0.68, 0.0, 1.0));

    // Ambient strands stay ethereal & gossamer; focused/beckoning strands bloom vividly
    float focusGain = 0.36 + vMeta.w * 0.92 + vMeta.z * 0.24;
    float baseGlow = (outerVeil * 0.52 + innerCore * 0.34) * focusGain;

    vec3 rawRgb = strandTint * baseGlow * 1.15 + pulseTint * harmonicPulse * (0.34 + vMeta.w * 0.72);
    // Soft Reinhard highlight roll-off so overlapping gossamer streams keep rich aurora hue instead of harsh white
    vec3 finalRgb = rawRgb / (vec3(1.0) + rawRgb * 0.48);

    // Distance & near-camera veil parting (never blind the camera when flying right through a stream)
    float nearPart = smoothstep(35.0, 145.0, vCamDist);
    float distFade = 1.0 - smoothstep(2200.0, 4000.0, vCamDist);
    float alpha = clamp((baseGlow * 0.68 + harmonicPulse * 0.48) * endFade * nearPart * distFade * uGlobalOpacity, 0.0, 0.88);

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
    // As a lesson star blooms into a 3D DOM Monolith Card (aBloomSuppress -> 1), soften its sharp core into a gentle back-halo
    vAlpha = twinkle * (1.0 - aBloomSuppress * 0.68);

    float ptSize = aSize * uSizeScale * uPixelRatio * (340.0 / dist) * (1.0 + aBloomSuppress * 0.85);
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
    // Subtle 4-ray astronomical star diffraction glint on brighter stars
    float crossGlint = exp(-abs(p.x) * 14.0) * exp(-abs(p.y) * 3.2) + exp(-abs(p.y) * 14.0) * exp(-abs(p.x) * 3.2);
    float intensity = core + halo + crossGlint * 0.16 * (1.0 - r);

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
    col = mix(col, vec3(1.0, 0.97, 0.88), clamp((1.0 - radial) * 0.42, 0.0, 0.45));

    // Smoothly part the nebula mist as you fly directly inside the cluster/galaxy so 3D cards stay high-contrast!
    float innerPart = smoothstep(uInnerClearStart, uInnerClearEnd, vCamDist);
    float farFade = 1.0 - smoothstep(2600.0, 4400.0, vCamDist);
    float alpha = clamp(tex.a * uBaseOpacity * innerPart * farFade * (1.0 + uHighlight * 0.24), 0.0, 0.78);

    if (alpha < 0.004) discard;
    vec3 rawNeb = col * tex.rgb * (1.04 + uHighlight * 0.18);
    vec3 tonedNeb = rawNeb / (vec3(1.0) + rawNeb * 0.58);
    gl_FragColor = vec4(tonedNeb * alpha, alpha);
  }
`;

// ── Ribbon Geometry Builder for Multi-Strand Gossamer Curves ─────────────────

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

      // Exact quadratic Bezier derivative B'(u) = 2(1-u)(P1 - P0) + 2u(P2 - P1)
      const txRaw =
        2 * (1 - u) * (desc.p1.x - desc.p0.x) + 2 * u * (desc.p2.x - desc.p1.x);
      const tyRaw =
        2 * (1 - u) * (desc.p1.y - desc.p0.y) + 2 * u * (desc.p2.y - desc.p1.y);
      const tzRaw =
        2 * (1 - u) * (desc.p1.z - desc.p0.z) + 2 * u * (desc.p2.z - desc.p1.z);
      const tNorm = vec3Normalize({ x: txRaw, y: tyRaw, z: tzRaw });

      // Taper width organically near endpoints so strands pinch gracefully into star/galaxy hubs
      const endPinch = 0.38 + 0.62 * Math.sin(u * Math.PI);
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
  renderer.toneMappingExposure = 1.14;
  renderer.setClearColor(0x040915, 1);
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2)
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
  scene.background = new THREE.Color(0x040915);
  scene.fog = new THREE.FogExp2(0x040915, 0.00017);

  // Studio PMREM environment map + warm/cool directional & hemisphere lighting
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmremGenerator.dispose();

  const hemiLight = new THREE.HemisphereLight(0x88c9e8, 0x16243b, 0.85);
  scene.add(hemiLight);
  const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.25);
  keyLight.position.set(420, 680, 380);
  scene.add(keyLight);

  const initW = Math.max(1, container.clientWidth || 1280);
  const initH = Math.max(1, container.clientHeight || 800);
  const camera = new THREE.PerspectiveCamera(56, initW / initH, 4, 9500);
  camera.rotation.order = 'YXZ';

  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];
  const disposableTextures: THREE.Texture[] = [];

  // ── 1. 360° Deep-Space Sky-Sphere & Inner Drifting Gossamer Nursery Veil ──
  const fallbackSkyTex = createProceduralFallbackSkyTexture(maxAnisotropy);
  disposableTextures.push(fallbackSkyTex);

  const skyGeo = new THREE.SphereGeometry(4600, 40, 28);
  const skyMat = new THREE.MeshBasicMaterial({
    map: fallbackSkyTex,
    color: 0x5c7391,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.renderOrder = -20;
  skyDome.frustumCulled = false;
  scene.add(skyDome);
  disposableGeometries.push(skyGeo);
  disposableMaterials.push(skyMat);

  const veilGeo = new THREE.SphereGeometry(3850, 32, 22);
  const veilMat = new THREE.MeshBasicMaterial({
    map: fallbackSkyTex,
    color: 0x9bd6e0,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.11,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const veilDome = new THREE.Mesh(veilGeo, veilMat);
  veilDome.renderOrder = -19;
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
    () => {
      // Procedural fallback sky remains active cleanly
    }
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
      veilMat.opacity = 0.13;
      veilMat.needsUpdate = true;
    },
    undefined,
    () => {
      // Procedural fallback veil remains active cleanly
    }
  );

  // ── 2. 360° Multi-Depth Ambient Parallax Starfield (1,850 Background Stars) ─
  const bgStarCount = 1850;
  const bgPositions = new Float32Array(bgStarCount * 3);
  const bgSizes = new Float32Array(bgStarCount);
  const bgColors = new Float32Array(bgStarCount * 3);
  const bgPhases = new Float32Array(bgStarCount);
  const bgBloomSuppress = new Float32Array(bgStarCount);

  const starPalette = [
    new THREE.Color('#FFF8E7'),
    new THREE.Color('#E2F2FF'),
    new THREE.Color('#F3C979'),
    new THREE.Color('#7CE8DC'),
    new THREE.Color('#B8D4FF'),
  ];

  for (let i = 0; i < bgStarCount; i++) {
    const u = deterministicSeed01(i, 1) * 2 - 1;
    const theta = deterministicSeed01(i, 2) * Math.PI * 2;
    const sqrtOneMinusU2 = Math.sqrt(Math.max(0, 1 - u * u));
    const r = 560 + Math.pow(deterministicSeed01(i, 3), 0.75) * 3550;

    bgPositions[i * 3] = r * sqrtOneMinusU2 * Math.cos(theta);
    bgPositions[i * 3 + 1] = r * u;
    bgPositions[i * 3 + 2] = r * sqrtOneMinusU2 * Math.sin(theta);

    bgSizes[i] = 3.5 + Math.pow(deterministicSeed01(i, 4), 2.4) * 11.5;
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
  bgStarPoints.renderOrder = -10;
  scene.add(bgStarPoints);
  disposableGeometries.push(bgStarGeo);
  disposableMaterials.push(bgStarMat);

  // ── 3. Volumetric Galaxy Cluster Nebulae (8) & Swirling Subtopic Galaxies (60) ─
  const clusterCloudTex = createClusterNebulaCloudTexture(maxAnisotropy);
  const spiralGalaxyTex = createSpiralGalaxyNurseryTexture(maxAnisotropy);
  disposableTextures.push(clusterCloudTex, spiralGalaxyTex);

  const sharedPlaneGeo = new THREE.PlaneGeometry(1, 1, 1, 1);
  const proxySphereGeo = new THREE.SphereGeometry(1, 12, 10);
  disposableGeometries.push(sharedPlaneGeo, proxySphereGeo);

  const proxyInvisibleMat = new THREE.MeshBasicMaterial({
    visible: false,
  });
  disposableMaterials.push(proxyInvisibleMat);

  const interactableProxies: THREE.Object3D[] = [];

  interface NebulaVisualEntry {
    id: string;
    subjectId: SubjectId;
    group: THREE.Group;
    spinDisc: THREE.Mesh;
    materials: THREE.ShaderMaterial[];
    spinSpeed: number;
  }

  const clusterVisuals: NebulaVisualEntry[] = [];
  const galaxyVisuals: NebulaVisualEntry[] = [];

  // Build 8 Multi-Layered Volumetric Galaxy Cluster Nebulae
  for (let i = 0; i < layout.clusters.length; i++) {
    const cluster = layout.clusters[i];
    const group = new THREE.Group();
    group.position.set(cluster.position.x, cluster.position.y, cluster.position.z);
    group.lookAt(0, 0, 0);

    const primaryCol = new THREE.Color(cluster.accentHex);
    const secondaryCol = new THREE.Color(cluster.secondaryHex);

    const matOuter = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: clusterCloudTex },
        uPrimaryColor: { value: primaryCol },
        uSecondaryColor: { value: secondaryCol },
        uBaseOpacity: { value: 0.42 },
        uInnerClearStart: { value: 310 },
        uInnerClearEnd: { value: 820 },
        uHighlight: { value: 0 },
      },
      vertexShader: NEBULA_CLOUD_VERTEX_SHADER,
      fragmentShader: NEBULA_CLOUD_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    const matCross = matOuter.clone();
    matCross.uniforms = THREE.UniformsUtils.clone(matOuter.uniforms);
    matCross.uniforms.uMap.value = clusterCloudTex;
    matCross.uniforms.uBaseOpacity.value = 0.24;
    disposableMaterials.push(matOuter, matCross);

    const planeA = new THREE.Mesh(sharedPlaneGeo, matOuter);
    planeA.scale.set(960, 860, 1);
    planeA.rotation.z = i * 0.7;
    planeA.renderOrder = -6;
    group.add(planeA);

    const planeB = new THREE.Mesh(sharedPlaneGeo, matCross);
    planeB.scale.set(840, 780, 1);
    planeB.rotation.set(0.52, -0.46, i * 1.15);
    planeB.renderOrder = -6;
    group.add(planeB);

    // Layer-1 Raycast Proxy Sphere for clicking distant Galaxy Clusters
    const proxy = new THREE.Mesh(proxySphereGeo, proxyInvisibleMat);
    proxy.scale.setScalar(215);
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
      materials: [matOuter, matCross],
      spinSpeed: (i % 2 === 0 ? 1 : -1) * 0.025,
    });
  }

  // Build 60 Swirling Subtopic Galaxy Star Nurseries tilted in 3D space
  const _upRef = new THREE.Vector3(0, 0, 1);
  const _discNorm = new THREE.Vector3();

  for (let i = 0; i < layout.galaxies.length; i++) {
    const galaxy = layout.galaxies[i];
    const group = new THREE.Group();
    group.position.set(galaxy.position.x, galaxy.position.y, galaxy.position.z);

    _discNorm.set(galaxy.discNormal.x, galaxy.discNormal.y, galaxy.discNormal.z).normalize();
    group.quaternion.setFromUnitVectors(_upRef, _discNorm);

    const primaryCol = new THREE.Color(galaxy.accentHex);
    const secondaryCol = new THREE.Color(galaxy.secondaryHex);

    const spiralMat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: spiralGalaxyTex },
        uPrimaryColor: { value: primaryCol },
        uSecondaryColor: { value: secondaryCol },
        uBaseOpacity: { value: 0.88 },
        uInnerClearStart: { value: 75 },
        uInnerClearEnd: { value: 255 },
        uHighlight: { value: 0 },
      },
      vertexShader: NEBULA_CLOUD_VERTEX_SHADER,
      fragmentShader: NEBULA_CLOUD_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    const cradleMat = spiralMat.clone();
    cradleMat.uniforms = THREE.UniformsUtils.clone(spiralMat.uniforms);
    cradleMat.uniforms.uMap.value = clusterCloudTex;
    cradleMat.uniforms.uBaseOpacity.value = 0.48;
    disposableMaterials.push(spiralMat, cradleMat);

    const spiralDisc = new THREE.Mesh(sharedPlaneGeo, spiralMat);
    spiralDisc.scale.set(305, 305, 1);
    spiralDisc.rotation.z = deterministicSeed01(i, 31) * Math.PI * 2;
    spiralDisc.renderOrder = -4;
    group.add(spiralDisc);

    const cradleCloud = new THREE.Mesh(sharedPlaneGeo, cradleMat);
    cradleCloud.scale.set(255, 255, 1);
    cradleCloud.rotation.set(0.68, 0.35, i * 0.9);
    cradleCloud.renderOrder = -5;
    group.add(cradleCloud);

    // Layer-1 Raycast Proxy Sphere for clicking Subtopic Galaxy Nurseries directly in 3D space
    const proxy = new THREE.Mesh(proxySphereGeo, proxyInvisibleMat);
    proxy.scale.setScalar(92);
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
    galaxyVisuals.push({
      id: galaxy.id,
      subjectId: galaxy.subjectId,
      group,
      spinDisc: spiralDisc,
      materials: [spiralMat, cradleMat],
      spinSpeed: (i % 2 === 0 ? 1 : -1) * (0.08 + (i % 5) * 0.015),
    });
  }

  // ── 4. 424 Living Lesson Star Jewels (Smoothly Cross-Fading with 3D Monolith Cards) ─
  const starCount = layout.stars.length;
  const lessonPositions = new Float32Array(starCount * 3);
  const lessonSizes = new Float32Array(starCount);
  const lessonColors = new Float32Array(starCount * 3);
  const lessonPhases = new Float32Array(starCount);
  const lessonBloomSuppress = new Float32Array(starCount);

  const goldColor = new THREE.Color('#F3C979');
  const activeAmberColor = new THREE.Color('#F59E0B');

  for (let i = 0; i < starCount; i++) {
    const s = layout.stars[i];
    lessonPositions[i * 3] = s.position.x;
    lessonPositions[i * 3 + 1] = s.position.y;
    lessonPositions[i * 3 + 2] = s.position.z;
    lessonSizes[i] = 15.5 + (s.bridgeIds.length > 1 ? 3.5 : 0);

    const c = new THREE.Color(s.accentHex).lerp(new THREE.Color('#FFFDF7'), 0.32);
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
      uSizeScale: { value: 1.35 },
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

  // ── 5. Organic Multi-Scale Gossamer Light Streams & Feathery Star Tendrils ──
  const buildStreamDescriptors = (
    streams: GossamerStreamSpec[],
    maxSubStrands: number,
    overlay: GraphProgressOverlay
  ): RibbonCurveDescriptor[] => {
    const list: RibbonCurveDescriptor[] = [];
    for (let idx = 0; idx < streams.length; idx++) {
      const st = streams[idx];
      const count = clamp(st.strandCount, 2, maxSubStrands);
      const isLit = st.bridgeIds.some((bid) => overlay.illuminatedBridgeIds.has(bid)) ? 1 : 0;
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
        // Blend stream's grand cosmic arch control point with per-strand organic braiding offset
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
          colorA: colA,
          colorB: colB,
          pulseSpeedHz: st.pulseSpeedHz * (0.9 + s * 0.12),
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
    0.72,
    1
  );
  scene.add(clusterRibbonBundle.mesh);
  disposableGeometries.push(clusterRibbonBundle.mesh.geometry);
  disposableMaterials.push(clusterRibbonBundle.mesh.material);

  const galaxyRibbonBundle = buildGossamerRibbonMesh(
    buildStreamDescriptors(layout.galaxyStreams, 2, initialProgress),
    18,
    0.52,
    2
  );
  scene.add(galaxyRibbonBundle.mesh);
  disposableGeometries.push(galaxyRibbonBundle.mesh.geometry);
  disposableMaterials.push(galaxyRibbonBundle.mesh.material);

  // Add Layer-1 raycast proxy spheres along each Great Gossamer Cluster Stream (at t=0.35, 0.5, 0.65)
  // so clicking directly on a glowing inter-cluster light stream glides straight along that bridge!
  for (const st of layout.clusterStreams) {
    for (const tSample of [0.35, 0.5, 0.65]) {
      const pt = evalQuadraticBezier3D(st.fromPos, st.ctrlPos, st.toPos, tSample);
      const proxy = new THREE.Mesh(proxySphereGeo, proxyInvisibleMat);
      proxy.position.set(pt.x, pt.y, pt.z);
      proxy.scale.setScalar(68);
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

  // Dynamic Feathery Star Tendrils Mesh (rebuilt cleanly only when focused star/galaxy or pulled cousin changes)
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
    activeBridgeId: null,
    pulledCousinStarId: null,
    pulledCousinWorldPos: null,
  };

  function rebuildStarTendrilsIfNeeded(hl: CosmicWebglFrameHighlight) {
    const posTag = hl.pulledCousinWorldPos
      ? `${Math.round(hl.pulledCousinWorldPos.x)},${Math.round(hl.pulledCousinWorldPos.y)},${Math.round(hl.pulledCousinWorldPos.z)}`
      : 'none';
    const sig = `${hl.focusedStarId ?? ''}|${hl.focusedGalaxyId ?? ''}|${hl.activeBridgeId ?? ''}|${hl.pulledCousinStarId ?? ''}|${posTag}`;
    if (sig === lastTendrilSignature) return;
    lastTendrilSignature = sig;

    if (starTendrilBundle) {
      scene.remove(starTendrilBundle.mesh);
      starTendrilBundle.mesh.geometry.dispose();
      starTendrilBundle.mesh.material.dispose();
      starTendrilBundle = null;
    }

    // Collect relevant lesson-to-lesson bridges for the active star or galaxy neighborhood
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
    if (hl.focusedGalaxyId) {
      for (const br of layout.graph.bridges) {
        if (
          br.sourceSubtopicId === hl.focusedGalaxyId ||
          br.targetSubtopicId === hl.focusedGalaxyId
        ) {
          pushBridge(br);
          if (relevantBridges.length >= 16) break;
        }
      }
    }

    if (relevantBridges.length === 0) return;

    const descriptors: RibbonCurveDescriptor[] = [];
    relevantBridges.forEach((br, idx) => {
      const sA = layout.starById[br.sourceLessonId];
      const sB = layout.starById[br.targetLessonId];
      if (!sA || !sB) return;

      // If one of these endpoints is currently pulled close for side-by-side comparison,
      // draw a lush close-up gossamer bridge straight to the pulled 3D card!
      let posA = sA.position;
      let posB = sB.position;
      if (hl.pulledCousinStarId && hl.pulledCousinWorldPos) {
        if (sA.id === hl.pulledCousinStarId) posA = hl.pulledCousinWorldPos;
        else if (sB.id === hl.pulledCousinStarId) posB = hl.pulledCousinWorldPos;
      }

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
          halfWidth: (isPrimary ? 5.2 : 3.1) * (k === 0 ? 1 : 0.65),
          colorA: new THREE.Color(sA.accentHex),
          colorB: new THREE.Color(sB.accentHex),
          pulseSpeedHz: isPrimary ? 0.58 + k * 0.09 : 0.36,
          phaseSeed: deterministicSeed01(idx * 19 + k, 97),
          isGoldenMastery: isLit,
          highlightBoost: isPrimary ? 1.0 : 0.35,
          streamGroupKey: br.id,
        });
      }
    });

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

  // Apply initial progress colors to 424 lesson stars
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
        c = new THREE.Color(s.accentHex).lerp(new THREE.Color('#FFFDF7'), 0.32);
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

  // Reusable raycaster restricted strictly to Layer 1 proxy spheres
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const _ndc = new THREE.Vector2();

  // Pre-allocated frame scheduling state (supports `gl.fenceSync` `afterDraw` on software WebGL!)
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

    // Software WebGL (SwiftShader / CPU rasterizer): wait for GPU command fence completion,
    // then yield 80ms so the main thread and DOM interactions stay ultra-responsive!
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
        (key) => (key === currentHighlight.hoveredStreamId ? 0.95 : 0),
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
      lastTendrilSignature = ''; // refresh tendrils with updated golden mastery state
      rebuildStarTendrilsIfNeeded(currentHighlight);
    },

    syncHighlights(hl: CosmicWebglFrameHighlight) {
      currentHighlight = hl;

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
        const active =
          gv.id === hl.focusedGalaxyId || gv.id === hl.hoveredGalaxyId ? 1 : 0;
        for (const m of gv.materials) {
          m.uniforms.uHighlight.value = active;
        }
      }

      const clusterStreamMap = new Map<string, GossamerStreamSpec>();
      for (const st of layout.clusterStreams) clusterStreamMap.set(st.id, st);

      updateRibbonMetaAttributes(
        clusterRibbonBundle,
        (key) => {
          if (key === hl.hoveredStreamId) return 1.0;
          const st = clusterStreamMap.get(key);
          if (!st) return 0;
          if (hl.activeBridgeId && st.bridgeIds.includes(hl.activeBridgeId)) return 0.85;
          if (
            hl.focusedSubjectId &&
            (st.subjectA === hl.focusedSubjectId || st.subjectB === hl.focusedSubjectId)
          ) {
            return 0.45;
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
          if (hl.activeBridgeId && st.bridgeIds.includes(hl.activeBridgeId)) return 1.0;
          if (
            hl.focusedGalaxyId &&
            (st.galaxyA === hl.focusedGalaxyId || st.galaxyB === hl.focusedGalaxyId)
          ) {
            return 0.85;
          }
          if (
            hl.hoveredGalaxyId &&
            (st.galaxyA === hl.hoveredGalaxyId || st.galaxyB === hl.hoveredGalaxyId)
          ) {
            return 0.65;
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

      rebuildStarTendrilsIfNeeded(hl);
    },

    renderFrame(
      cam: CosmicFlightCameraState,
      timeSec: number,
      reducedMotion: boolean
    ) {
      if (disposed || contextLost) return;

      const dt = clamp(timeSec - lastTimeSec, 0, 0.1);
      lastTimeSec = timeSec;
      const rmVal = reducedMotion ? 1 : 0;

      // Lock Three.js PerspectiveCamera to our exact 6-DOF CosmicFlightCameraState
      camera.position.set(cam.pos.x, cam.pos.y, cam.pos.z);
      camera.rotation.set(cam.pitch, cam.yaw, cam.bankRoll);
      if (Math.abs(camera.fov - cam.fovDeg) > 0.02) {
        camera.fov = cam.fovDeg;
        camera.updateProjectionMatrix();
      }

      // Keep 360° sky-domes centered around the explorer so you can never fly through the sky wall
      skyDome.position.copy(camera.position);
      veilDome.position.copy(camera.position);
      if (!reducedMotion) {
        veilDome.rotation.y = timeSec * 0.008;
        veilDome.rotation.x = Math.sin(timeSec * 0.005) * 0.06;
      }

      // Gently swirl the 8 cluster clouds & 60 spiral galaxy star nurseries
      if (!reducedMotion && dt > 0) {
        for (let i = 0; i < clusterVisuals.length; i++) {
          clusterVisuals[i].spinDisc.rotation.z += clusterVisuals[i].spinSpeed * dt;
        }
        for (let i = 0; i < galaxyVisuals.length; i++) {
          galaxyVisuals[i].spinDisc.rotation.z += galaxyVisuals[i].spinSpeed * dt;
        }
      }

      // Smoothly cross-fade WebGL lesson star points into soft halos as 3D Monolith DOM cards bloom,
      // and track closest galaxy distance for 3-tier scale-aware gossamer stream parting!
      const bloomArr = lessonBloomAttr.array as Float32Array;
      let bloomDirty = false;
      for (let i = 0; i < layout.stars.length; i++) {
        const s = layout.stars[i];
        const dx = s.position.x - cam.pos.x;
        const dy = s.position.y - cam.pos.y;
        const dz = s.position.z - cam.pos.z;
        const distSq = dx * dx + dy * dy + dz * dz;
        const nextBloom = distSq < 420 * 420 ? computeStarMonolithBloom(Math.sqrt(distSq)) : 0;
        if (Math.abs(bloomArr[i] - nextBloom) > 0.015) {
          bloomArr[i] = nextBloom;
          bloomDirty = true;
        }
      }
      if (bloomDirty) {
        lessonBloomAttr.needsUpdate = true;
      }

      let minGalDistSq = Infinity;
      for (let i = 0; i < layout.galaxies.length; i++) {
        const gp = layout.galaxies[i].position;
        const dx = gp.x - cam.pos.x;
        const dy = gp.y - cam.pos.y;
        const dz = gp.z - cam.pos.z;
        const dSq = dx * dx + dy * dy + dz * dz;
        if (dSq < minGalDistSq) minGalDistSq = dSq;
      }
      const minGalDist = Math.sqrt(minGalDistSq);

      // Scale-aware 3-tier gossamer hierarchy:
      //   • Supercluster vista: Great Gossamer Cluster Streams shimmer across space (~0.42), galaxy ribbons whisper (~0.11)
      //   • Inside a Cluster: Cluster streams soften (~0.20), branching Galaxy Ribbons bloom (~0.36)
      //   • Inside a Galaxy / Comparing Cards: Background macro streams part (~0.09 / ~0.12) so 3D Cards & Feathery Star Tendrils own the foreground!
      const isComparing = Boolean(currentHighlight.pulledCousinStarId);
      const cardScaleBlend = 1 - clamp((minGalDist - 210) / 180, 0, 1); // 1 inside galaxy, 0 beyond 390
      const clusterScaleBlend = 1 - clamp((minGalDist - 420) / 420, 0, 1); // 1 inside cluster, 0 beyond 840

      const clusterStreamOpacity = isComparing
        ? 0.06
        : 0.42 - clusterScaleBlend * 0.16 - cardScaleBlend * 0.17;
      const galaxyStreamOpacity = isComparing
        ? 0.08
        : 0.12 + clusterScaleBlend * 0.24 - cardScaleBlend * 0.22;

      clusterRibbonBundle.mesh.material.uniforms.uGlobalOpacity.value = clamp(
        clusterStreamOpacity,
        0.05,
        0.5
      );
      galaxyRibbonBundle.mesh.material.uniforms.uGlobalOpacity.value = clamp(
        galaxyStreamOpacity,
        0.06,
        0.42
      );

      // Update shader uniforms
      bgStarMat.uniforms.uTime.value = timeSec;
      bgStarMat.uniforms.uReducedMotion.value = rmVal;
      lessonStarMat.uniforms.uTime.value = timeSec;
      lessonStarMat.uniforms.uReducedMotion.value = rmVal;

      clusterRibbonBundle.mesh.material.uniforms.uTime.value = timeSec;
      clusterRibbonBundle.mesh.material.uniforms.uReducedMotion.value = rmVal;

      galaxyRibbonBundle.mesh.material.uniforms.uTime.value = timeSec;
      galaxyRibbonBundle.mesh.material.uniforms.uReducedMotion.value = rmVal;

      if (starTendrilBundle) {
        starTendrilBundle.mesh.material.uniforms.uTime.value = timeSec;
        starTendrilBundle.mesh.material.uniforms.uReducedMotion.value = rmVal;
        starTendrilBundle.mesh.material.uniforms.uGlobalOpacity.value = isComparing
          ? 0.98
          : 0.86;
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

      // Prefer nearer galaxy/stream hit over huge outer cluster sphere when inside a cluster
      for (const h of hits) {
        const data = h.object.userData?.hit as CosmicRaycastHit | undefined;
        if (data && (data.kind === 'galaxy' || data.kind === 'stream') && h.distance < 950) {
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

      if (starTendrilBundle) {
        scene.remove(starTendrilBundle.mesh);
        starTendrilBundle.mesh.geometry.dispose();
        starTendrilBundle.mesh.material.dispose();
        starTendrilBundle = null;
      }

      envRT.dispose();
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
