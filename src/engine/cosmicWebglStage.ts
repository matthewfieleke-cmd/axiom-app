/**
 * Three.js WebGL 360° Galactic Observatory Stage for Odyssey's Interdisciplinary Connections Mode.
 *
 * Renders one vast, unified 360° deep-space galaxy centered at `(0, 0, 0)`:
 *   1. 360° Deep-Space Nebula Vault, Multi-Depth Starfield, Peripheral Carina Dust Horizons, and
 *      Camera-Wrapped 3D Interstellar Warp Dust Motes that stream past Odie in 3D parallax during flight.
 *   2. 8 Composite 3D Subject Sun `THREE.Group` Systems:
 *      • Animated GLSL stellar photosphere (convection granulation, faculae & limb darkening)
 *      • Additive Fresnel chromosphere shell + JWST 6-spike coronal ray billboard
 *      • Inclined 3D planetary orbital path rings passing cleanly through every orbiting world
 *   3. 60 Composite 3D Subtopic Planet `THREE.Group` Worlds (6 procedural sRGB `CanvasTexture` archetypes):
 *      • Directional illumination from their home Subject Sun (crisp sunlit crescent, warm Rayleigh
 *        terminator scattering, subtle night-side bioluminescence, specular glint & axial spin)
 *      • Sun-weighted Fresnel atmospheric limb halo shell
 *      • Translucent Cassini-banded tilted planetary rings (with antisolar planet-shadow falloff)
 *      • Gossamer resonance flare sheath when aimed at, hovered, or beckoning as a Cousin World
 *   4. 424 Orbiting Moon-Glints encircling distant planets that smoothly crossfade into zero-G
 *      hovering 3D Lesson Cards as Odie enters Planetary High Orbit.
 *   5. Two-Tier "Whisper Web + Living Surge" Dual-Color Gossamer Highways, Planet-to-Planet Beams,
 *      Warm Golden High-Orbit Sequence Thread, and Card-to-Cousin Skyward Tethers.
 *   6. Layer-1 3D Raycasting + Software-WebGL (`isSoftwareGl`) `gl.fenceSync` frame pacing.
 */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  COSMOS_NURSERY_VEIL_URL,
  COSMOS_SKYBOX_IMAGE_URL,
} from '../components/cosmicUniverseAssets';
import {
  evalQuadraticBezier3D,
  type GraphProgressOverlay,
} from './interdisciplinaryGraph';
import {
  computeGalaxyEntryProximity,
  computeStarMonolithBloom,
  lerpVec3,
  smoothstep,
  vec3Add,
  vec3Cross,
  vec3Distance,
  vec3Length,
  vec3Normalize,
  vec3Scale,
  vec3Sub,
  type CosmicClusterNode,
  type CosmicFlightCameraState,
  type CosmicGalaxyNode,
  type CosmicUniverseLayout,
  type GossamerStreamSpec,
  type PlanetArchetypeKind,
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
  flightSpeed?: number;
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

// ── Procedural Zero-404 sRGB Textures (Sky Vault, Carina Horizons & 6 Planet Archetypes) ──

function createProceduralDeepVoidSkyTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#02040B');
    bg.addColorStop(0.46, '#050B1A');
    bg.addColorStop(0.54, '#071022');
    bg.addColorStop(1, '#02040A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    // Subtle 360° galactic plane nebula band wrapping smoothly across the sky equator
    const band = ctx.createLinearGradient(0, 82, 0, 178);
    band.addColorStop(0, 'rgba(14, 28, 58, 0)');
    band.addColorStop(0.5, 'rgba(32, 62, 112, 0.24)');
    band.addColorStop(1, 'rgba(14, 28, 58, 0)');
    ctx.fillStyle = band;
    ctx.fillRect(0, 82, 512, 96);

    const dustClouds = [
      { x: 92, y: 132, r: 120, color: 'rgba(146, 78, 32, 0.16)' },
      { x: 264, y: 124, r: 150, color: 'rgba(26, 68, 118, 0.20)' },
      { x: 418, y: 138, r: 125, color: 'rgba(116, 54, 72, 0.14)' },
    ];
    for (const b of dustClouds) {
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
 * Generates high-detail 512×256 seamless equirectangular planetary albedo maps (sRGB)
 * for all 6 planetary archetypes so every world in the galaxy has rich clouds, bands,
 * continents, ice fractures, or volcanic rifts with zero external texture dependencies.
 */
function createPlanetArchetypeTexture(
  archetype: PlanetArchetypeKind,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const palettes: Record<
      PlanetArchetypeKind,
      { pole: string; midA: string; midB: string; eq: string; detail: string; cloud: string }
    > = {
      'oceanic-cloud': {
        pole: '#DCEEFF',
        midA: '#133B6E',
        midB: '#1D5B94',
        eq: '#0F2E59',
        detail: '#2B8A7E',
        cloud: 'rgba(245, 250, 255, 0.52)',
      },
      'ringed-giant': {
        pole: '#5E5368',
        midA: '#C79F6D',
        midB: '#8E6B4E',
        eq: '#E6C89B',
        detail: '#D9824C',
        cloud: 'rgba(255, 244, 224, 0.36)',
      },
      'bioluminescent-terra': {
        pole: '#BFECE4',
        midA: '#0E3A3E',
        midB: '#1B665D',
        eq: '#134B49',
        detail: '#46B88C',
        cloud: 'rgba(226, 252, 245, 0.38)',
      },
      'crystalline-ice': {
        pole: '#F2FAFF',
        midA: '#4E89B8',
        midB: '#7DBCE3',
        eq: '#356896',
        detail: '#D8F3FF',
        cloud: 'rgba(255, 255, 255, 0.34)',
      },
      'amber-volcanic': {
        pole: '#4A332D',
        midA: '#2D1E1B',
        midB: '#6E3B26',
        eq: '#3B221C',
        detail: '#F59E0B',
        cloud: 'rgba(245, 178, 98, 0.25)',
      },
      'banded-aurora': {
        pole: '#4AE3C8',
        midA: '#233B73',
        midB: '#3A5BA0',
        eq: '#1B2C59',
        detail: '#70C4E8',
        cloud: 'rgba(185, 232, 255, 0.35)',
      },
    };

    const pal = palettes[archetype];
    const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
    baseGrad.addColorStop(0.0, pal.pole);
    baseGrad.addColorStop(0.16, pal.midA);
    baseGrad.addColorStop(0.36, pal.midB);
    baseGrad.addColorStop(0.5, pal.eq);
    baseGrad.addColorStop(0.64, pal.midB);
    baseGrad.addColorStop(0.84, pal.midA);
    baseGrad.addColorStop(1.0, pal.pole);
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    // Seamless horizontal atmospheric bands / jet streams (`sin(2π * x / w)` ensures seamless wrap at x=0 & x=w!)
    const bandCount =
      archetype === 'ringed-giant' || archetype === 'banded-aurora' ? 22 : 12;
    for (let b = 0; b < bandCount; b++) {
      const yCenter = ((b + 0.5) / bandCount) * h;
      const amp = 3 + deterministicSeed01(b, 11) * 7;
      const freq = 1 + Math.floor(deterministicSeed01(b, 19) * 3);
      const phase = deterministicSeed01(b, 23) * Math.PI * 2;
      const thickness = 3 + deterministicSeed01(b, 29) * 9;

      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const theta = (x / w) * Math.PI * 2;
        const y =
          yCenter +
          Math.sin(theta * freq + phase) * amp +
          Math.cos(theta * (freq + 1) - phase) * (amp * 0.4);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = b % 2 === 0 ? pal.detail : pal.cloud;
      ctx.globalAlpha =
        archetype === 'ringed-giant' || archetype === 'banded-aurora' ? 0.36 : 0.22;
      ctx.lineWidth = thickness;
      ctx.stroke();
    }

    // Continental / storm / rift features (drawn at x, x-w, and x+w for 100% seamless longitude wrapping)
    const patchCount = archetype === 'crystalline-ice' || archetype === 'amber-volcanic' ? 26 : 18;
    for (let i = 0; i < patchCount; i++) {
      const cx = deterministicSeed01(i, 41) * w;
      const cy = 28 + deterministicSeed01(i, 47) * (h - 56);
      const rx = 18 + deterministicSeed01(i, 53) * 44;
      const ry = 8 + deterministicSeed01(i, 59) * 20;

      for (const wrapShift of [-w, 0, w]) {
        const x = cx + wrapShift;
        if (x + rx < 0 || x - rx > w) continue;

        if (archetype === 'crystalline-ice' || archetype === 'amber-volcanic') {
          // Glacial fracture lines or glowing volcanic magma rifts
          ctx.save();
          ctx.globalAlpha = archetype === 'amber-volcanic' ? 0.62 : 0.48;
          ctx.strokeStyle = pal.detail;
          ctx.lineWidth = archetype === 'amber-volcanic' ? 2.2 : 1.6;
          ctx.beginPath();
          ctx.moveTo(x - rx * 0.8, cy - ry * 0.4);
          ctx.quadraticCurveTo(x, cy + ry * 0.7, x + rx * 0.85, cy - ry * 0.2);
          ctx.stroke();
          ctx.restore();
        } else {
          // Soft continents or Jovian oval storms
          ctx.save();
          ctx.translate(x, cy);
          ctx.scale(1, ry / Math.max(1, rx));
          const g = ctx.createRadialGradient(0, 0, 1, 0, 0, rx);
          g.addColorStop(0, pal.detail);
          g.addColorStop(0.65, pal.detail);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = archetype === 'ringed-giant' ? 0.44 : 0.56;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, rx, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // Swirling atmospheric cloud wisps
    ctx.globalAlpha = 1;
    for (let c = 0; c < 16; c++) {
      const cx = deterministicSeed01(c, 71) * w;
      const cy = 20 + deterministicSeed01(c, 79) * (h - 40);
      const span = 34 + deterministicSeed01(c, 83) * 65;
      for (const wrapShift of [-w, 0, w]) {
        const x = cx + wrapShift;
        if (x + span < 0 || x - span > w) continue;
        ctx.beginPath();
        ctx.moveTo(x - span, cy);
        ctx.bezierCurveTo(
          x - span * 0.3,
          cy - 10,
          x + span * 0.3,
          cy + 10,
          x + span,
          cy - 2
        );
        ctx.strokeStyle = pal.cloud;
        ctx.lineWidth = 4 + deterministicSeed01(c, 89) * 5;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// ── Braided Two-Color Gossamer Ribbon Geometry Builder ───────────────────────

interface RibbonCurveInput {
  id: string;
  fromPos: Vec3;
  ctrlPos: Vec3;
  toPos: Vec3;
  colorA: string;
  colorB: string;
  halfWidth: number;
  pulseSpeed: number;
  baseWeight: number;
}

interface GossamerRibbonBundle {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  streamIndexById: Map<string, { startVertex: number; vertexCount: number }>;
  highlightAttr: THREE.BufferAttribute;
}

function buildGossamerRibbonBundle(
  curves: RibbonCurveInput[],
  segmentsPerCurve: number,
  baseOpacity: number
): GossamerRibbonBundle {
  const vertsPerCurve = (segmentsPerCurve + 1) * 2;
  const trisPerCurve = segmentsPerCurve * 2;
  const totalVerts = curves.length * vertsPerCurve;
  const totalIndices = curves.length * trisPerCurve * 3;

  const positions = new Float32Array(totalVerts * 3);
  const tangents = new Float32Array(totalVerts * 3);
  const sides = new Float32Array(totalVerts);
  const widths = new Float32Array(totalVerts);
  const uvs = new Float32Array(totalVerts * 2);
  const colorAs = new Float32Array(totalVerts * 3);
  const colorBs = new Float32Array(totalVerts * 3);
  const pulseParams = new Float32Array(totalVerts * 2);
  const highlights = new Float32Array(totalVerts);
  const indices = new Uint32Array(totalIndices);

  const streamIndexById = new Map<
    string,
    { startVertex: number; vertexCount: number }
  >();
  const cA = new THREE.Color();
  const cB = new THREE.Color();

  let vCursor = 0;
  let iCursor = 0;

  for (let cIdx = 0; cIdx < curves.length; cIdx++) {
    const curve = curves[cIdx];
    const startVertex = vCursor;
    cA.set(curve.colorA);
    cB.set(curve.colorB);
    const phaseSeed = deterministicSeed01(cIdx, 17);

    for (let s = 0; s <= segmentsPerCurve; s++) {
      const t = s / segmentsPerCurve;
      const p = evalQuadraticBezier3D(curve.fromPos, curve.ctrlPos, curve.toPos, t);
      const tPrev = Math.max(0, t - 0.02);
      const tNext = Math.min(1, t + 0.02);
      const pPrev = evalQuadraticBezier3D(
        curve.fromPos,
        curve.ctrlPos,
        curve.toPos,
        tPrev
      );
      const pNext = evalQuadraticBezier3D(
        curve.fromPos,
        curve.ctrlPos,
        curve.toPos,
        tNext
      );
      const tan = vec3Normalize(vec3Sub(pNext, pPrev));
      const endTaper = 0.52 + 0.48 * Math.sin(t * Math.PI);

      for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
        const sideSign = sideIdx === 0 ? -1 : 1;
        const v3 = vCursor * 3;
        const v2 = vCursor * 2;

        positions[v3] = p.x;
        positions[v3 + 1] = p.y;
        positions[v3 + 2] = p.z;

        tangents[v3] = tan.x;
        tangents[v3 + 1] = tan.y;
        tangents[v3 + 2] = tan.z;

        sides[vCursor] = sideSign;
        widths[vCursor] = curve.halfWidth * endTaper;

        uvs[v2] = t;
        uvs[v2 + 1] = sideIdx;

        colorAs[v3] = cA.r;
        colorAs[v3 + 1] = cA.g;
        colorAs[v3 + 2] = cA.b;

        colorBs[v3] = cB.r;
        colorBs[v3 + 1] = cB.g;
        colorBs[v3 + 2] = cB.b;

        pulseParams[v2] = curve.pulseSpeed;
        pulseParams[v2 + 1] = phaseSeed;

        highlights[vCursor] = curve.baseWeight;
        vCursor++;
      }

      if (s < segmentsPerCurve) {
        const row0 = startVertex + s * 2;
        const row1 = row0 + 2;
        indices[iCursor++] = row0;
        indices[iCursor++] = row1;
        indices[iCursor++] = row0 + 1;

        indices[iCursor++] = row0 + 1;
        indices[iCursor++] = row1;
        indices[iCursor++] = row1 + 1;
      }
    }

    streamIndexById.set(curve.id, {
      startVertex,
      vertexCount: vCursor - startVertex,
    });
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('aTangent', new THREE.BufferAttribute(tangents, 3));
  geom.setAttribute('aSide', new THREE.BufferAttribute(sides, 1));
  geom.setAttribute('aWidth', new THREE.BufferAttribute(widths, 1));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setAttribute('aColorA', new THREE.BufferAttribute(colorAs, 3));
  geom.setAttribute('aColorB', new THREE.BufferAttribute(colorBs, 3));
  geom.setAttribute('aPulse', new THREE.BufferAttribute(pulseParams, 2));
  const highlightAttr = new THREE.BufferAttribute(highlights, 1);
  geom.setAttribute('aHighlight', highlightAttr);
  geom.setIndex(new THREE.BufferAttribute(indices, 1));
  geom.computeBoundingSphere();

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uGlobalOpacity: { value: baseOpacity },
      uReducedMotion: { value: 0 },
    },
    vertexShader: `
      attribute vec3 aTangent;
      attribute float aSide;
      attribute float aWidth;
      attribute vec3 aColorA;
      attribute vec3 aColorB;
      attribute vec2 aPulse;
      attribute float aHighlight;

      varying vec2 vUv;
      varying vec3 vColorA;
      varying vec3 vColorB;
      varying vec2 vPulse;
      varying float vHighlight;

      void main() {
        vUv = uv;
        vColorA = aColorA;
        vColorB = aColorB;
        vPulse = aPulse;
        vHighlight = aHighlight;

        vec3 toCam = normalize(cameraPosition - position);
        vec3 rightVec = cross(aTangent, toCam);
        float rLen = length(rightVec);
        rightVec = rLen > 0.0001 ? rightVec / rLen : vec3(1.0, 0.0, 0.0);

        float dynamicWidth = aWidth * (0.48 + 0.72 * clamp(aHighlight, 0.0, 1.8));
        vec3 worldPos = position + rightVec * (aSide * dynamicWidth);
        gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uGlobalOpacity;
      uniform float uReducedMotion;

      varying vec2 vUv;
      varying vec3 vColorA;
      varying vec3 vColorB;
      varying vec2 vPulse;
      varying float vHighlight;

      void main() {
        if (vHighlight <= 0.015) discard;
        float t = vUv.x;
        float v = vUv.y * 2.0 - 1.0;

        float animTime = uTime * (1.0 - uReducedMotion);
        float braidWave = sin(t * 20.0 - animTime * 1.45 + vPulse.y * 6.2831) * 0.28;

        float strandA = exp(-pow((v - braidWave) * 3.1, 2.0));
        float strandB = exp(-pow((v + braidWave) * 3.1, 2.0));
        float coreSilk = exp(-v * v * 4.4);
        float outerVeil = exp(-v * v * 1.65) * 0.28;

        float endFade = smoothstep(0.0, 0.07, t) * (1.0 - smoothstep(0.93, 1.0, t));

        float pulsePos1 = fract(animTime * vPulse.x * 0.42 + vPulse.y);
        float d1 = abs(t - pulsePos1);
        d1 = min(d1, 1.0 - d1);
        float pulse1 = exp(-d1 * 18.0);

        float pulsePos2 = fract(-animTime * vPulse.x * 0.35 + vPulse.y * 1.7 + 0.5);
        float d2 = abs(t - pulsePos2);
        d2 = min(d2, 1.0 - d2);
        float pulse2 = exp(-d2 * 20.0);

        float surgeBoost = smoothstep(0.55, 1.5, vHighlight);
        float travelingGlow = (pulse1 + pulse2 * 0.85) * (0.25 + 1.05 * surgeBoost) * (1.0 - uReducedMotion * 0.7);

        vec3 baseGrad = mix(vColorA, vColorB, smoothstep(0.12, 0.88, t));
        vec3 braidedCol =
          vColorA * (strandA * 0.65) +
          vColorB * (strandB * 0.65) +
          baseGrad * (coreSilk * 0.62 + outerVeil);

        vec3 warmCore = vec3(1.0, 0.97, 0.90) * (coreSilk * (0.14 + 0.48 * travelingGlow));
        vec3 finalCol = braidedCol * (1.0 + travelingGlow * 0.75) + warmCore;

        float profile = clamp(strandA * 0.48 + strandB * 0.48 + coreSilk * 0.55 + outerVeil, 0.0, 1.35);
        float alpha = profile * endFade * uGlobalOpacity * clamp(vHighlight, 0.0, 1.75);
        if (alpha < 0.004) discard;

        gl_FragColor = vec4(finalCol, clamp(alpha, 0.0, 0.95));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  const mesh = new THREE.Mesh(geom, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;

  return { mesh, streamIndexById, highlightAttr };
}

// ── Main 360° Galactic WebGL Stage Factory ───────────────────────────────────

interface SunVisualEntry {
  subjectId: SubjectId;
  sunNode: CosmicClusterNode;
  group: THREE.Group;
  photosphereMat: THREE.ShaderMaterial;
  chromosphereMat: THREE.ShaderMaterial;
  coronaMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  coronaMat: THREE.ShaderMaterial;
  orbitRingsMat: THREE.LineBasicMaterial;
  currentFocusBoost: number;
}

interface PlanetVisualEntry {
  id: string;
  planetNode: CosmicGalaxyNode;
  group: THREE.Group;
  surfaceMat: THREE.ShaderMaterial;
  atmoMat: THREE.ShaderMaterial;
  ringMat: THREE.ShaderMaterial | null;
  beaconMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  beaconMat: THREE.ShaderMaterial;
  currentHighlight: number;
  currentCousinFlare: number;
}

export function createCosmicWebglStage(
  container: HTMLElement,
  layout: CosmicUniverseLayout,
  initialProgress: GraphProgressOverlay
): CosmicWebglStageController {
  const isSoftwareGl = detectIsSoftwareWebGl();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: false,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setPixelRatio(
    isSoftwareGl
      ? 1
      : Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2)
  );
  renderer.shadowMap.enabled = false;

  const initW = Math.max(1, container.clientWidth || 1280);
  const initH = Math.max(1, container.clientHeight || 800);
  renderer.setSize(initW, initH, false);

  const canvas = renderer.domElement;
  canvas.style.display = 'block';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.dataset.testid = 'cosmic-webgl-canvas';
  canvas.dataset.softwareGl = String(isSoftwareGl);
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x02040b);
  scene.fog = new THREE.FogExp2(0x02040b, 0.000034);

  const camera = new THREE.PerspectiveCamera(58, initW / initH, 4, 24000);
  camera.rotation.order = 'YXZ';

  // Studio PMREM reflection environment & balanced warm/cool color-temperature rig
  let envRT: THREE.WebGLRenderTarget | null = null;
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();
  } catch {
    // Graceful fallback
  }

  const hemiLight = new THREE.HemisphereLight(0x88b4ff, 0x10182b, 0.72);
  scene.add(hemiLight);
  const warmKeyLight = new THREE.DirectionalLight(0xfff1d6, 1.08);
  warmKeyLight.position.set(1600, 2200, 1400);
  scene.add(warmKeyLight);

  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];
  const disposableTextures: THREE.Texture[] = [];

  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);

  // ── 1. 360° Deep-Space Nebula Sky Vault ────────────────────────────────────
  const fallbackSkyTex = createProceduralDeepVoidSkyTexture(maxAnisotropy);
  disposableTextures.push(fallbackSkyTex);

  const skyGeom = new THREE.SphereGeometry(16500, 40, 24);
  const skyMat = new THREE.MeshBasicMaterial({
    map: fallbackSkyTex,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    color: new THREE.Color(0x8ea4c8),
  });
  const skyDome = new THREE.Mesh(skyGeom, skyMat);
  skyDome.frustumCulled = false;
  skyDome.renderOrder = -20;
  scene.add(skyDome);
  disposableGeometries.push(skyGeom);
  disposableMaterials.push(skyMat);

  const texLoader = new THREE.TextureLoader();
  let disposed = false;

  texLoader.load(
    COSMOS_SKYBOX_IMAGE_URL,
    (loadedTex) => {
      if (disposed) {
        loadedTex.dispose();
        return;
      }
      loadedTex.colorSpace = THREE.SRGBColorSpace;
      loadedTex.anisotropy = maxAnisotropy;
      disposableTextures.push(loadedTex);
      skyMat.map = loadedTex;
      skyMat.color.setHex(0x6d82a8);
      skyMat.needsUpdate = true;
    },
    undefined,
    () => {}
  );

  // Subtle translucent nursery veil clouds across deep space
  const veilGroup = new THREE.Group();
  scene.add(veilGroup);
  texLoader.load(
    COSMOS_NURSERY_VEIL_URL,
    (veilTex) => {
      if (disposed) {
        veilTex.dispose();
        return;
      }
      veilTex.colorSpace = THREE.SRGBColorSpace;
      veilTex.anisotropy = maxAnisotropy;
      disposableTextures.push(veilTex);

      const veilGeom = new THREE.PlaneGeometry(5200, 3100);
      disposableGeometries.push(veilGeom);

      const veilAnchors = [
        { pos: new THREE.Vector3(-4200, 1400, -7800), tint: 0x3b6cb8, op: 0.12 },
        { pos: new THREE.Vector3(5400, -1300, -6900), tint: 0x8b5cf6, op: 0.11 },
        { pos: new THREE.Vector3(6800, 1100, 5200), tint: 0x14b8a6, op: 0.11 },
        { pos: new THREE.Vector3(-6200, -1200, 5800), tint: 0xd97706, op: 0.12 },
      ];
      for (const va of veilAnchors) {
        const vm = new THREE.MeshBasicMaterial({
          map: veilTex,
          color: new THREE.Color(va.tint),
          transparent: true,
          opacity: va.op,
          depthWrite: false,
          fog: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        });
        disposableMaterials.push(vm);
        const mesh = new THREE.Mesh(veilGeom, vm);
        mesh.position.copy(va.pos);
        mesh.lookAt(0, 0, 0);
        mesh.renderOrder = -12;
        veilGroup.add(mesh);
      }
    },
    undefined,
    () => {}
  );

  // ── 2. Multi-Depth 360° Background Starfield (`4,800 – 14,500` units) ──────
  const bgStarCount = isSoftwareGl ? 1900 : 3200;
  const bgPositions = new Float32Array(bgStarCount * 3);
  const bgColors = new Float32Array(bgStarCount * 3);
  const bgSizes = new Float32Array(bgStarCount);
  const bgSeeds = new Float32Array(bgStarCount);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < bgStarCount; i++) {
    const u = deterministicSeed01(i, 1) * 2 - 1;
    const theta = deterministicSeed01(i, 2) * Math.PI * 2;
    const r = 5200 + Math.pow(deterministicSeed01(i, 3), 0.72) * 9200;
    const s = Math.sqrt(Math.max(0, 1 - u * u));

    bgPositions[i * 3] = r * s * Math.cos(theta);
    bgPositions[i * 3 + 1] = r * u * 0.88;
    bgPositions[i * 3 + 2] = r * s * Math.sin(theta);

    const tempPick = deterministicSeed01(i, 4);
    if (tempPick < 0.25) tmpColor.setHex(0xc4dcff);
    else if (tempPick < 0.65) tmpColor.setHex(0xf8fafc);
    else if (tempPick < 0.86) tmpColor.setHex(0xffe9ba);
    else tmpColor.setHex(0xfed7aa);

    bgColors[i * 3] = tmpColor.r;
    bgColors[i * 3 + 1] = tmpColor.g;
    bgColors[i * 3 + 2] = tmpColor.b;

    bgSizes[i] = 10 + Math.pow(deterministicSeed01(i, 5), 2.4) * 28;
    bgSeeds[i] = deterministicSeed01(i, 6) * 6.2831;
  }

  const bgStarGeom = new THREE.BufferGeometry();
  bgStarGeom.setAttribute('position', new THREE.BufferAttribute(bgPositions, 3));
  bgStarGeom.setAttribute('aColor', new THREE.BufferAttribute(bgColors, 3));
  bgStarGeom.setAttribute('aSize', new THREE.BufferAttribute(bgSizes, 1));
  bgStarGeom.setAttribute('aSeed', new THREE.BufferAttribute(bgSeeds, 1));
  disposableGeometries.push(bgStarGeom);

  const bgStarMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uReducedMotion: { value: 0 },
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aSeed;
      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uReducedMotion;
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vColor = aColor;
        float twinkle = 0.78 + 0.22 * sin(uTime * (0.9 + fract(aSeed) * 1.4) + aSeed * 5.0) * (1.0 - uReducedMotion);
        vAlpha = twinkle;
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        float dist = max(120.0, -mvPos.z);
        gl_PointSize = clamp((aSize * uPixelRatio * 420.0) / dist, 1.2, 5.5);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;
        float core = exp(-d * d * 32.0);
        float halo = exp(-d * d * 8.5) * 0.42;
        float a = (core + halo) * vAlpha;
        gl_FragColor = vec4(vColor * (1.0 + core * 0.4), clamp(a, 0.0, 0.96));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  disposableMaterials.push(bgStarMat);

  const bgStars = new THREE.Points(bgStarGeom, bgStarMat);
  bgStars.frustumCulled = false;
  bgStars.renderOrder = -8;
  scene.add(bgStars);

  // ── 3. Camera-Wrapped 3D Interstellar Parallax Star-Dust & Flight Warp Field ──
  // Modulo-wraps 620 3D dust motes continuously inside a 1,700-unit cube around `cameraPosition`
  // so flying across space streams luminous 3D motes right past Odie's wings!
  const dustCount = isSoftwareGl ? 360 : 680;
  const dustSeedsPos = new Float32Array(dustCount * 3);
  const dustColors = new Float32Array(dustCount * 3);
  const dustSizes = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i++) {
    dustSeedsPos[i * 3] = (deterministicSeed01(i, 91) - 0.5) * 1700;
    dustSeedsPos[i * 3 + 1] = (deterministicSeed01(i, 92) - 0.5) * 1700;
    dustSeedsPos[i * 3 + 2] = (deterministicSeed01(i, 93) - 0.5) * 1700;

    const cPick = deterministicSeed01(i, 94);
    if (cPick < 0.4) tmpColor.setHex(0xdbeafe);
    else if (cPick < 0.75) tmpColor.setHex(0xfef3c7);
    else tmpColor.setHex(0x99f6e4);

    dustColors[i * 3] = tmpColor.r;
    dustColors[i * 3 + 1] = tmpColor.g;
    dustColors[i * 3 + 2] = tmpColor.b;
    dustSizes[i] = 4.5 + deterministicSeed01(i, 95) * 7.5;
  }

  const dustGeom = new THREE.BufferGeometry();
  dustGeom.setAttribute('position', new THREE.BufferAttribute(dustSeedsPos, 3));
  dustGeom.setAttribute('aColor', new THREE.BufferAttribute(dustColors, 3));
  dustGeom.setAttribute('aSize', new THREE.BufferAttribute(dustSizes, 1));
  disposableGeometries.push(dustGeom);

  const dustMat = new THREE.ShaderMaterial({
    uniforms: {
      uPixelRatio: { value: renderer.getPixelRatio() },
      uWarpBoost: { value: 0 },
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aSize;
      uniform float uPixelRatio;
      uniform float uWarpBoost;
      varying vec3 vColor;
      varying float vFade;

      void main() {
        vec3 boxSpan = vec3(1700.0);
        vec3 halfSpan = boxSpan * 0.5;
        vec3 localWrapped = mod(position - cameraPosition + halfSpan, boxSpan) - halfSpan;
        vec3 worldPos = cameraPosition + localWrapped;

        float dist = length(localWrapped);
        // Fade smoothly near outer cube boundary & very close to lens so motes never pop!
        float outerFade = 1.0 - smoothstep(560.0, 840.0, dist);
        float nearFade = smoothstep(26.0, 95.0, dist);
        vFade = outerFade * nearFade * (0.24 + uWarpBoost * 0.68);
        vColor = aColor;

        vec4 mvPos = viewMatrix * vec4(worldPos, 1.0);
        float mvDist = max(24.0, -mvPos.z);
        gl_PointSize = clamp((aSize * (1.0 + uWarpBoost * 0.65) * uPixelRatio * 95.0) / mvDist, 1.0, 7.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vFade;

      void main() {
        if (vFade <= 0.01) discard;
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;
        float glow = exp(-d * d * 18.0);
        gl_FragColor = vec4(vColor, clamp(glow * vFade, 0.0, 0.88));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  disposableMaterials.push(dustMat);

  const warpDustPoints = new THREE.Points(dustGeom, dustMat);
  warpDustPoints.frustumCulled = false;
  warpDustPoints.renderOrder = 6;
  scene.add(warpDustPoints);

  // ── 4. Layer-1 Raycast Proxies Container ───────────────────────────────────
  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);
  const interactableProxies: THREE.Object3D[] = [];
  const proxyInvisibleMat = new THREE.MeshBasicMaterial({
    visible: false,
  });
  disposableMaterials.push(proxyInvisibleMat);

  // ── 5. 8 Composite 3D Subject Suns + Planetary Ecliptic Orbital Path Rings ──
  const sunSphereGeom = new THREE.SphereGeometry(1, isSoftwareGl ? 24 : 36, isSoftwareGl ? 18 : 26);
  const sunChromoGeom = new THREE.SphereGeometry(1.24, isSoftwareGl ? 20 : 28, isSoftwareGl ? 16 : 20);
  const sunCoronaPlaneGeom = new THREE.PlaneGeometry(1, 1);
  const proxySphereGeom = new THREE.SphereGeometry(1, 12, 10);
  disposableGeometries.push(
    sunSphereGeom,
    sunChromoGeom,
    sunCoronaPlaneGeom,
    proxySphereGeom
  );

  const sunVisuals: SunVisualEntry[] = [];
  const sunVisualById = new Map<SubjectId, SunVisualEntry>();

  for (let sIdx = 0; sIdx < layout.clusters.length; sIdx++) {
    const sun = layout.clusters[sIdx];
    const sunGroup = new THREE.Group();
    sunGroup.position.set(sun.position.x, sun.position.y, sun.position.z);
    scene.add(sunGroup);

    const accentCol = new THREE.Color(sun.accentHex);
    const coronaCol = new THREE.Color(sun.coronaHex);

    // Part 1: Animated Stellar Photosphere Sphere (roiling plasma granulation + solar limb darkening)
    const photosphereMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: sIdx * 3.71 },
        uAccentColor: { value: accentCol },
        uCoronaColor: { value: coronaCol },
        uReducedMotion: { value: 0 },
      },
      vertexShader: `
        varying vec3 vLocalPos;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;

        void main() {
          vLocalPos = normalize(position);
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uSeed;
        uniform vec3 uAccentColor;
        uniform vec3 uCoronaColor;
        uniform float uReducedMotion;

        varying vec3 vLocalPos;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;

        float hash31(vec3 p) {
          return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
        }

        float plasmaNoise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float n000 = hash31(i);
          float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
          float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
          float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
          float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
          float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
          float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
          float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
          float nx00 = mix(n000, n100, f.x);
          float nx10 = mix(n010, n110, f.x);
          float nx01 = mix(n001, n101, f.x);
          float nx11 = mix(n011, n111, f.x);
          float nxy0 = mix(nx00, nx10, f.y);
          float nxy1 = mix(nx01, nx11, f.y);
          return mix(nxy0, nxy1, f.z);
        }

        void main() {
          float t = uTime * (1.0 - uReducedMotion) * 0.28;
          vec3 p1 = vLocalPos * 5.5 + vec3(t, -t * 0.7, uSeed);
          vec3 p2 = vLocalPos * 12.5 - vec3(t * 1.3, uSeed, t * 0.9);
          float gran = plasmaNoise(p1) * 0.62 + plasmaNoise(p2) * 0.38;

          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float ndotv = clamp(dot(normalize(vWorldNormal), viewDir), 0.0, 1.0);
          float limb = pow(ndotv, 0.52);

          vec3 whiteHot = vec3(1.0, 0.99, 0.95);
          vec3 midPlasma = mix(uAccentColor, uCoronaColor, 0.58);
          vec3 col = mix(uAccentColor * 0.88, midPlasma, limb);
          col = mix(col, whiteHot, clamp(limb * 0.65 + gran * 0.52 - 0.16, 0.0, 1.0));
          // Bright faculae near solar limb
          float faculae = smoothstep(0.62, 0.88, gran) * (1.0 - limb) * 0.85;
          col += uCoronaColor * faculae;

          gl_FragColor = vec4(col * 1.24, 1.0);
        }
      `,
    });
    disposableMaterials.push(photosphereMat);

    const photosphereMesh = new THREE.Mesh(sunSphereGeom, photosphereMat);
    photosphereMesh.scale.setScalar(sun.sunRadius);
    photosphereMesh.renderOrder = 2;
    sunGroup.add(photosphereMesh);

    // Part 2: Additive Volumetric Chromosphere Rim Shell
    const chromosphereMat = new THREE.ShaderMaterial({
      uniforms: {
        uAccentColor: { value: accentCol },
        uCoronaColor: { value: coronaCol },
        uBoost: { value: 0 },
      },
      vertexShader: `
        varying vec3 vNormalWorld;
        varying vec3 vWorldPos;
        void main() {
          vNormalWorld = normalize(mat3(modelMatrix) * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uAccentColor;
        uniform vec3 uCoronaColor;
        uniform float uBoost;
        varying vec3 vNormalWorld;
        varying vec3 vWorldPos;
        void main() {
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float fres = 1.0 - abs(dot(vNormalWorld, viewDir));
          float glow = pow(clamp(fres, 0.0, 1.0), 2.4);
          vec3 col = mix(uAccentColor, uCoronaColor, 0.45) * (1.15 + uBoost * 0.45);
          gl_FragColor = vec4(col, clamp(glow * 0.78, 0.0, 0.92));
        }
      `,
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    disposableMaterials.push(chromosphereMat);

    const chromosphereMesh = new THREE.Mesh(sunChromoGeom, chromosphereMat);
    chromosphereMesh.scale.setScalar(sun.sunRadius);
    chromosphereMesh.renderOrder = 3;
    sunGroup.add(chromosphereMesh);

    // Part 3: JWST 6-Spike Stellar Corona & Prominence Glow Billboard
    const coronaMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uAccentColor: { value: accentCol },
        uCoronaColor: { value: coronaCol },
        uFocusBoost: { value: 0 },
        uReducedMotion: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uAccentColor;
        uniform vec3 uCoronaColor;
        uniform float uFocusBoost;
        uniform float uReducedMotion;
        varying vec2 vUv;

        void main() {
          vec2 p = (vUv - vec2(0.5)) * 2.0;
          float r = length(p);
          if (r > 1.0) discard;

          float ang = atan(p.y, p.x);
          float anim = uTime * (1.0 - uReducedMotion) * 0.35;

          float radialGlow = exp(-r * 3.8) * 0.85 + exp(-r * 9.5) * 0.75;
          // 6-point delicate JWST stellar diffraction rays
          float spike6 = pow(abs(cos(ang * 3.0 + 0.26)), 26.0) * exp(-r * 2.45) * 0.52;
          float spikeCross = pow(abs(cos(ang * 2.0)), 38.0) * exp(-r * 3.1) * 0.28;
          float streamer = (0.5 + 0.5 * sin(ang * 7.0 - anim)) * exp(-r * 4.6) * 0.16;

          float edgeMask = 1.0 - smoothstep(0.75, 1.0, r);
          float intensity = (radialGlow + spike6 + spikeCross + streamer) * edgeMask * (1.0 + uFocusBoost * 0.42);
          if (intensity < 0.004) discard;

          vec3 col = mix(uAccentColor, uCoronaColor, clamp(0.35 + exp(-r * 5.0) * 0.65, 0.0, 1.0));
          col = mix(col, vec3(1.0, 0.99, 0.95), clamp(exp(-r * 10.0), 0.0, 0.85));
          gl_FragColor = vec4(col, clamp(intensity, 0.0, 0.95));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    disposableMaterials.push(coronaMat);

    const coronaMesh = new THREE.Mesh(sunCoronaPlaneGeom, coronaMat);
    coronaMesh.scale.setScalar(sun.sunRadius * 10.5);
    coronaMesh.renderOrder = 2;
    sunGroup.add(coronaMesh);

    // Part 4: Inclined 3D Planetary Ecliptic Orbital Path Rings around this Subject Sun
    const orbitRingPositions: number[] = [];
    const ringSegs = 84;
    for (const gid of sun.galaxyIds) {
      const planet = layout.galaxyById[gid];
      if (!planet) continue;
      for (let k = 0; k < ringSegs; k++) {
        const a0 = (k / ringSegs) * Math.PI * 2;
        const a1 = ((k + 1) / ringSegs) * Math.PI * 2;
        const r = planet.orbitRadius;
        orbitRingPositions.push(
          (sun.eclipticU.x * Math.cos(a0) + sun.eclipticV.x * Math.sin(a0)) * r,
          (sun.eclipticU.y * Math.cos(a0) + sun.eclipticV.y * Math.sin(a0)) * r,
          (sun.eclipticU.z * Math.cos(a0) + sun.eclipticV.z * Math.sin(a0)) * r,
          (sun.eclipticU.x * Math.cos(a1) + sun.eclipticV.x * Math.sin(a1)) * r,
          (sun.eclipticU.y * Math.cos(a1) + sun.eclipticV.y * Math.sin(a1)) * r,
          (sun.eclipticU.z * Math.cos(a1) + sun.eclipticV.z * Math.sin(a1)) * r
        );
      }
    }
    const orbitRingsGeom = new THREE.BufferGeometry();
    orbitRingsGeom.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(orbitRingPositions, 3)
    );
    disposableGeometries.push(orbitRingsGeom);

    const orbitRingsMat = new THREE.LineBasicMaterial({
      color: accentCol,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    disposableMaterials.push(orbitRingsMat);

    const orbitRingsLines = new THREE.LineSegments(orbitRingsGeom, orbitRingsMat);
    orbitRingsLines.renderOrder = 1;
    sunGroup.add(orbitRingsLines);

    // Part 5: Layer-1 Raycast Proxy Sphere for Subject Sun
    const sunProxy = new THREE.Mesh(proxySphereGeom, proxyInvisibleMat);
    sunProxy.scale.setScalar(sun.sunRadius * 2.45);
    sunProxy.layers.set(1);
    sunProxy.userData.hit = {
      kind: 'cluster',
      subjectId: sun.subjectId,
      worldPoint: { ...sun.position },
    } satisfies CosmicRaycastHit;
    sunGroup.add(sunProxy);
    interactableProxies.push(sunProxy);

    const entry: SunVisualEntry = {
      subjectId: sun.subjectId,
      sunNode: sun,
      group: sunGroup,
      photosphereMat,
      chromosphereMat,
      coronaMesh,
      coronaMat,
      orbitRingsMat,
      currentFocusBoost: 0,
    };
    sunVisuals.push(entry);
    sunVisualById.set(sun.subjectId, entry);
  }

  // ── 6. 60 Composite 3D Subtopic Planets (Sun-Lit Surface + Fresnel Limb + Rings) ──
  const archetypeTextures = {} as Record<PlanetArchetypeKind, THREE.CanvasTexture>;
  const archetypeKeys: PlanetArchetypeKind[] = [
    'oceanic-cloud',
    'ringed-giant',
    'bioluminescent-terra',
    'crystalline-ice',
    'amber-volcanic',
    'banded-aurora',
  ];
  for (const key of archetypeKeys) {
    const tex = createPlanetArchetypeTexture(key, maxAnisotropy);
    archetypeTextures[key] = tex;
    disposableTextures.push(tex);
  }

  const planetSphereGeom = new THREE.SphereGeometry(
    1,
    isSoftwareGl ? 24 : 36,
    isSoftwareGl ? 18 : 26
  );
  const planetAtmoGeom = new THREE.SphereGeometry(
    1.135,
    isSoftwareGl ? 20 : 28,
    isSoftwareGl ? 14 : 20
  );
  const planetRingGeom = new THREE.RingGeometry(1.36, 2.32, isSoftwareGl ? 40 : 64, 1);
  const planetBeaconGeom = new THREE.PlaneGeometry(1, 1);
  disposableGeometries.push(
    planetSphereGeom,
    planetAtmoGeom,
    planetRingGeom,
    planetBeaconGeom
  );

  const planetVisuals: PlanetVisualEntry[] = [];
  const planetVisualById = new Map<string, PlanetVisualEntry>();
  const upY = new THREE.Vector3(0, 1, 0);

  for (let pIdx = 0; pIdx < layout.galaxies.length; pIdx++) {
    const planet = layout.galaxies[pIdx];
    const planetGroup = new THREE.Group();
    planetGroup.position.set(
      planet.position.x,
      planet.position.y,
      planet.position.z
    );
    scene.add(planetGroup);

    const accentCol = new THREE.Color(planet.accentHex);
    const secondaryCol = new THREE.Color(planet.secondaryHex);
    const sunDirVec = new THREE.Vector3(
      planet.sunDirection.x,
      planet.sunDirection.y,
      planet.sunDirection.z
    ).normalize();

    // Tilted spin sub-group aligned with `planet.discNormal`
    const tiltedBodyGroup = new THREE.Group();
    const axisTarget = new THREE.Vector3(
      planet.discNormal.x,
      planet.discNormal.y,
      planet.discNormal.z
    ).normalize();
    tiltedBodyGroup.quaternion.setFromUnitVectors(upY, axisTarget);
    planetGroup.add(tiltedBodyGroup);

    // Part 1: Directional Sun-Lit Planetary Sphere with Rayleigh Terminator & Night Glow
    const spinSpeed = 0.012 + (pIdx % 5) * 0.003;
    const surfaceMat = new THREE.ShaderMaterial({
      uniforms: {
        uAlbedoMap: { value: archetypeTextures[planet.planetArchetype] },
        uSunDir: { value: sunDirVec },
        uAccentColor: { value: accentCol },
        uSecondaryColor: { value: secondaryCol },
        uTime: { value: 0 },
        uSpinSpeed: { value: spinSpeed },
        uOpacity: { value: 1.0 },
        uReducedMotion: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;

        void main() {
          vUv = uv;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform sampler2D uAlbedoMap;
        uniform vec3 uSunDir;
        uniform vec3 uAccentColor;
        uniform vec3 uSecondaryColor;
        uniform float uTime;
        uniform float uSpinSpeed;
        uniform float uOpacity;
        uniform float uReducedMotion;

        varying vec2 vUv;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;

        void main() {
          if (uOpacity <= 0.01) discard;

          float lonShift = uTime * uSpinSpeed * (1.0 - uReducedMotion);
          vec2 spunUv = vec2(fract(vUv.x + lonShift), vUv.y);
          vec3 texCol = texture2D(uAlbedoMap, spunUv).rgb;
          // Harmonize planetary surface gently with its home Star System's spectral signature
          vec3 albedo = mix(texCol, texCol * (0.65 + uAccentColor * 0.75), 0.34);

          vec3 N = normalize(vWorldNormal);
          vec3 L = normalize(uSunDir);
          vec3 V = normalize(cameraPosition - vWorldPos);

          float ndotl = dot(N, L);
          float dayDiffuse = smoothstep(-0.08, 0.85, ndotl);
          // Warm golden-copper Rayleigh scattering band right along the twilight terminator
          float terminator = exp(-pow((ndotl - 0.02) * 5.2, 2.0)) * 0.42;

          // Subtle specular solar reflection across oceans / ice / upper cloud decks
          vec3 H = normalize(L + V);
          float spec = pow(max(0.0, dot(N, H)), 28.0) * smoothstep(0.0, 0.35, ndotl) * 0.28;

          // Surface Fresnel atmospheric haze near planetary horizon
          float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 3.0);
          float sunLitLimb = smoothstep(-0.32, 0.55, ndotl);

          // Gentle dark-side ambient + subtle bioluminescent / auroral night detail so sphere silhouette always reads against void
          float nightSide = 1.0 - smoothstep(-0.25, 0.15, ndotl);
          float nightFeatures = smoothstep(0.56, 0.86, dot(texCol, vec3(0.333))) * nightSide * 0.14;

          vec3 litColor =
            albedo * (0.075 + dayDiffuse * 1.16) +
            mix(uSecondaryColor, vec3(1.0, 0.72, 0.42), 0.45) * terminator * 0.55 +
            uAccentColor * (fresnel * (0.18 + 0.62 * sunLitLimb) + nightFeatures) +
            vec3(1.0, 0.96, 0.88) * spec;

          gl_FragColor = vec4(litColor, uOpacity);
        }
      `,
      transparent: true,
      depthWrite: true,
    });
    disposableMaterials.push(surfaceMat);

    const sphereMesh = new THREE.Mesh(planetSphereGeom, surfaceMat);
    sphereMesh.scale.setScalar(planet.planetRadius);
    sphereMesh.renderOrder = 2;
    tiltedBodyGroup.add(sphereMesh);

    // Part 2: Sun-Weighted Fresnel Atmospheric Limb Halo Shell
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: {
        uSunDir: { value: sunDirVec },
        uAccentColor: { value: accentCol },
        uBoost: { value: 0 },
        uOpacity: { value: 1.0 },
      },
      vertexShader: `
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;
        void main() {
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uSunDir;
        uniform vec3 uAccentColor;
        uniform float uBoost;
        uniform float uOpacity;
        varying vec3 vWorldNormal;
        varying vec3 vWorldPos;

        void main() {
          if (uOpacity <= 0.01) discard;
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          float fres = pow(clamp(1.0 - abs(dot(N, V)), 0.0, 1.0), 2.5);
          float sunWeight = 0.22 + 0.78 * smoothstep(-0.38, 0.68, dot(-N, normalize(uSunDir)));
          vec3 atmoCol = mix(uAccentColor, vec3(0.88, 0.96, 1.0), 0.34);
          float a = fres * sunWeight * (0.68 + uBoost * 0.42) * uOpacity;
          gl_FragColor = vec4(atmoCol * 1.15, clamp(a, 0.0, 0.90));
        }
      `,
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    disposableMaterials.push(atmoMat);

    const atmoMesh = new THREE.Mesh(planetAtmoGeom, atmoMat);
    atmoMesh.scale.setScalar(planet.planetRadius);
    atmoMesh.renderOrder = 3;
    tiltedBodyGroup.add(atmoMesh);

    // Part 3: Optional Translucent Cassini-Banded Planetary Ring System
    let ringMat: THREE.ShaderMaterial | null = null;
    if (planet.hasRings) {
      ringMat = new THREE.ShaderMaterial({
        uniforms: {
          uAccentColor: { value: accentCol },
          uSecondaryColor: { value: secondaryCol },
          uSunDir: { value: sunDirVec },
          uPlanetCenter: { value: new THREE.Vector3(planet.position.x, planet.position.y, planet.position.z) },
          uPlanetRadius: { value: planet.planetRadius },
          uOpacity: { value: 1.0 },
        },
        vertexShader: `
          varying vec3 vLocalPos;
          varying vec3 vWorldPos;
          void main() {
            vLocalPos = position;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: `
          uniform vec3 uAccentColor;
          uniform vec3 uSecondaryColor;
          uniform vec3 uSunDir;
          uniform vec3 uPlanetCenter;
          uniform float uPlanetRadius;
          uniform float uOpacity;
          varying vec3 vLocalPos;
          varying vec3 vWorldPos;

          void main() {
            if (uOpacity <= 0.01) discard;
            float r = length(vLocalPos.xy);
            float normR = clamp((r - 1.36) / (2.32 - 1.36), 0.0, 1.0);

            // Concentric ice/dust ringlets + distinct Cassini gap around normR ~ 0.58
            float bands = 0.58 + 0.42 * sin(normR * 46.0) * cos(normR * 19.0);
            float cassiniGap = 1.0 - 0.78 * exp(-pow((normR - 0.58) * 18.0, 2.0));
            float edgeSoft = smoothstep(0.0, 0.12, normR) * (1.0 - smoothstep(0.86, 1.0, normR));

            // Antisolar shadow cast by the planet sphere onto the back of the ring!
            vec3 rel = vWorldPos - uPlanetCenter;
            vec3 L = normalize(uSunDir);
            float alongSun = dot(rel, L);
            vec3 perp = rel - L * alongSun;
            float shadow = alongSun < 0.0
              ? smoothstep(uPlanetRadius * 0.86, uPlanetRadius * 1.08, length(perp))
              : 1.0;

            vec3 ringCol = mix(vec3(0.92, 0.89, 0.83), mix(uAccentColor, uSecondaryColor, normR), 0.42);
            ringCol *= (0.20 + 0.85 * shadow);

            float alpha = bands * cassiniGap * edgeSoft * 0.56 * uOpacity;
            if (alpha < 0.01) discard;
            gl_FragColor = vec4(ringCol, alpha);
          }
        `,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      disposableMaterials.push(ringMat);

      const ringMesh = new THREE.Mesh(planetRingGeom, ringMat);
      ringMesh.rotation.x = Math.PI * 0.5;
      ringMesh.scale.setScalar(planet.planetRadius);
      ringMesh.renderOrder = 3;
      tiltedBodyGroup.add(ringMesh);
    }

    // Part 4: Distant Star-Chart Beacon Sheen & Gossamer Resonance Sheath Billboard
    const beaconMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uAccentColor: { value: accentCol },
        uSecondaryColor: { value: secondaryCol },
        uSheathSurge: { value: 0 },
        uCousinFlare: { value: 0 },
        uDistantVisibility: { value: 1 },
        uReducedMotion: { value: 0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uAccentColor;
        uniform vec3 uSecondaryColor;
        uniform float uSheathSurge;
        uniform float uCousinFlare;
        uniform float uDistantVisibility;
        uniform float uReducedMotion;
        varying vec2 vUv;

        void main() {
          vec2 p = (vUv - vec2(0.5)) * 2.0;
          float r = length(p);
          if (r > 1.0) discard;

          float activeGlow = max(uSheathSurge, uCousinFlare * 0.9);
          float baseHalo = exp(-r * 5.2) * 0.34 * uDistantVisibility;

          float ang = atan(p.y, p.x);
          float anim = uTime * (1.0 - uReducedMotion);
          float ringWave = exp(-pow((r - 0.52) * 6.5, 2.0)) * (0.65 + 0.35 * sin(ang * 5.0 - anim * 2.1));
          float surge = (ringWave * 0.55 + exp(-r * 3.4) * 0.45) * activeGlow;

          float edge = 1.0 - smoothstep(0.76, 1.0, r);
          float alpha = (baseHalo + surge) * edge;
          if (alpha < 0.005) discard;

          vec3 col = mix(uAccentColor, uSecondaryColor, 0.35);
          col = mix(col, vec3(1.0, 0.96, 0.86), clamp(uCousinFlare * 0.45 + exp(-r * 7.0) * 0.35, 0.0, 0.85));
          gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.88));
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    disposableMaterials.push(beaconMat);

    const beaconMesh = new THREE.Mesh(planetBeaconGeom, beaconMat);
    beaconMesh.scale.setScalar(planet.planetRadius * 5.2);
    beaconMesh.renderOrder = 2;
    planetGroup.add(beaconMesh);

    // Part 5: Layer-1 Raycast Proxy Sphere for Subtopic Planet
    const planetProxy = new THREE.Mesh(proxySphereGeom, proxyInvisibleMat);
    planetProxy.scale.setScalar(planet.planetRadius * 2.45);
    planetProxy.layers.set(1);
    planetProxy.userData.hit = {
      kind: 'galaxy',
      subjectId: planet.subjectId,
      galaxyId: planet.id,
      worldPoint: { ...planet.position },
    } satisfies CosmicRaycastHit;
    planetGroup.add(planetProxy);
    interactableProxies.push(planetProxy);

    const pEntry: PlanetVisualEntry = {
      id: planet.id,
      planetNode: planet,
      group: planetGroup,
      surfaceMat,
      atmoMat,
      ringMat,
      beaconMesh,
      beaconMat,
      currentHighlight: 0,
      currentCousinFlare: 0,
    };
    planetVisuals.push(pEntry);
    planetVisualById.set(planet.id, pEntry);
  }

  // ── 7. 424 Orbiting Moon-Glints (Crossfading into Hovering 3D Lesson Cards) ──
  const starCount = layout.stars.length;
  const moonPositions = new Float32Array(starCount * 3);
  const moonColors = new Float32Array(starCount * 3);
  const moonProgress = new Float32Array(starCount);
  const moonBloom = new Float32Array(starCount);
  const moonSeeds = new Float32Array(starCount);

  // Precompute local orthogonal moon orbital axes `(u, v)` around each planet's `discNormal`
  const planetMoonAxes = new Map<string, { u: Vec3; v: Vec3 }>();
  for (const pl of layout.galaxies) {
    let u = vec3Cross({ x: 0, y: 1, z: 0 }, pl.discNormal);
    if (vec3Length(u) < 1e-4) u = { x: 1, y: 0, z: 0 };
    u = vec3Normalize(u);
    const v = vec3Normalize(vec3Cross(pl.discNormal, u));
    planetMoonAxes.set(pl.id, { u, v });
  }

  for (let i = 0; i < starCount; i++) {
    const star = layout.stars[i];
    const homePlanet = layout.galaxyById[star.galaxyId];
    const axes = planetMoonAxes.get(star.galaxyId) ?? {
      u: { x: 1, y: 0, z: 0 },
      v: { x: 0, y: 0, z: 1 },
    };
    const ang = star.moonOrbitAngleRad;
    const r = star.moonOrbitRadius;
    const mx =
      homePlanet.position.x +
      (axes.u.x * Math.cos(ang) + axes.v.x * Math.sin(ang)) * r;
    const my =
      homePlanet.position.y +
      (axes.u.y * Math.cos(ang) + axes.v.y * Math.sin(ang)) * r;
    const mz =
      homePlanet.position.z +
      (axes.u.z * Math.cos(ang) + axes.v.z * Math.sin(ang)) * r;

    moonPositions[i * 3] = mx;
    moonPositions[i * 3 + 1] = my;
    moonPositions[i * 3 + 2] = mz;

    tmpColor.set(star.accentHex);
    moonColors[i * 3] = tmpColor.r;
    moonColors[i * 3 + 1] = tmpColor.g;
    moonColors[i * 3 + 2] = tmpColor.b;

    moonProgress[i] = initialProgress.completedLessons.has(star.id)
      ? 1.0
      : initialProgress.inProgressLessons.has(star.id)
      ? 0.55
      : 0.0;
    moonBloom[i] = 0.0;
    moonSeeds[i] = deterministicSeed01(i, 61) * 6.2831;
  }

  const moonGeom = new THREE.BufferGeometry();
  const moonPosAttr = new THREE.BufferAttribute(moonPositions, 3);
  const moonProgressAttr = new THREE.BufferAttribute(moonProgress, 1);
  const moonBloomAttr = new THREE.BufferAttribute(moonBloom, 1);
  moonGeom.setAttribute('position', moonPosAttr);
  moonGeom.setAttribute('aColor', new THREE.BufferAttribute(moonColors, 3));
  moonGeom.setAttribute('aProgress', moonProgressAttr);
  moonGeom.setAttribute('aBloom', moonBloomAttr);
  moonGeom.setAttribute('aSeed', new THREE.BufferAttribute(moonSeeds, 1));
  disposableGeometries.push(moonGeom);

  const moonMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: renderer.getPixelRatio() },
      uReducedMotion: { value: 0 },
    },
    vertexShader: `
      attribute vec3 aColor;
      attribute float aProgress;
      attribute float aBloom;
      attribute float aSeed;

      uniform float uTime;
      uniform float uPixelRatio;
      uniform float uReducedMotion;

      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        vec3 gold = vec3(0.98, 0.85, 0.52);
        vColor = mix(mix(aColor, vec3(1.0), 0.36), gold, aProgress * 0.72);

        float pulse = 0.82 + 0.18 * sin(uTime * 2.1 + aSeed * 3.0) * (1.0 - uReducedMotion);
        float nonTargetDim = aBloom < 0.0 ? clamp(1.0 + aBloom, 0.06, 1.0) : 1.0;
        float posBloom = max(0.0, aBloom);
        // Fade moon-glint down cleanly as the hovering 3D DOM Lesson Card takes over!
        float cardYield = 1.0 - posBloom * 0.88;
        vAlpha = pulse * cardYield * nonTargetDim;

        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        float dist = max(32.0, -mvPos.z);
        float baseSize = 11.5 + aProgress * 5.5;
        gl_PointSize = clamp((baseSize * uPixelRatio * 185.0) / dist, 1.6, 11.0);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vAlpha;

      void main() {
        if (vAlpha <= 0.015) discard;
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv);
        if (d > 0.5) discard;
        float core = exp(-d * d * 28.0);
        float halo = exp(-d * d * 7.5) * 0.45;
        float a = (core + halo) * vAlpha;
        gl_FragColor = vec4(vColor + vec3(core * 0.4), clamp(a, 0.0, 0.96));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  disposableMaterials.push(moonMat);

  const moonPoints = new THREE.Points(moonGeom, moonMat);
  moonPoints.frustumCulled = false;
  moonPoints.renderOrder = 4;
  scene.add(moonPoints);

  // ── 8. Two-Tier "Whisper Web + Living Surge" Gossamer Bridges ──────────────
  // Tier 1: Sun-to-Sun Interstellar Highways (whisper at 0.38 weight at rest, surge to 1.6 on focus/hover!)
  const clusterCurveInputs: RibbonCurveInput[] = layout.clusterStreams.map((st) => ({
    id: st.id,
    fromPos: st.fromPos,
    ctrlPos: st.ctrlPos,
    toPos: st.toPos,
    colorA: st.colorA,
    colorB: st.colorB,
    halfWidth: st.ribbonHalfWidth,
    pulseSpeed: st.pulseSpeedHz,
    baseWeight: 0.36,
  }));
  const clusterRibbonBundle = buildGossamerRibbonBundle(clusterCurveInputs, 32, 0.24);
  scene.add(clusterRibbonBundle.mesh);
  disposableGeometries.push(clusterRibbonBundle.mesh.geometry);
  disposableMaterials.push(clusterRibbonBundle.mesh.material);

  // Layer-1 Raycast Midpoint Proxies along Sun-to-Sun Highways
  for (const st of layout.clusterStreams) {
    for (const sampleT of [0.35, 0.5, 0.65]) {
      const pt = evalQuadraticBezier3D(st.fromPos, st.ctrlPos, st.toPos, sampleT);
      const streamProxy = new THREE.Mesh(proxySphereGeom, proxyInvisibleMat);
      streamProxy.position.set(pt.x, pt.y, pt.z);
      streamProxy.scale.setScalar(135);
      streamProxy.layers.set(1);
      streamProxy.userData.hit = {
        kind: 'stream',
        streamId: st.id,
        bridgeId: st.featuredBridgeId,
        subjectA: st.subjectA,
        subjectB: st.subjectB,
        worldPoint: pt,
      } satisfies CosmicRaycastHit;
      scene.add(streamProxy);
      interactableProxies.push(streamProxy);
    }
  }

  // Tier 2: Planet-to-Planet Gossamer Beams (hidden at rest -> 0.0, surging brightly to 1.55 only for active/hovered Planet!)
  const galaxyCurveInputs: RibbonCurveInput[] = layout.galaxyStreams.map((st) => ({
    id: st.id,
    fromPos: st.fromPos,
    ctrlPos: st.ctrlPos,
    toPos: st.toPos,
    colorA: st.colorA,
    colorB: st.colorB,
    halfWidth: st.ribbonHalfWidth,
    pulseSpeed: st.pulseSpeedHz,
    baseWeight: 0.0,
  }));
  const galaxyRibbonBundle = buildGossamerRibbonBundle(galaxyCurveInputs, 26, 0.54);
  scene.add(galaxyRibbonBundle.mesh);
  disposableGeometries.push(galaxyRibbonBundle.mesh.geometry);
  disposableMaterials.push(galaxyRibbonBundle.mesh.material);

  // ── 9. Dynamic High-Orbit Golden Sequence Thread & Card-to-Cousin Tethers ──
  let goldenSequenceBundle: GossamerRibbonBundle | null = null;
  let currentGoldenPlanetId: string | null = null;

  const rebuildGoldenSequencePathIfNeeded = (planetId: string | null) => {
    if (planetId === currentGoldenPlanetId) return;
    currentGoldenPlanetId = planetId;

    if (goldenSequenceBundle) {
      scene.remove(goldenSequenceBundle.mesh);
      goldenSequenceBundle.mesh.geometry.dispose();
      goldenSequenceBundle.mesh.material.dispose();
      goldenSequenceBundle = null;
    }

    if (!planetId || !layout.galaxyById[planetId]) return;
    const pl = layout.galaxyById[planetId];
    if (pl.goldenSequencePoints.length < 2) return;

    const seqCurves: RibbonCurveInput[] = [];
    for (let i = 0; i < pl.goldenSequencePoints.length - 1; i++) {
      const pA = pl.goldenSequencePoints[i];
      const pB = pl.goldenSequencePoints[i + 1];
      const mid = vec3Scale(vec3Add(pA, pB), 0.5);
      const ctrl = vec3Add(
        mid,
        vec3Add(vec3Scale(pl.galleryUp, 4.5), vec3Scale(pl.approachNormal, -3.5))
      );
      seqCurves.push({
        id: `golden-seq-${pl.id}-${i}`,
        fromPos: pA,
        ctrlPos: ctrl,
        toPos: pB,
        colorA: '#F3C979',
        colorB: '#FFE8B3',
        halfWidth: 2.2,
        pulseSpeed: 0.42,
        baseWeight: 1.15,
      });
    }

    goldenSequenceBundle = buildGossamerRibbonBundle(seqCurves, 16, 0.84);
    goldenSequenceBundle.mesh.renderOrder = 4;
    scene.add(goldenSequenceBundle.mesh);
  };

  let starTendrilBundle: GossamerRibbonBundle | null = null;
  let currentTendrilSignature = '';

  const rebuildCardTendrilsIfNeeded = (hl: CosmicWebglFrameHighlight) => {
    const tetheredSig = hl.tetheredCousinTargets?.length
      ? hl.tetheredCousinTargets
          .map(
            (t) =>
              `${t.bridgeId}:${t.isSelected ? 1 : 0}:${Math.round(t.homePos.x)},${Math.round(
                t.tetherPos.x
              )}`
          )
          .join(';')
      : '';
    const sig = `${hl.focusedStarId ?? ''}|${hl.activeBridgeId ?? ''}|${
      hl.pulledCousinStarId ?? ''
    }|${
      hl.pulledCousinWorldPos
        ? `${Math.round(hl.pulledCousinWorldPos.x)},${Math.round(
            hl.pulledCousinWorldPos.y
          )},${Math.round(hl.pulledCousinWorldPos.z)}`
        : ''
    }|${tetheredSig}`;

    if (sig === currentTendrilSignature) return;
    currentTendrilSignature = sig;

    if (starTendrilBundle) {
      scene.remove(starTendrilBundle.mesh);
      starTendrilBundle.mesh.geometry.dispose();
      starTendrilBundle.mesh.material.dispose();
      starTendrilBundle = null;
    }

    const curves: RibbonCurveInput[] = [];

    if (
      hl.tetheredCousinTargets &&
      hl.tetheredCousinTargets.length > 0 &&
      !hl.pulledCousinStarId
    ) {
      hl.tetheredCousinTargets.forEach((target, idx) => {
        // 1. Local glowing two-color strand from inspected Lesson Card -> tethered Angled 3D Cousin Card
        curves.push({
          id: `tether-local-${target.bridgeId}`,
          fromPos: target.homePos,
          ctrlPos: target.ctrlPos,
          toPos: target.tetherPos,
          colorA: target.colorA,
          colorB: target.colorB,
          halfWidth: target.isSelected ? 3.8 : 2.6,
          pulseSpeed: 0.68 + idx * 0.08,
          baseWeight: target.isSelected ? 1.55 : 1.15,
        });

        // 2. Skyward beacon beam shooting outward from the Cousin Card toward its distant home Subject Sun!
        const outMid = vec3Scale(vec3Add(target.tetherPos, target.outwardPos), 0.5);
        curves.push({
          id: `tether-skyward-${target.bridgeId}`,
          fromPos: target.tetherPos,
          ctrlPos: { x: outMid.x, y: outMid.y + 18, z: outMid.z },
          toPos: target.outwardPos,
          colorA: target.colorB,
          colorB: target.colorA,
          halfWidth: target.isSelected ? 2.4 : 1.6,
          pulseSpeed: 0.52 + idx * 0.06,
          baseWeight: target.isSelected ? 0.95 : 0.62,
        });
      });
    } else if (
      hl.pulledCousinStarId &&
      hl.pulledCousinWorldPos &&
      hl.focusedStarId &&
      layout.starById[hl.focusedStarId]
    ) {
      const fStar = layout.starById[hl.focusedStarId];
      const homeAnchorPos = hl.pulledHomeWorldPos ?? fStar.position;
      const cousinStar = layout.starById[hl.pulledCousinStarId];
      const homePl = layout.galaxyById[fStar.galaxyId];
      const mid = vec3Scale(vec3Add(homeAnchorPos, hl.pulledCousinWorldPos), 0.5);
      const upVec = homePl ? homePl.galleryUp : { x: 0, y: 1, z: 0 };
      curves.push({
        id: 'pulled-side-by-side-bridge',
        fromPos: homeAnchorPos,
        ctrlPos: vec3Add(mid, vec3Scale(upVec, -9)),
        toPos: hl.pulledCousinWorldPos,
        colorA: fStar.accentHex,
        colorB: cousinStar?.accentHex ?? '#F3C979',
        halfWidth: 4.4,
        pulseSpeed: 0.85,
        baseWeight: 1.65,
      });
    }

    if (curves.length === 0) return;
    starTendrilBundle = buildGossamerRibbonBundle(curves, 20, 0.92);
    starTendrilBundle.mesh.renderOrder = 5;
    scene.add(starTendrilBundle.mesh);
  };

  // Pre-warm shaders on hardware GPUs
  if (!isSoftwareGl) {
    try {
      renderer.compile(scene, camera);
    } catch {
      // Safe fallback
    }
  }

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
    pulledHomeWorldPos: null,
    pulledCousinWorldPos: null,
    inwardFlightProgress01: null,
    flightSpeed: 0,
    tetheredCousinTargets: [],
  };

  let scheduledRafId = 0;
  let scheduledTimeoutId = 0;
  let lastRenderSec = 0;

  const cancelScheduledFrame = () => {
    if (scheduledRafId) {
      cancelAnimationFrame(scheduledRafId);
      scheduledRafId = 0;
    }
    if (scheduledTimeoutId) {
      window.clearTimeout(scheduledTimeoutId);
      scheduledTimeoutId = 0;
    }
  };

  const scheduleNextFrame = (cb: (nowMs: number) => void) => {
    cancelScheduledFrame();
    if (!isSoftwareGl) {
      scheduledRafId = requestAnimationFrame(cb);
      return;
    }

    const gl = renderer.getContext() as WebGL2RenderingContext | WebGLRenderingContext;
    if (
      typeof WebGL2RenderingContext !== 'undefined' &&
      gl instanceof WebGL2RenderingContext
    ) {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          scheduledTimeoutId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          scheduledTimeoutId = window.setTimeout(() => {
            cb(typeof performance !== 'undefined' ? performance.now() : Date.now());
          }, 80);
        }
      };
      scheduledTimeoutId = window.setTimeout(poll, 5);
    } else {
      scheduledRafId = requestAnimationFrame(cb);
    }
  };

  const setRibbonBundleWeights = (
    bundle: GossamerRibbonBundle,
    specs: GossamerStreamSpec[],
    evalWeight: (st: GossamerStreamSpec) => number
  ) => {
    const arr = bundle.highlightAttr.array as Float32Array;
    let changed = false;
    for (const st of specs) {
      const span = bundle.streamIndexById.get(st.id);
      if (!span) continue;
      const w = evalWeight(st);
      if (Math.abs(arr[span.startVertex] - w) > 0.01) {
        arr.fill(w, span.startVertex, span.startVertex + span.vertexCount);
        changed = true;
      }
    }
    if (changed) {
      bundle.highlightAttr.needsUpdate = true;
    }
  };

  const _ndc = new THREE.Vector2();
  const onContextLost = (ev: Event) => {
    ev.preventDefault();
  };
  const onContextRestored = () => {};
  canvas.addEventListener('webglcontextlost', onContextLost, false);
  canvas.addEventListener('webglcontextrestored', onContextRestored, false);

  return {
    isSoftwareGl,

    resize(width: number, height: number) {
      if (disposed || width <= 0 || height <= 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    },

    syncProgress(overlay: GraphProgressOverlay) {
      if (disposed) return;
      const arr = moonProgressAttr.array as Float32Array;
      for (let i = 0; i < layout.stars.length; i++) {
        const starId = layout.stars[i].id;
        arr[i] = overlay.completedLessons.has(starId)
          ? 1.0
          : overlay.inProgressLessons.has(starId)
          ? 0.55
          : 0.0;
      }
      moonProgressAttr.needsUpdate = true;
    },

    syncHighlights(hl: CosmicWebglFrameHighlight) {
      if (disposed) return;
      currentHighlight = hl;

      const activePlanetId = hl.hoveredGalaxyId ?? hl.sheathGalaxyId ?? hl.focusedGalaxyId;
      const activePlanet = activePlanetId ? layout.galaxyById[activePlanetId] : null;
      const activeSubject =
        hl.hoveredSubjectId ?? activePlanet?.subjectId ?? hl.focusedSubjectId;

      // Two-Tier "Whisper Web + Living Surge":
      //   • Tier 1 Sun-to-Sun Highways: delicate 0.34 whisper at rest, surging up to 1.62 when connected!
      setRibbonBundleWeights(clusterRibbonBundle, layout.clusterStreams, (st) => {
        if (hl.hoveredStreamId === st.id) return 1.68;
        if (hl.activeBridgeId && st.bridgeIds.includes(hl.activeBridgeId)) {
          return activeSubject ? 1.48 : 0.78;
        }
        if (
          activeSubject &&
          (st.subjectA === activeSubject || st.subjectB === activeSubject)
        ) {
          return 1.32;
        }
        return activeSubject ? 0.16 : 0.36;
      });

      //   • Tier 2 Planet-to-Planet Gossamer Beams: hidden (0.0) at rest; unfurl brightly (1.55) only for active Planet!
      setRibbonBundleWeights(galaxyRibbonBundle, layout.galaxyStreams, (st) => {
        if (hl.hoveredStreamId === st.id) return 1.72;
        if (
          activePlanetId &&
          (st.galaxyA === activePlanetId || st.galaxyB === activePlanetId)
        ) {
          if (hl.activeBridgeId && st.bridgeIds.includes(hl.activeBridgeId)) {
            return 1.68;
          }
          return 1.36;
        }
        return 0.0;
      });

      rebuildCardTendrilsIfNeeded(hl);
    },

    renderFrame(
      cam: CosmicFlightCameraState,
      timeSec: number,
      reducedMotion: boolean
    ) {
      if (disposed) return;
      const dt = clamp(lastRenderSec > 0 ? timeSec - lastRenderSec : 0.016, 0.004, 0.1);
      lastRenderSec = timeSec;

      camera.position.set(cam.pos.x, cam.pos.y, cam.pos.z);
      camera.rotation.set(cam.pitch, cam.yaw, cam.bankRoll, 'YXZ');
      if (Math.abs(camera.fov - cam.fovDeg) > 0.05) {
        camera.fov = cam.fovDeg;
        camera.updateProjectionMatrix();
      }

      // Keep 360° sky dome centered on camera so space extends to infinity in every direction!
      skyDome.position.copy(camera.position);

      const rmVal = reducedMotion ? 1 : 0;
      const isCompact = camera.aspect < 0.85;
      const speed = currentHighlight.flightSpeed ?? 0;
      const warpBoost = reducedMotion ? 0 : clamp(speed / 580, 0, 1);
      dustMat.uniforms.uWarpBoost.value = damp(
        dustMat.uniforms.uWarpBoost.value,
        warpBoost,
        6.0,
        dt
      );

      // Update 8 Subject Suns (billboard corona + orbital ring visibility)
      const activeSubj =
        currentHighlight.hoveredSubjectId ?? currentHighlight.focusedSubjectId;
      for (let i = 0; i < sunVisuals.length; i++) {
        const sv = sunVisuals[i];
        const isTargetSun = activeSubj === sv.subjectId;
        sv.currentFocusBoost = damp(
          sv.currentFocusBoost,
          isTargetSun ? 1 : 0,
          6.5,
          dt
        );
        sv.photosphereMat.uniforms.uTime.value = timeSec;
        sv.photosphereMat.uniforms.uReducedMotion.value = rmVal;
        sv.chromosphereMat.uniforms.uBoost.value = sv.currentFocusBoost;
        sv.coronaMat.uniforms.uTime.value = timeSec;
        sv.coronaMat.uniforms.uFocusBoost.value = sv.currentFocusBoost;
        sv.coronaMat.uniforms.uReducedMotion.value = rmVal;
        sv.coronaMesh.quaternion.copy(camera.quaternion);

        const sunDist = vec3Distance(cam.pos, sv.sunNode.position);
        const nearSystem = 1 - smoothstep(1800, 4200, sunDist);
        sv.orbitRingsMat.opacity = clamp(
          0.11 + nearSystem * 0.20 + sv.currentFocusBoost * 0.14,
          0.08,
          0.42
        );
      }

      // Update 60 Orbiting Subtopic Planets
      const flaringSet = new Set(currentHighlight.flaringCousinGalaxyIds);
      let nearestPlanetDist = Infinity;
      let nearestPlanetId: string | null = null;

      for (let i = 0; i < planetVisuals.length; i++) {
        const pv = planetVisuals[i];
        const pDist = vec3Distance(cam.pos, pv.planetNode.position);
        if (pDist < nearestPlanetDist) {
          nearestPlanetDist = pDist;
          nearestPlanetId = pv.id;
        }

        const isSheathed =
          currentHighlight.sheathGalaxyId === pv.id ||
          currentHighlight.hoveredGalaxyId === pv.id ||
          currentHighlight.focusedGalaxyId === pv.id;
        const isFlaring = flaringSet.has(pv.id);

        pv.currentHighlight = damp(pv.currentHighlight, isSheathed ? 1 : 0, 7.5, dt);
        pv.currentCousinFlare = damp(
          pv.currentCousinFlare,
          isFlaring ? 1 : 0,
          6.5,
          dt
        );

        pv.surfaceMat.uniforms.uTime.value = timeSec;
        pv.surfaceMat.uniforms.uReducedMotion.value = rmVal;
        pv.atmoMat.uniforms.uBoost.value = Math.max(
          pv.currentHighlight * 0.65,
          pv.currentCousinFlare * 0.5
        );

        pv.beaconMesh.quaternion.copy(camera.quaternion);
        pv.beaconMat.uniforms.uTime.value = timeSec;
        pv.beaconMat.uniforms.uReducedMotion.value = rmVal;
        pv.beaconMat.uniforms.uSheathSurge.value = pv.currentHighlight;
        pv.beaconMat.uniforms.uCousinFlare.value = pv.currentCousinFlare;
        // Fade distant star-beacon sheen away once close enough (`< 900` units) so the crisp sunlit 3D sphere & Fresnel limb shine purely!
        pv.beaconMat.uniforms.uDistantVisibility.value = smoothstep(580, 1450, pDist);
      }

      // Animate 424 Orbiting Moon-Glints -> smoothly gliding to their High-Orbit Card Crescent slots as Odie approaches!
      const specificTargetPlanetId =
        currentHighlight.focusedGalaxyId ??
        (nearestPlanetDist < 880 ? nearestPlanetId : null);
      const nearestEntryProx = computeGalaxyEntryProximity(nearestPlanetDist, isCompact);

      const moonPosArr = moonPosAttr.array as Float32Array;
      const moonBloomArr = moonBloomAttr.array as Float32Array;
      let moonBloomDirty = false;
      let moonPosDirty = false;

      for (let i = 0; i < starCount; i++) {
        const star = layout.stars[i];
        const homePlanet = layout.galaxyById[star.galaxyId];
        const distToHomePlanet = vec3Distance(cam.pos, homePlanet.position);

        let nextBloom = 0;
        if (
          specificTargetPlanetId &&
          star.galaxyId !== specificTargetPlanetId &&
          nearestEntryProx > 0.25
        ) {
          nextBloom = -clamp(nearestEntryProx * 0.72, 0, 0.72);
        } else if (distToHomePlanet < 1050) {
          const distToCard = vec3Distance(cam.pos, star.position);
          nextBloom = computeStarMonolithBloom(distToCard, {
            distToHomeGalaxy: distToHomePlanet,
            isCompactViewport: isCompact,
            inwardFlightProgress01: currentHighlight.inwardFlightProgress01,
          });
        }

        if (Math.abs(moonBloomArr[i] - nextBloom) > 0.012) {
          moonBloomArr[i] = nextBloom;
          moonBloomDirty = true;
        }

        // Orbit moons gently around their planet when distant (or update transitioning moons)
        if (distToHomePlanet < 2900) {
          const axes = planetMoonAxes.get(star.galaxyId);
          if (axes) {
            const orbitSpeed = reducedMotion ? 0 : 0.22 + (star.indexInGalaxy % 3) * 0.06;
            const liveAngle = star.moonOrbitAngleRad + timeSec * orbitSpeed;
            const r = star.moonOrbitRadius;
            const moonWorld: Vec3 = {
              x:
                homePlanet.position.x +
                (axes.u.x * Math.cos(liveAngle) + axes.v.x * Math.sin(liveAngle)) * r,
              y:
                homePlanet.position.y +
                (axes.u.y * Math.cos(liveAngle) + axes.v.y * Math.sin(liveAngle)) * r,
              z:
                homePlanet.position.z +
                (axes.u.z * Math.cos(liveAngle) + axes.v.z * Math.sin(liveAngle)) * r,
            };
            const morphT = smoothstep(0, 1, Math.max(0, nextBloom));
            const blended =
              morphT > 0.002 ? lerpVec3(moonWorld, star.position, morphT) : moonWorld;

            moonPosArr[i * 3] = blended.x;
            moonPosArr[i * 3 + 1] = blended.y;
            moonPosArr[i * 3 + 2] = blended.z;
            moonPosDirty = true;
          }
        }
      }
      if (moonBloomDirty) moonBloomAttr.needsUpdate = true;
      if (moonPosDirty) moonPosAttr.needsUpdate = true;

      // High-Orbit Golden Sequence Thread appears inside the active Planet's orbit
      const desiredGoldenPlanet =
        nearestPlanetDist < (isCompact ? 820 : 760)
          ? (currentHighlight.focusedGalaxyId ?? nearestPlanetId)
          : null;
      rebuildGoldenSequencePathIfNeeded(desiredGoldenPlanet);

      const isComparing = Boolean(currentHighlight.pulledCousinStarId);
      const highOrbitFade = clamp(nearestEntryProx, 0, 1);

      clusterRibbonBundle.mesh.material.uniforms.uTime.value = timeSec;
      clusterRibbonBundle.mesh.material.uniforms.uReducedMotion.value = rmVal;
      clusterRibbonBundle.mesh.material.uniforms.uGlobalOpacity.value = isComparing
        ? 0.05
        : clamp(0.46 * (1 - highOrbitFade * 0.58), 0.10, 0.52);

      galaxyRibbonBundle.mesh.material.uniforms.uTime.value = timeSec;
      galaxyRibbonBundle.mesh.material.uniforms.uReducedMotion.value = rmVal;
      galaxyRibbonBundle.mesh.material.uniforms.uGlobalOpacity.value = isComparing
        ? 0.08
        : clamp(0.58 * (1 - highOrbitFade * 0.42), 0.14, 0.64);

      if (goldenSequenceBundle) {
        goldenSequenceBundle.mesh.material.uniforms.uTime.value = timeSec;
        goldenSequenceBundle.mesh.material.uniforms.uReducedMotion.value = rmVal;
        goldenSequenceBundle.mesh.material.uniforms.uGlobalOpacity.value = isComparing
          ? 0.18
          : clamp(highOrbitFade * 0.76, 0, 0.78);
      }

      if (starTendrilBundle) {
        starTendrilBundle.mesh.material.uniforms.uTime.value = timeSec;
        starTendrilBundle.mesh.material.uniforms.uReducedMotion.value = rmVal;
        starTendrilBundle.mesh.material.uniforms.uGlobalOpacity.value = 0.92;
      }

      bgStarMat.uniforms.uTime.value = timeSec;
      bgStarMat.uniforms.uReducedMotion.value = rmVal;
      moonMat.uniforms.uTime.value = timeSec;
      moonMat.uniforms.uReducedMotion.value = rmVal;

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

      // Prefer specific Planet or Gossamer Stream over broad Subject Sun proxy when closely aligned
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

      sunVisualById.clear();
      planetVisualById.clear();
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
