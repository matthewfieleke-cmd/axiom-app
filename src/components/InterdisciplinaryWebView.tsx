import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Columns2,
  Compass,
  ExternalLink,
  Sparkles,
  X,
} from 'lucide-react';
import { getSubjectById } from '../data/subjects';
import type { RectBox } from '../engine/birdFlightMath';
import {
  HOLD_NUDGE_ENGAGE_MS,
  HOLD_NUDGE_SLOP_PX,
  applyCosmicDepthThrust,
  applyCosmicLookDrag,
  computeClusterAnchorAlpha,
  computeClusterVantagePose,
  computeGalaxyAnchorAlpha,
  computeGalaxyVantagePose,
  computeHoveringCardPerspectiveScale,
  computeSideBySideComparisonPose,
  computeStarMonolithBloom,
  computeStarVantagePose,
  computeSuperclusterOverviewPose,
  computeTetheredCousinCardSlots,
  computeWorldRayFromScreenPoint,
  computeZeroGCardHoverPose,
  createCosmicFlightCamera,
  createOdieCosmicWingState,
  engageCosmicAutopilot,
  engageStrandRideAutopilot,
  evaluateCosmicContext,
  evaluateHoldNudgeThrottle,
  getCosmicUniverseLayout,
  lerpVec3,
  projectCosmicPointToScreen,
  resolveCosmicLayoutOrientation,
  resolveFlightReticleHeading,
  smoothstep,
  stepCosmicFlightCamera,
  stepOdieCosmicWings,
  vec3Add,
  vec3Distance,
  type CosmicScaleTier,
  type CosmicStarNode,
  type HoldNudgeInputState,
  type TetheredCousinCardSlot,
} from '../engine/cosmicUniverseMath';
import {
  createCosmicWebglStage,
  type CosmicWebglStageController,
  type TetheredCousinStrandTarget,
} from '../engine/cosmicWebglStage';
import {
  playCosmicStrandGlideAudio,
  playCousinResonanceChime,
  unlockFlightAudio,
} from '../engine/flightAudio';
import {
  computeGraphProgressOverlay,
  evalQuadraticBezier3D,
  resolveScreenLabelCollisions,
  type ConceptBridgeEdge,
  type ScreenLabelBox,
} from '../engine/interdisciplinaryGraph';
import type { OdieSpinObservation } from '../engine/odieCuriosity';
import { OdieCosmicWingCanvasController } from '../engine/odieCosmicWingRenderer';
import { resolveLessonPhenomenonPreview } from '../engine/phenomenonPreviews';
import { SpatialCardTactileController } from '../engine/spatialCardHaptics';
import {
  applyCardPointerDrag,
  beginCardGrab,
  createCardSpinBodyState,
  endCardGrab,
  getAngularSpeed,
  getFrontNormalZ,
  quatToCssMatrix3d,
  stepCardSpinPhysics,
  type CardSpinBodyState,
} from '../engine/spatialCardSpinPhysics';
import { clamp, lerp, type Vec3 } from '../engine/spatialRoomMath';
import type { SubjectId, UserProgress } from '../types/curriculum';
import {
  FlightSoundToggle,
  OdysseyMascot,
  OdysseyWordmark,
} from './OdysseyBrand';
import { PhenomenonPreviewCard } from './PhenomenonPreviewCard';
import { renderScientificText } from './Term';

export interface InterdisciplinaryWebViewProps {
  progress: UserProgress;
  initialSubjectId?: SubjectId | null;
  initialSubtopicId?: string | null;
  onSwitchToStandard: () => void;
  onOpenLesson: (lessonId: string, cardRect?: RectBox) => void;
  onOpenSubtopic: (subjectId: SubjectId, subtopicId: string) => void;
  perchEmpty?: boolean;
  soundMuted: boolean;
  onToggleSound: () => void;
}

interface CardGestureState {
  starId: string;
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  lastTs: number;
  isSpinDragging: boolean;
  wasFastAtGrab: boolean;
}

interface FloatingBridgeCalloutItem {
  id: string;
  bridge: ConceptBridgeEdge;
  fromPos: Vec3;
  ctrlPos: Vec3;
  toPos: Vec3;
  label: string;
  pairLabel: string;
  colorA: string;
  colorB: string;
}

export const InterdisciplinaryWebView: React.FC<InterdisciplinaryWebViewProps> = ({
  progress,
  initialSubjectId = null,
  initialSubtopicId = null,
  onSwitchToStandard,
  onOpenLesson,
  onOpenSubtopic,
  perchEmpty = false,
  soundMuted,
  onToggleSound,
}) => {
  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const isCompactMobile = viewport.w < 720;
  const viewportAspect = viewport.w / Math.max(1, viewport.h);
  const layoutOrientation = resolveCosmicLayoutOrientation(viewportAspect);

  // Unified 360° Galactic Observatory centered at (0, 0, 0)
  const layout = useMemo(
    () => getCosmicUniverseLayout(layoutOrientation),
    [layoutOrientation]
  );
  const graph = layout.graph;
  const progressOverlay = useMemo(
    () => computeGraphProgressOverlay(graph, progress),
    [graph, progress]
  );

  // Low-frequency semantic UI state (updated ONLY when discrete focus, close-card inspection, or cosmic tier changes)
  const [cosmicTier, setCosmicTier] = useState<CosmicScaleTier>(() =>
    initialSubtopicId ? 'galaxy' : initialSubjectId ? 'cluster' : 'supercluster'
  );
  const [focusedSubjectId, setFocusedSubjectId] = useState<SubjectId | null>(
    () =>
      initialSubtopicId && layout.galaxyById[initialSubtopicId]
        ? layout.galaxyById[initialSubtopicId].subjectId
        : initialSubjectId
  );
  const [focusedGalaxyId, setFocusedGalaxyId] = useState<string | null>(
    initialSubtopicId
  );
  const [focusedStarId, setFocusedStarId] = useState<string | null>(() => {
    if (initialSubtopicId && layout.galaxyById[initialSubtopicId]) {
      return layout.galaxyById[initialSubtopicId].starIds[0] ?? null;
    }
    return null;
  });
  const [isCloseCardInspection, setIsCloseCardInspection] = useState<boolean>(false);
  const [reticleGalaxyId, setReticleGalaxyId] = useState<string>(() =>
    initialSubtopicId && layout.galaxyById[initialSubtopicId]
      ? initialSubtopicId
      : layout.galaxies[0]?.id ?? ''
  );
  const [sheathGalaxyIdState, setSheathGalaxyIdState] = useState<string | null>(
    initialSubtopicId
  );
  const [selectedBridgeId, setSelectedBridgeId] = useState<string | null>(null);
  const [bridgeCycleIdx, setBridgeCycleIdx] = useState<number>(0);
  const [pulledCousinStarId, setPulledCousinStarId] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [mobileDockExpanded, setMobileDockExpanded] = useState<boolean>(false);
  const [hasExploredYet, setHasExploredYet] = useState<boolean>(false);
  const [isCameraInFlight, setIsCameraInFlight] = useState<boolean>(false);

  // Mounted pool of nearby hovering 3D Lesson Cards
  const [mountedStarIds, setMountedStarIds] = useState<string[]>(() => {
    if (initialSubtopicId && layout.galaxyById[initialSubtopicId]) {
      return [...layout.galaxyById[initialSubtopicId].starIds];
    }
    return [];
  });

  // DOM & Engine Refs (zero React re-renders inside the 60fps animation loop)
  const stageRef = useRef<HTMLDivElement | null>(null);
  const webglMountRef = useRef<HTMLDivElement | null>(null);
  const webglStageRef = useRef<CosmicWebglStageController | null>(null);
  const odieWingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const odieWingRendererRef = useRef<OdieCosmicWingCanvasController | null>(null);

  const clusterBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const galaxyBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const starCardBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const waypointBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const bridgeCalloutBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const reticleOverlayRef = useRef<HTMLDivElement | null>(null);

  // Hold + Nudge Touch-Vector Ring DOM refs (updated directly at 60fps without React re-renders)
  const holdRingContainerRef = useRef<HTMLDivElement | null>(null);
  const holdVectorLineRef = useRef<SVGLineElement | null>(null);
  const holdTipDotRef = useRef<SVGCircleElement | null>(null);
  const holdLabelRef = useRef<HTMLSpanElement | null>(null);

  const odieSpinObsRef = useRef<OdieSpinObservation | null>({
    active: false,
    cardNx: 0.5,
    cardNy: 0.5,
    angularSpeed: 0,
    spinPhaseRad: 0,
    overdrive: 0,
    grabNonce: 0,
    clashNonce: 0,
    overdriveNonce: 0,
    settleNonce: 0,
  });

  const cameraRef = useRef(
    createCosmicFlightCamera(layout, {
      initialSubjectId,
      initialSubtopicId,
      isCompactViewport:
        typeof window !== 'undefined' ? window.innerWidth < 720 : false,
      viewportAspect:
        typeof window !== 'undefined'
          ? window.innerWidth / Math.max(1, window.innerHeight)
          : 1440 / 900,
    })
  );
  const wingsRef = useRef(createOdieCosmicWingState());
  const spinBodiesRef = useRef<Map<string, CardSpinBodyState>>(new Map());
  const tactileRef = useRef<SpatialCardTactileController | null>(null);
  if (!tactileRef.current) {
    tactileRef.current = new SpatialCardTactileController();
  }
  if (!odieWingRendererRef.current) {
    odieWingRendererRef.current = new OdieCosmicWingCanvasController();
  }

  const pulledCousinAnimRef = useRef<{
    starId: string | null;
    homeStarId: string | null;
    progress: number;
    startWorldPos: Vec3 | null;
    targetSlotPos: Vec3 | null;
    currentWorldPos: Vec3 | null;
    homeStartPos: Vec3 | null;
    homeSlotPos: Vec3 | null;
    currentHomePos: Vec3 | null;
  }>({
    starId: null,
    homeStarId: null,
    progress: 0,
    startWorldPos: null,
    targetSlotPos: null,
    currentWorldPos: null,
    homeStartPos: null,
    homeSlotPos: null,
    currentHomePos: null,
  });

  const clearPulledCousinAnim = useCallback(() => {
    pulledCousinAnimRef.current = {
      starId: null,
      homeStarId: null,
      progress: 0,
      startWorldPos: null,
      targetSlotPos: null,
      currentWorldPos: null,
      homeStartPos: null,
      homeSlotPos: null,
      currentHomePos: null,
    };
  }, []);

  const keysRef = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    up: false,
    down: false,
    boost: false,
  });

  const hoverRef = useRef<{
    subjectId: SubjectId | null;
    galaxyId: string | null;
    streamId: string | null;
  }>({
    subjectId: null,
    galaxyId: null,
    streamId: null,
  });

  const holdNudgeStateRef = useRef<HoldNudgeInputState>({
    active: false,
    throttle: 0,
    steerNdcX: 0,
    steerNdcY: 0,
  });

  const skyDragRef = useRef({
    pointers: new Map<number, { x: number; y: number }>(),
    primaryId: null as number | null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    downTs: 0,
    lastTs: 0,
    isDragging: false,
    isHoldNudge: false,
    holdTimerId: null as number | null,
    pinchLastDist: 0,
  });

  const syncHoldRingVisual = useCallback(
    (
      visible: boolean,
      anchorX = 0,
      anchorY = 0,
      curX = 0,
      curY = 0,
      throttle = 0
    ) => {
      const ringEl = holdRingContainerRef.current;
      if (!ringEl) return;
      if (!visible) {
        ringEl.style.opacity = '0';
        return;
      }
      ringEl.style.opacity = '1';
      ringEl.style.transform = `translate3d(${anchorX.toFixed(1)}px, ${anchorY.toFixed(
        1
      )}px, 0) translate(-50%, -50%)`;

      const dx = clamp(curX - anchorX, -90, 90);
      const dy = clamp(curY - anchorY, -90, 90);
      if (holdVectorLineRef.current) {
        holdVectorLineRef.current.setAttribute('x2', (64 + dx * 0.55).toFixed(1));
        holdVectorLineRef.current.setAttribute('y2', (64 + dy * 0.55).toFixed(1));
      }
      if (holdTipDotRef.current) {
        holdTipDotRef.current.setAttribute('cx', (64 + dx * 0.55).toFixed(1));
        holdTipDotRef.current.setAttribute('cy', (64 + dy * 0.55).toFixed(1));
      }
      if (holdLabelRef.current) {
        const pct = Math.round(Math.abs(throttle) * 100);
        holdLabelRef.current.textContent =
          throttle < -0.05
            ? `Reverse · ${pct}%`
            : throttle > 0.72
              ? `Boost · ${pct}%`
              : throttle > 0.36
                ? `Cruise · ${pct}%`
                : 'Gentle Glide · Nudge ↑ faster';
      }
    },
    []
  );

  const clearHoldTimer = useCallback(() => {
    const d = skyDragRef.current;
    if (d.holdTimerId !== null) {
      window.clearTimeout(d.holdTimerId);
      d.holdTimerId = null;
    }
  }, []);

  const cardGestureRef = useRef<CardGestureState | null>(null);
  const suppressCardClickUntilRef = useRef<number>(0);

  // Sync viewport dimensions on resize (preserving active camera orientation & position!)
  useEffect(() => {
    const syncSize = () => {
      const el = stageRef.current;
      const w = el ? el.clientWidth : window.innerWidth;
      const h = el ? el.clientHeight : window.innerHeight;
      if (w > 0 && h > 0) {
        setViewport((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
        webglStageRef.current?.resize(w, h);
        const nextBaseFov = w < 720 ? 70 : 58;
        cameraRef.current.baseFovDeg = nextBaseFov;
        if (!cameraRef.current.autopilot) {
          cameraRef.current.fovDeg = nextBaseFov;
        }
      }
    };
    syncSize();
    window.addEventListener('resize', syncSize);
    return () => window.removeEventListener('resize', syncSize);
  }, []);

  // Auto-fade the quiet first-visit navigation whisper after 9 seconds or upon first flight action
  useEffect(() => {
    if (hasExploredYet) return;
    const timer = window.setTimeout(() => setHasExploredYet(true), 9000);
    return () => window.clearTimeout(timer);
  }, [hasExploredYet]);

  // Respond strictly to deep-linked initialSubjectId / initialSubtopicId prop updates
  const prevDeepLinkRef = useRef({
    subjectId: initialSubjectId ?? null,
    subtopicId: initialSubtopicId ?? null,
  });
  useEffect(() => {
    const prev = prevDeepLinkRef.current;
    const nextSubjectId = initialSubjectId ?? null;
    const nextSubtopicId = initialSubtopicId ?? null;
    if (prev.subjectId === nextSubjectId && prev.subtopicId === nextSubtopicId) {
      return;
    }
    prevDeepLinkRef.current = { subjectId: nextSubjectId, subtopicId: nextSubtopicId };

    const cam = cameraRef.current;
    if (nextSubtopicId && layout.galaxyById[nextSubtopicId]) {
      const planet = layout.galaxyById[nextSubtopicId];
      const pose = computeGalaxyVantagePose(planet, cam.yaw, isCompactMobile);
      setFocusedSubjectId(planet.subjectId);
      setFocusedGalaxyId(planet.id);
      setFocusedStarId(planet.starIds[0] ?? null);
      setIsCloseCardInspection(false);
      setPulledCousinStarId(null);
      engageCosmicAutopilot(cam, {
        kind: 'galaxy',
        endPos: pose.pos,
        lookTargetEnd: pose.lookAt,
        targetSubjectId: planet.subjectId,
        targetGalaxyId: planet.id,
        layout,
      });
    } else if (nextSubjectId && layout.clusterById[nextSubjectId]) {
      const sun = layout.clusterById[nextSubjectId];
      const pose = computeClusterVantagePose(sun, cam.yaw, isCompactMobile);
      setFocusedSubjectId(sun.subjectId);
      setFocusedGalaxyId(null);
      setFocusedStarId(null);
      setIsCloseCardInspection(false);
      setPulledCousinStarId(null);
      engageCosmicAutopilot(cam, {
        kind: 'cluster',
        endPos: pose.pos,
        lookTargetEnd: pose.lookAt,
        targetSubjectId: sun.subjectId,
        layout,
      });
    } else {
      const overview = computeSuperclusterOverviewPose(cam.yaw, viewportAspect);
      setFocusedSubjectId(null);
      setFocusedGalaxyId(null);
      setFocusedStarId(null);
      setIsCloseCardInspection(false);
      setPulledCousinStarId(null);
      setCosmicTier('supercluster');
      engageCosmicAutopilot(cam, {
        kind: 'overview',
        endPos: overview.pos,
        lookTargetEnd: overview.lookAt,
        layout,
      });
    }
  }, [initialSubjectId, initialSubtopicId, isCompactMobile, viewportAspect, layout]);

  // Contextual cross-disciplinary bridges for the explorer's current lesson / planet / sun neighborhood
  const contextualBridges = useMemo((): ConceptBridgeEdge[] => {
    if (isCloseCardInspection && focusedStarId && layout.starById[focusedStarId]) {
      const star = layout.starById[focusedStarId];
      const list = star.bridgeIds
        .map((id) => graph.bridgeById[id])
        .filter((b): b is ConceptBridgeEdge => Boolean(b));
      if (list.length > 0) return list;
    }
    if (focusedGalaxyId) {
      const list = graph.bridges.filter(
        (b) =>
          b.sourceSubtopicId === focusedGalaxyId ||
          b.targetSubtopicId === focusedGalaxyId
      );
      if (list.length > 0) return list;
    }
    if (sheathGalaxyIdState && layout.galaxyById[sheathGalaxyIdState]) {
      const list = graph.bridges.filter(
        (b) =>
          b.sourceSubtopicId === sheathGalaxyIdState ||
          b.targetSubtopicId === sheathGalaxyIdState
      );
      if (list.length > 0) return list;
    }
    if (focusedSubjectId) {
      const list = graph.bridges.filter(
        (b) =>
          b.sourceSubjectId === focusedSubjectId ||
          b.targetSubjectId === focusedSubjectId
      );
      if (list.length > 0) return list;
    }
    const curated = graph.bridges.filter((b) => b.isCuratedHighlight);
    return curated.length > 0 ? curated : graph.bridges;
  }, [
    isCloseCardInspection,
    focusedStarId,
    focusedGalaxyId,
    sheathGalaxyIdState,
    focusedSubjectId,
    graph,
    layout.starById,
    layout.galaxyById,
  ]);

  const activeBridge: ConceptBridgeEdge | null = useMemo(() => {
    if (selectedBridgeId && graph.bridgeById[selectedBridgeId]) {
      return graph.bridgeById[selectedBridgeId];
    }
    if (contextualBridges.length === 0) return null;
    const safeIdx =
      ((bridgeCycleIdx % contextualBridges.length) + contextualBridges.length) %
      contextualBridges.length;
    return contextualBridges[safeIdx];
  }, [selectedBridgeId, graph.bridgeById, contextualBridges, bridgeCycleIdx]);

  // Identify the "local" lesson and the beckoning "cousin" lesson for the active bridge
  const activeBridgeEndpoints = useMemo(() => {
    if (!activeBridge) return null;
    const refGalaxyId = focusedGalaxyId ?? sheathGalaxyIdState;
    const sourceIsLocal =
      (focusedStarId && activeBridge.sourceLessonId === focusedStarId) ||
      (!focusedStarId &&
        refGalaxyId &&
        activeBridge.sourceSubtopicId === refGalaxyId) ||
      (!focusedStarId &&
        !refGalaxyId &&
        focusedSubjectId &&
        activeBridge.sourceSubjectId === focusedSubjectId);

    const targetIsLocal =
      (focusedStarId && activeBridge.targetLessonId === focusedStarId) ||
      (!focusedStarId &&
        refGalaxyId &&
        activeBridge.targetSubtopicId === refGalaxyId) ||
      (!focusedStarId &&
        !refGalaxyId &&
        focusedSubjectId &&
        activeBridge.targetSubjectId === focusedSubjectId);

    const useSourceAsHome = sourceIsLocal || !targetIsLocal;

    const homeStar =
      layout.starById[
        useSourceAsHome ? activeBridge.sourceLessonId : activeBridge.targetLessonId
      ] ?? null;
    const cousinStar =
      layout.starById[
        useSourceAsHome ? activeBridge.targetLessonId : activeBridge.sourceLessonId
      ] ?? null;
    const homeGalaxy =
      layout.galaxyById[
        useSourceAsHome
          ? activeBridge.sourceSubtopicId
          : activeBridge.targetSubtopicId
      ] ?? null;
    const cousinGalaxy =
      layout.galaxyById[
        useSourceAsHome
          ? activeBridge.targetSubtopicId
          : activeBridge.sourceSubtopicId
      ] ?? null;

    return {
      homeStar,
      cousinStar,
      homeGalaxy,
      cousinGalaxy,
      homeSubject: getSubjectById(
        useSourceAsHome ? activeBridge.sourceSubjectId : activeBridge.targetSubjectId
      ),
      cousinSubject: getSubjectById(
        useSourceAsHome ? activeBridge.targetSubjectId : activeBridge.sourceSubjectId
      ),
    };
  }, [
    activeBridge,
    focusedStarId,
    focusedGalaxyId,
    sheathGalaxyIdState,
    focusedSubjectId,
    layout.galaxyById,
    layout.starById,
  ]);

  // Floating Shared-Principle Labels anchored along surging Two-Color Gossamer Bridges
  const floatingBridgeCallouts = useMemo((): FloatingBridgeCalloutItem[] => {
    if (cosmicTier === 'galaxy') return [];

    const hasActiveSpotlight = Boolean(
      (sheathGalaxyIdState && layout.galaxyById[sheathGalaxyIdState]) ||
        focusedSubjectId
    );
    // At Galactic Center rest, keep the vast deep-space vista completely pure;
    // unfurl shared-principle bridge callouts only when aiming at / focusing a Sun or Planet!
    if (!hasActiveSpotlight) {
      return [];
    }

    const maxCount = isCompactMobile ? 2 : 3;

    if (sheathGalaxyIdState && layout.galaxyById[sheathGalaxyIdState]) {
      const matchingStreams = layout.galaxyStreams.filter(
        (st) =>
          st.galaxyA === sheathGalaxyIdState || st.galaxyB === sheathGalaxyIdState
      );
      if (matchingStreams.length > 0) {
        return matchingStreams.slice(0, maxCount).flatMap((st) => {
          const br = graph.bridgeById[st.featuredBridgeId];
          if (!br) return [];
          const subA = getSubjectById(st.subjectA)?.shortName ?? st.subjectA;
          const subB = getSubjectById(st.subjectB)?.shortName ?? st.subjectB;
          return [
            {
              id: `callout-${st.id}`,
              bridge: br,
              fromPos: st.fromPos,
              ctrlPos: st.ctrlPos,
              toPos: st.toPos,
              label: st.sharedPrincipleTitle,
              pairLabel: `${subA} ⇄ ${subB}`,
              colorA: st.colorA,
              colorB: st.colorB,
            },
          ];
        });
      }
    }

    const baseStreams = focusedSubjectId
      ? layout.clusterStreams.filter(
          (st) => st.subjectA === focusedSubjectId || st.subjectB === focusedSubjectId
        )
      : [];

    return baseStreams.slice(0, maxCount).flatMap((st) => {
      const br = graph.bridgeById[st.featuredBridgeId];
      if (!br) return [];
      const subA = getSubjectById(st.subjectA)?.shortName ?? st.subjectA;
      const subB = getSubjectById(st.subjectB)?.shortName ?? st.subjectB;
      return [
        {
          id: `callout-${st.id}`,
          bridge: br,
          fromPos: st.fromPos,
          ctrlPos: st.ctrlPos,
          toPos: st.toPos,
          label: st.sharedPrincipleTitle,
          pairLabel: `${subA} ⇄ ${subB}`,
          colorA: st.colorA,
          colorB: st.colorB,
        },
      ];
    });
  }, [
    cosmicTier,
    isCompactMobile,
    sheathGalaxyIdState,
    focusedSubjectId,
    layout.galaxyById,
    layout.galaxyStreams,
    layout.clusterStreams,
    graph.bridgeById,
  ]);

  // Angled 3D Cousin Cards tethered nearby on skyward gossamer strands when closely inspecting a hovering Lesson Card!
  const tetheredCousinSlots = useMemo((): TetheredCousinCardSlot[] => {
    if (cosmicTier !== 'galaxy' || !isCloseCardInspection || pulledCousinStarId) {
      return [];
    }
    const planet = focusedGalaxyId ? layout.galaxyById[focusedGalaxyId] : null;
    if (!planet) return [];
    const fStar = focusedStarId ? (layout.starById[focusedStarId] ?? null) : null;
    return computeTetheredCousinCardSlots(
      layout,
      planet,
      fStar,
      contextualBridges,
      isCompactMobile
    );
  }, [
    cosmicTier,
    isCloseCardInspection,
    pulledCousinStarId,
    focusedGalaxyId,
    focusedStarId,
    contextualBridges,
    isCompactMobile,
    layout,
  ]);

  // Ensure all hovering 3D cards of the active Planet + pulled cousin card are mounted
  const effectiveMountedStarIds = useMemo(() => {
    const set = new Set(mountedStarIds);
    if (focusedGalaxyId && layout.galaxyById[focusedGalaxyId]) {
      for (const sid of layout.galaxyById[focusedGalaxyId].starIds) {
        set.add(sid);
      }
    }
    if (focusedStarId && cosmicTier === 'galaxy') set.add(focusedStarId);
    if (pulledCousinStarId) set.add(pulledCousinStarId);
    return Array.from(set);
  }, [
    mountedStarIds,
    focusedGalaxyId,
    layout.galaxyById,
    focusedStarId,
    cosmicTier,
    pulledCousinStarId,
  ]);

  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  // ── Breathtaking 7–8s Autopilot & Step-Back Navigation Actions ────────────

  const triggerGlideSound = useCallback(
    (durationSec = 2.4) => {
      if (!soundMuted) {
        unlockFlightAudio();
        playCosmicStrandGlideAudio(Math.min(2800, durationSec * 1000), false);
      }
    },
    [soundMuted]
  );

  const handleReturnToGalacticCenter = useCallback(() => {
    setHasExploredYet(true);
    const cam = cameraRef.current;
    if (pulledCousinStarId) {
      setPulledCousinStarId(null);
      clearPulledCousinAnim();
    }

    const pose = computeSuperclusterOverviewPose(cam.yaw, viewportAspect);
    setFocusedSubjectId(null);
    setFocusedGalaxyId(null);
    setFocusedStarId(null);
    setIsCloseCardInspection(false);
    setSelectedBridgeId(null);
    setCosmicTier('supercluster');
    triggerGlideSound(2.6);
    engageCosmicAutopilot(
      cam,
      {
        kind: 'reverse-out',
        endPos: pose.pos,
        lookTargetEnd: pose.lookAt,
        layout,
      },
      reducedMotion
    );
  }, [
    pulledCousinStarId,
    clearPulledCousinAnim,
    viewportAspect,
    layout,
    reducedMotion,
    triggerGlideSound,
  ]);

  /**
   * 4-Level Reversible Step-Back (`Step Back` / `Escape`):
   *   1. Comparing Cousin Card -> Releases Cousin Card back to its angled gossamer tether
   *   2. Close Card Inspection (`< 225` units) -> Steps back to Planetary High-Orbit Overlook
   *      so all 5–9 small hovering cards and the curved sunlit planet fill the vista
   *   3. Planetary High Orbit -> Flies a 7.4s curved journey back out to the Subject Sun Overlook
   *   4. Subject Sun Overlook -> Flies back to Galactic Center `(0, 0, 0)`
   */
  const handleFlyOutStep = useCallback(() => {
    setHasExploredYet(true);
    const cam = cameraRef.current;

    if (pulledCousinStarId) {
      setPulledCousinStarId(null);
      clearPulledCousinAnim();
      if (focusedGalaxyId && layout.galaxyById[focusedGalaxyId]) {
        const planet = layout.galaxyById[focusedGalaxyId];
        const fStar = focusedStarId ? layout.starById[focusedStarId] : null;
        const pose = fStar
          ? computeStarVantagePose(fStar, planet, cam.yaw, isCompactMobile)
          : computeGalaxyVantagePose(planet, cam.yaw, isCompactMobile);
        engageCosmicAutopilot(
          cam,
          {
            kind: fStar ? 'star' : 'galaxy',
            endPos: pose.pos,
            lookTargetEnd: pose.lookAt,
            durationSec: 1.45,
            targetSubjectId: planet.subjectId,
            targetGalaxyId: planet.id,
            layout,
          },
          reducedMotion
        );
      }
      return;
    }

    // Step from Close Card Inspection back to Planetary High-Orbit Overlook (small hovering cards)
    if (isCloseCardInspection && focusedGalaxyId && layout.galaxyById[focusedGalaxyId]) {
      const planet = layout.galaxyById[focusedGalaxyId];
      const pose = computeGalaxyVantagePose(planet, cam.yaw, isCompactMobile);
      setIsCloseCardInspection(false);
      triggerGlideSound(1.65);
      engageCosmicAutopilot(
        cam,
        {
          kind: 'star',
          endPos: pose.pos,
          lookTargetEnd: pose.lookAt,
          durationSec: 1.85,
          targetSubjectId: planet.subjectId,
          targetGalaxyId: planet.id,
          layout,
        },
        reducedMotion
      );
      return;
    }

    if (cosmicTier === 'galaxy' || focusedGalaxyId) {
      const parentSubj =
        (focusedGalaxyId && layout.galaxyById[focusedGalaxyId]?.subjectId) ||
        focusedSubjectId ||
        evaluateCosmicContext(layout, cam).nearestCluster.subjectId;
      const sun = layout.clusterById[parentSubj];
      if (sun) {
        const pose = computeClusterVantagePose(sun, cam.yaw, isCompactMobile);
        setFocusedSubjectId(sun.subjectId);
        setFocusedGalaxyId(null);
        setFocusedStarId(null);
        setIsCloseCardInspection(false);
        setSelectedBridgeId(null);
        setCosmicTier('cluster');
        triggerGlideSound(2.6);
        engageCosmicAutopilot(
          cam,
          {
            kind: 'reverse-out',
            endPos: pose.pos,
            lookTargetEnd: pose.lookAt,
            targetSubjectId: sun.subjectId,
            layout,
          },
          reducedMotion
        );
        return;
      }
    }

    handleReturnToGalacticCenter();
  }, [
    pulledCousinStarId,
    clearPulledCousinAnim,
    isCloseCardInspection,
    cosmicTier,
    focusedGalaxyId,
    focusedStarId,
    focusedSubjectId,
    layout,
    isCompactMobile,
    reducedMotion,
    triggerGlideSound,
    handleReturnToGalacticCenter,
  ]);

  const handleFlyToCluster = useCallback(
    (subjectId: SubjectId) => {
      setHasExploredYet(true);
      const sun = layout.clusterById[subjectId];
      if (!sun) return;
      const cam = cameraRef.current;
      const pose = computeClusterVantagePose(sun, cam.yaw, isCompactMobile);
      setPulledCousinStarId(null);
      clearPulledCousinAnim();
      setFocusedSubjectId(subjectId);
      setFocusedGalaxyId(null);
      setFocusedStarId(null);
      setIsCloseCardInspection(false);
      setSelectedBridgeId(null);
      setBridgeCycleIdx(0);
      setCosmicTier('cluster');
      triggerGlideSound(2.6);
      engageCosmicAutopilot(
        cam,
        {
          kind: 'cluster',
          endPos: pose.pos,
          lookTargetEnd: pose.lookAt,
          targetSubjectId: subjectId,
          layout,
        },
        reducedMotion
      );
    },
    [
      layout,
      isCompactMobile,
      reducedMotion,
      triggerGlideSound,
      clearPulledCousinAnim,
    ]
  );

  const handleFlyToGalaxy = useCallback(
    (galaxyId: string, preferredStarId?: string | null) => {
      setHasExploredYet(true);
      const planet = layout.galaxyById[galaxyId];
      if (!planet) return;
      const cam = cameraRef.current;
      const pose = computeGalaxyVantagePose(planet, cam.yaw, isCompactMobile);
      setPulledCousinStarId(null);
      clearPulledCousinAnim();
      setFocusedSubjectId(planet.subjectId);
      setFocusedGalaxyId(planet.id);
      setFocusedStarId(preferredStarId ?? planet.starIds[0] ?? null);
      setIsCloseCardInspection(false);
      setSelectedBridgeId(null);
      setBridgeCycleIdx(0);
      setCosmicTier('galaxy');
      setMountedStarIds([...planet.starIds]);
      triggerGlideSound(2.8);
      engageCosmicAutopilot(
        cam,
        {
          kind: 'galaxy',
          endPos: pose.pos,
          lookTargetEnd: pose.lookAt,
          targetSubjectId: planet.subjectId,
          targetGalaxyId: planet.id,
          targetStarId: preferredStarId ?? planet.starIds[0] ?? null,
          layout,
        },
        reducedMotion
      );
    },
    [
      layout,
      isCompactMobile,
      reducedMotion,
      triggerGlideSound,
      clearPulledCousinAnim,
    ]
  );

  /**
   * Approaches a specific Hovering 3D Lesson Card from Planetary High Orbit (`~390` -> `~114` units)
   * so real `1/depth` perspective enlarges it from small (`~0.28`) to full reading size (`~1.0`)
   * and unfurls its tethered Angled 3D Cousin Cards!
   */
  const handleFocusStarCard = useCallback(
    (star: CosmicStarNode) => {
      setHasExploredYet(true);
      const planet = layout.galaxyById[star.galaxyId];
      setPulledCousinStarId(null);
      clearPulledCousinAnim();
      setFocusedSubjectId(star.subjectId);
      setFocusedGalaxyId(star.galaxyId);
      setFocusedStarId(star.id);
      setIsCloseCardInspection(true);
      setSelectedBridgeId(star.primaryBridgeId);
      setBridgeCycleIdx(0);
      setCosmicTier('galaxy');
      if (!soundMuted) {
        unlockFlightAudio();
        playCousinResonanceChime(false);
      }

      if (planet) {
        const cam = cameraRef.current;
        const pose = computeStarVantagePose(star, planet, cam.yaw, isCompactMobile);
        const dist = vec3Distance(cam.pos, pose.pos);
        engageCosmicAutopilot(
          cam,
          {
            kind: 'star',
            endPos: pose.pos,
            lookTargetEnd: pose.lookAt,
            durationSec: clamp(1.35 + (dist / 420) * 0.75, 1.15, 2.25),
            targetSubjectId: star.subjectId,
            targetGalaxyId: planet.id,
            targetStarId: star.id,
            layout,
          },
          reducedMotion
        );
      }
    },
    [
      layout,
      soundMuted,
      isCompactMobile,
      reducedMotion,
      clearPulledCousinAnim,
    ]
  );

  const handleStepGoldenSequenceCard = useCallback(
    (delta: number) => {
      if (!focusedGalaxyId || !layout.galaxyById[focusedGalaxyId]) return;
      const planet = layout.galaxyById[focusedGalaxyId];
      if (planet.starIds.length === 0) return;
      const curIdx = focusedStarId ? planet.starIds.indexOf(focusedStarId) : 0;
      const safeCur = curIdx >= 0 ? curIdx : 0;
      const nextIdx =
        ((safeCur + delta) % planet.starIds.length + planet.starIds.length) %
        planet.starIds.length;
      const nextStar = layout.starById[planet.starIds[nextIdx]];
      if (nextStar) {
        handleFocusStarCard(nextStar);
      }
    },
    [
      focusedGalaxyId,
      focusedStarId,
      layout.galaxyById,
      layout.starById,
      handleFocusStarCard,
    ]
  );

  /**
   * 1-Tap Pull Side-by-Side Comparison:
   * Reels an Angled 3D Cousin Card smoothly down its gossamer strand right beside the
   * focused home lesson card while framing both 3D cards symmetrically above the
   * spelled-out connection bridge!
   */
  const handlePullCousinCardSideBySide = useCallback(
    (bridge: ConceptBridgeEdge, startTetherPos?: Vec3) => {
      setHasExploredYet(true);
      const fromSource =
        (focusedStarId && bridge.sourceLessonId === focusedStarId) ||
        (!focusedStarId &&
          focusedGalaxyId &&
          bridge.sourceSubtopicId === focusedGalaxyId) ||
        (bridge.targetLessonId !== focusedStarId &&
          focusedGalaxyId &&
          bridge.sourceSubtopicId === focusedGalaxyId);

      const homeStar =
        layout.starById[fromSource ? bridge.sourceLessonId : bridge.targetLessonId];
      const cousinStar =
        layout.starById[fromSource ? bridge.targetLessonId : bridge.sourceLessonId];
      if (!homeStar || !cousinStar) return;

      const homePlanet = layout.galaxyById[homeStar.galaxyId];
      if (!homePlanet) return;

      const cam = cameraRef.current;
      const pairPose = computeSideBySideComparisonPose(
        homePlanet,
        homeStar,
        cam.yaw,
        isCompactMobile
      );

      setSelectedBridgeId(bridge.id);
      setFocusedSubjectId(homeStar.subjectId);
      setFocusedGalaxyId(homeStar.galaxyId);
      setFocusedStarId(homeStar.id);
      setIsCloseCardInspection(true);
      setCosmicTier('galaxy');
      setPulledCousinStarId(cousinStar.id);
      setDockCollapsed(false);
      if (isCompactMobile) {
        setMobileDockExpanded(true);
      }

      const originPos = startTetherPos
        ? { ...startTetherPos }
        : { ...cousinStar.position };

      pulledCousinAnimRef.current = {
        starId: cousinStar.id,
        homeStarId: homeStar.id,
        progress: reducedMotion ? 1 : 0.14,
        startWorldPos: originPos,
        targetSlotPos: pairPose.cousinSlotPos,
        currentWorldPos: reducedMotion ? { ...pairPose.cousinSlotPos } : originPos,
        homeStartPos: { ...homeStar.position },
        homeSlotPos: pairPose.homeSlotPos,
        currentHomePos: reducedMotion
          ? { ...pairPose.homeSlotPos }
          : { ...homeStar.position },
      };

      if (!soundMuted) {
        unlockFlightAudio();
        playCousinResonanceChime(false);
      }

      engageCosmicAutopilot(
        cam,
        {
          kind: 'star',
          endPos: pairPose.camPos,
          lookTargetEnd: pairPose.lookAt,
          durationSec: 1.45,
          targetSubjectId: homeStar.subjectId,
          targetGalaxyId: homePlanet.id,
          targetStarId: homeStar.id,
          layout,
        },
        reducedMotion
      );
    },
    [
      focusedStarId,
      focusedGalaxyId,
      layout,
      isCompactMobile,
      reducedMotion,
      soundMuted,
    ]
  );

  const handleToggleCompareCousin = useCallback(() => {
    setHasExploredYet(true);
    if (pulledCousinStarId) {
      setPulledCousinStarId(null);
      clearPulledCousinAnim();
      if (focusedGalaxyId && layout.galaxyById[focusedGalaxyId]) {
        const planet = layout.galaxyById[focusedGalaxyId];
        const fStar = focusedStarId ? layout.starById[focusedStarId] : null;
        const cam = cameraRef.current;
        const pose = fStar
          ? computeStarVantagePose(fStar, planet, cam.yaw, isCompactMobile)
          : computeGalaxyVantagePose(planet, cam.yaw, isCompactMobile);
        engageCosmicAutopilot(
          cam,
          {
            kind: fStar ? 'star' : 'galaxy',
            endPos: pose.pos,
            lookTargetEnd: pose.lookAt,
            durationSec: 1.45,
            targetSubjectId: planet.subjectId,
            targetGalaxyId: planet.id,
            layout,
          },
          reducedMotion
        );
      }
      return;
    }

    if (!activeBridge) return;
    const matchingSlot = tetheredCousinSlots.find(
      (s) => s.bridge.id === activeBridge.id
    );
    handlePullCousinCardSideBySide(activeBridge, matchingSlot?.tetherWorldPos);
  }, [
    pulledCousinStarId,
    clearPulledCousinAnim,
    focusedGalaxyId,
    focusedStarId,
    layout,
    isCompactMobile,
    reducedMotion,
    activeBridge,
    tetheredCousinSlots,
    handlePullCousinCardSideBySide,
  ]);

  const handleRideGossamerStrand = useCallback(
    (bridgeOverride?: ConceptBridgeEdge) => {
      setHasExploredYet(true);
      const br = bridgeOverride ?? activeBridge;
      if (!br) return;
      const cam = cameraRef.current;
      setPulledCousinStarId(null);
      clearPulledCousinAnim();
      setIsCloseCardInspection(false);

      const result = engageStrandRideAutopilot(
        cam,
        layout,
        br,
        focusedSubjectId,
        focusedGalaxyId,
        isCompactMobile,
        reducedMotion
      );
      if (result) {
        setFocusedSubjectId(result.destinationGalaxy.subjectId);
        setFocusedGalaxyId(result.destinationGalaxy.id);
        setFocusedStarId(result.destinationStarId);
        setSelectedBridgeId(br.id);
        setCosmicTier('galaxy');
        setMountedStarIds([...result.destinationGalaxy.starIds]);
        triggerGlideSound(2.8);
      }
    },
    [
      activeBridge,
      layout,
      focusedSubjectId,
      focusedGalaxyId,
      isCompactMobile,
      reducedMotion,
      triggerGlideSound,
      clearPulledCousinAnim,
    ]
  );

  const handleCycleBridge = useCallback(
    (delta: number) => {
      if (contextualBridges.length === 0) return;
      const cur = activeBridge
        ? Math.max(
            0,
            contextualBridges.findIndex((b) => b.id === activeBridge.id)
          )
        : bridgeCycleIdx;
      const next =
        ((cur + delta) % contextualBridges.length + contextualBridges.length) %
        contextualBridges.length;
      const nextBridge = contextualBridges[next];
      setBridgeCycleIdx(next);
      setSelectedBridgeId(nextBridge.id);
      if (pulledCousinStarId) {
        handlePullCousinCardSideBySide(nextBridge);
      }
    },
    [
      contextualBridges,
      activeBridge,
      bridgeCycleIdx,
      pulledCousinStarId,
      handlePullCousinCardSideBySide,
    ]
  );

  // ── Window Keyboard Flight Controls (WASD + Arrows + Space/E/Q + H + Escape) ─
  const latestUiActionsRef = useRef({
    handleFlyOutStep,
    handleCycleBridge,
    handleStepGoldenSequenceCard,
    pulledCousinStarId,
    isCloseCardInspection,
    cosmicTier,
    focusedSubjectId,
    focusedGalaxyId,
  });
  latestUiActionsRef.current = {
    handleFlyOutStep,
    handleCycleBridge,
    handleStepGoldenSequenceCard,
    pulledCousinStarId,
    isCloseCardInspection,
    cosmicTier,
    focusedSubjectId,
    focusedGalaxyId,
  };

  useEffect(() => {
    const isTypingElement = (t: EventTarget | null) => {
      if (!(t instanceof HTMLElement)) return false;
      const tag = t.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        t.isContentEditable
      );
    };

    const setKey = (code: string, key: string, pressed: boolean): boolean => {
      const k = keysRef.current;
      if (code === 'KeyW' || key === 'ArrowUp') {
        k.forward = pressed;
        return true;
      }
      if (code === 'KeyS' || key === 'ArrowDown') {
        k.backward = pressed;
        return true;
      }
      if (code === 'KeyA' || key === 'ArrowLeft') {
        k.left = pressed;
        return true;
      }
      if (code === 'KeyD' || key === 'ArrowRight') {
        k.right = pressed;
        return true;
      }
      if (code === 'KeyE' || code === 'Space') {
        k.up = pressed;
        return true;
      }
      if (code === 'KeyQ') {
        k.down = pressed;
        return true;
      }
      if (key === 'Shift') {
        k.boost = pressed;
        return true;
      }
      return false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingElement(e.target)) return;
      if (e.code === 'Space' && e.target instanceof HTMLButtonElement) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') {
        const act = latestUiActionsRef.current;
        if (
          act.pulledCousinStarId ||
          act.isCloseCardInspection ||
          act.cosmicTier !== 'supercluster' ||
          act.focusedSubjectId ||
          act.focusedGalaxyId
        ) {
          act.handleFlyOutStep();
        }
        return;
      }
      if (e.key === '[' || e.key === 'PageUp') {
        latestUiActionsRef.current.handleCycleBridge(-1);
        return;
      }
      if (e.key === ']' || e.key === 'PageDown') {
        latestUiActionsRef.current.handleCycleBridge(1);
        return;
      }
      if (setKey(e.code, e.key, true)) {
        setHasExploredYet(true);
        if (e.code === 'Space' || e.key.startsWith('Arrow')) {
          e.preventDefault();
        }
        if (cameraRef.current.autopilot) {
          cameraRef.current.autopilot = null;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      setKey(e.code, e.key, false);
    };

    const clearKeys = () => {
      keysRef.current = {
        forward: false,
        backward: false,
        left: false,
        right: false,
        up: false,
        down: false,
        boost: false,
      };
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      clearHoldTimer();
      tactileRef.current?.silenceAll();
    };
  }, [clearHoldTimer]);

  // Keep latest reactive snapshot in a ref so HUD state updates never tear down the Three.js WebGL stage
  const liveStateRef = useRef({
    focusedSubjectId,
    focusedGalaxyId,
    focusedStarId,
    isCloseCardInspection,
    activeBridge,
    pulledCousinStarId,
    tetheredCousinSlots,
    floatingBridgeCallouts,
    effectiveMountedStarIds,
    isCompactMobile,
    dockCollapsed,
    mobileDockExpanded,
    soundMuted,
    cosmicTier,
  });
  liveStateRef.current = {
    focusedSubjectId,
    focusedGalaxyId,
    focusedStarId,
    isCloseCardInspection,
    activeBridge,
    pulledCousinStarId,
    tetheredCousinSlots,
    floatingBridgeCallouts,
    effectiveMountedStarIds,
    isCompactMobile,
    dockCollapsed,
    mobileDockExpanded,
    soundMuted,
    cosmicTier,
  };

  // Sync progress overlay changes to WebGL stage without recreating scene
  useEffect(() => {
    webglStageRef.current?.syncProgress(progressOverlay);
  }, [progressOverlay]);

  // ── Mount Three.js WebGL 360° Galactic Stage & Unified 60fps Simulation Loop ─
  useEffect(() => {
    const mountEl = webglMountRef.current;
    if (!mountEl) return;

    const webglStage = createCosmicWebglStage(mountEl, layout, progressOverlay);
    webglStageRef.current = webglStage;

    const stageEl = stageRef.current;
    if (stageEl) {
      webglStage.resize(stageEl.clientWidth, stageEl.clientHeight);
    }

    const domStyleCache = new WeakMap<
      HTMLElement,
      { tf: string; op: string; pe: string; zi: string }
    >();

    const writeOverlayStyle = (
      el: HTMLElement | null | undefined,
      tf: string,
      op: string,
      pe: 'auto' | 'none',
      zi: string
    ) => {
      if (!el) return;
      const prev = domStyleCache.get(el);
      if (!prev) {
        domStyleCache.set(el, { tf, op, pe, zi });
        if (tf) el.style.transform = tf;
        el.style.opacity = op;
        el.style.pointerEvents = pe;
        if (zi) el.style.zIndex = zi;
        return;
      }
      if (tf && prev.tf !== tf) {
        el.style.transform = tf;
        prev.tf = tf;
      }
      if (prev.op !== op) {
        el.style.opacity = op;
        prev.op = op;
      }
      if (prev.pe !== pe) {
        el.style.pointerEvents = pe;
        prev.pe = pe;
      }
      if (zi && prev.zi !== zi) {
        el.style.zIndex = zi;
        prev.zi = zi;
      }
    };

    let lastNowMs = 0;
    let elapsedSec = 0;
    let poolSyncAccumSec = 0.2;
    let lastStarPoolKey = '';
    let lastReticleGalId = '';
    let lastSheathGalId: string | null = null;
    let lastInFlightBool = false;
    let cumulativeSpinPhase = 0;
    let disposed = false;

    const tick = (nowMs: number) => {
      if (disposed) return;

      if (document.hidden) {
        lastNowMs = nowMs;
        webglStage.scheduleNextFrame(tick);
        return;
      }

      const dtSec = lastNowMs
        ? clamp((nowMs - lastNowMs) / 1000, 0.004, 0.85)
        : 0.016;
      const physicsDtSec = Math.min(dtSec, 0.064);
      lastNowMs = nowMs;
      elapsedSec += dtSec;
      poolSyncAccumSec += dtSec;

      const host = stageRef.current;
      const vw = host ? host.clientWidth : window.innerWidth;
      const vh = host ? host.clientHeight : window.innerHeight;
      if (vw <= 0 || vh <= 0) {
        webglStage.scheduleNextFrame(tick);
        return;
      }

      const cam = cameraRef.current;
      const ls = liveStateRef.current;

      // 1. Evaluate continuous 3D galactic proximity context
      const ctxSnap = evaluateCosmicContext(layout, cam);

      // 2. Step 6-DOF Free-Flight Camera, 7–8s Curved Autopilot & Hold+Nudge Thrust
      const flightMetrics = stepCosmicFlightCamera(cam, dtSec, {
        keys: keysRef.current,
        isPointerDragging: skyDragRef.current.isDragging,
        nearestGalaxyDist: ctxSnap.nearestGalaxyDist,
        nearestCardDist: ctxSnap.nearestStarDist,
        holdNudge: holdNudgeStateRef.current.active
          ? holdNudgeStateRef.current
          : null,
        layout,
        reducedMotion,
      });

      const inFlightNow =
        Boolean(cam.autopilot?.active) || flightMetrics.speed > 28;
      if (inFlightNow !== lastInFlightBool) {
        lastInFlightBool = inFlightNow;
        setIsCameraInFlight(inFlightNow);
      }

      // Synchronize discrete cosmic scale tier, nearest hovering card focus, and close-inspection gate
      if (!cam.autopilot) {
        // Hysteresis gate for close card inspection (`<= 202` units enters close inspection, `>= 245` exits to High-Orbit Overlook)
        if (!ls.pulledCousinStarId) {
          if (!ls.isCloseCardInspection && ctxSnap.nearestStarDist <= 202) {
            setIsCloseCardInspection(true);
            if (ls.focusedStarId !== ctxSnap.nearestStar.id) {
              setFocusedStarId(ctxSnap.nearestStar.id);
              setSelectedBridgeId(ctxSnap.nearestStar.primaryBridgeId);
            }
          } else if (ls.isCloseCardInspection && ctxSnap.nearestStarDist >= 245) {
            setIsCloseCardInspection(false);
          } else if (
            ls.isCloseCardInspection &&
            ctxSnap.nearestStarDist <= 185 &&
            ls.focusedStarId !== ctxSnap.nearestStar.id
          ) {
            setFocusedStarId(ctxSnap.nearestStar.id);
            setSelectedBridgeId(ctxSnap.nearestStar.primaryBridgeId);
          }
        }

        if (ctxSnap.tier !== ls.cosmicTier && !ls.pulledCousinStarId) {
          setCosmicTier(ctxSnap.tier);
          if (ctxSnap.tier === 'galaxy') {
            setFocusedSubjectId(ctxSnap.nearestGalaxy.subjectId);
            setFocusedGalaxyId(ctxSnap.nearestGalaxy.id);
            if (
              !ls.focusedStarId ||
              !ctxSnap.nearestGalaxy.starIds.includes(ls.focusedStarId)
            ) {
              setFocusedStarId(ctxSnap.nearestStar.id);
            }
          } else if (ctxSnap.tier === 'cluster') {
            setFocusedSubjectId(ctxSnap.nearestCluster.subjectId);
            setFocusedGalaxyId(null);
            setFocusedStarId(null);
            setIsCloseCardInspection(false);
          } else {
            setFocusedSubjectId(null);
            setFocusedGalaxyId(null);
            setFocusedStarId(null);
            setIsCloseCardInspection(false);
          }
        } else if (
          ctxSnap.tier === 'galaxy' &&
          !ls.pulledCousinStarId &&
          ls.focusedGalaxyId !== ctxSnap.nearestGalaxy.id &&
          ctxSnap.nearestGalaxyDist < 680
        ) {
          setFocusedSubjectId(ctxSnap.nearestGalaxy.subjectId);
          setFocusedGalaxyId(ctxSnap.nearestGalaxy.id);
          setFocusedStarId(ctxSnap.nearestStar.id);
        }
      }

      // 2B. Resolve Soft 3D Flight Reticle Target & Two-Tier Gossamer Surge / Cousin Flares
      const reticleSnap = resolveFlightReticleHeading(layout, cam, {
        hoveredGalaxyId: hoverRef.current.galaxyId,
        hoveredSubjectId: hoverRef.current.subjectId,
        focusedGalaxyId: ls.focusedGalaxyId,
        focusedSubjectId: ls.focusedSubjectId,
        autopilotTargetGalaxyId: cam.autopilot?.targetGalaxyId ?? null,
        allowReticleAutoSheath: inFlightNow || ctxSnap.tier !== 'supercluster',
      });

      if (reticleSnap.targetGalaxy.id !== lastReticleGalId) {
        lastReticleGalId = reticleSnap.targetGalaxy.id;
        setReticleGalaxyId(reticleSnap.targetGalaxy.id);
      }
      if (reticleSnap.sheathActiveGalaxyId !== lastSheathGalId) {
        lastSheathGalId = reticleSnap.sheathActiveGalaxyId;
        setSheathGalaxyIdState(reticleSnap.sheathActiveGalaxyId);
      }

      // Periodically refresh mounted nearby star pool (~6 Hz) when flying freely through space
      if (poolSyncAccumSec >= 0.16) {
        poolSyncAccumSec = 0;

        const nearbyStars: Array<{ id: string; d: number }> = [];
        const mountRadiusSq = 820 * 820;
        for (let i = 0; i < layout.stars.length; i++) {
          const s = layout.stars[i];
          const dx = s.position.x - cam.pos.x;
          const dy = s.position.y - cam.pos.y;
          const dz = s.position.z - cam.pos.z;
          const dSq = dx * dx + dy * dy + dz * dz;
          if (dSq < mountRadiusSq) {
            nearbyStars.push({ id: s.id, d: dSq });
          }
        }
        nearbyStars.sort((a, b) => a.d - b.d);
        const topStarIds = nearbyStars.slice(0, 18).map((x) => x.id);
        const starKey = topStarIds.slice().sort().join(',');
        if (starKey !== lastStarPoolKey) {
          lastStarPoolKey = starKey;
          setMountedStarIds(topStarIds);
        }
      }

      // 3. Step Pulled Side-by-Side Cousin Card & Home Card 3D World Trajectories
      const pullAnim = pulledCousinAnimRef.current;
      let livePulledWorldPos: Vec3 | null = null;
      let livePulledHomePos: Vec3 | null = null;
      if (
        ls.pulledCousinStarId &&
        pullAnim.starId === ls.pulledCousinStarId &&
        pullAnim.targetSlotPos
      ) {
        const startOrigin =
          pullAnim.startWorldPos ??
          layout.starById[ls.pulledCousinStarId]?.position;
        if (startOrigin) {
          pullAnim.progress = reducedMotion
            ? 1
            : clamp(pullAnim.progress + dtSec * 1.9, 0, 1);
          const easedPull = smoothstep(0, 1, pullAnim.progress);
          livePulledWorldPos = {
            x: lerp(startOrigin.x, pullAnim.targetSlotPos.x, easedPull),
            y: lerp(startOrigin.y, pullAnim.targetSlotPos.y, easedPull),
            z: lerp(startOrigin.z, pullAnim.targetSlotPos.z, easedPull),
          };
          pullAnim.currentWorldPos = livePulledWorldPos;

          if (pullAnim.homeStartPos && pullAnim.homeSlotPos) {
            livePulledHomePos = {
              x: lerp(
                pullAnim.homeStartPos.x,
                pullAnim.homeSlotPos.x,
                easedPull
              ),
              y: lerp(
                pullAnim.homeStartPos.y,
                pullAnim.homeSlotPos.y,
                easedPull
              ),
              z: lerp(
                pullAnim.homeStartPos.z,
                pullAnim.homeSlotPos.z,
                easedPull
              ),
            };
            pullAnim.currentHomePos = livePulledHomePos;
          }
        }
      }

      // Compute active inward flight progress [0..1] during 7–8s flights into a Planet's High Orbit
      let inwardFlightProgress01: number | null = null;
      if (
        cam.autopilot?.active &&
        (cam.autopilot.kind === 'galaxy' || cam.autopilot.kind === 'strand-ride') &&
        vec3Distance(cam.autopilot.startPos, cam.autopilot.endPos) > 480
      ) {
        inwardFlightProgress01 = clamp(
          cam.autopilot.elapsedSec / Math.max(0.1, cam.autopilot.durationSec),
          0,
          1
        );
      }

      const activePlanetNode = ls.focusedGalaxyId
        ? layout.galaxyById[ls.focusedGalaxyId]
        : null;
      const activePlanetDist = activePlanetNode
        ? vec3Distance(cam.pos, activePlanetNode.position)
        : Infinity;
      const activeCardCrescentDist = activePlanetNode
        ? vec3Distance(cam.pos, activePlanetNode.cardCrescentCenter)
        : Infinity;
      const activeGalaxyCardBloom = activePlanetNode
        ? computeStarMonolithBloom(activeCardCrescentDist, {
            distToHomeGalaxy: activePlanetDist,
            isCompactViewport: ls.isCompactMobile,
            inwardFlightProgress01,
          })
        : 0;

      const tetheredTargets: TetheredCousinStrandTarget[] =
        !ls.pulledCousinStarId &&
        ls.isCloseCardInspection &&
        ls.tetheredCousinSlots.length > 0 &&
        activeGalaxyCardBloom > 0.35
          ? ls.tetheredCousinSlots.map((slot) => ({
              bridgeId: slot.bridge.id,
              homePos: slot.homeStar.position,
              tetherPos: slot.tetherWorldPos,
              ctrlPos: slot.tetherCtrlPos,
              outwardPos: slot.outwardContinuationPos,
              colorA: slot.homeStar.accentHex,
              colorB: slot.cousinStar.accentHex,
              isSelected: ls.activeBridge?.id === slot.bridge.id,
            }))
          : [];

      // 4. Sync Highlights & 3D Warp Dust Speed to Three.js Galactic Stage
      webglStage.syncHighlights({
        focusedSubjectId: ls.focusedSubjectId,
        focusedGalaxyId: ls.focusedGalaxyId,
        focusedStarId: ls.focusedStarId,
        hoveredSubjectId: hoverRef.current.subjectId,
        hoveredGalaxyId: hoverRef.current.galaxyId,
        hoveredStreamId: hoverRef.current.streamId,
        sheathGalaxyId: reticleSnap.sheathActiveGalaxyId,
        flaringCousinGalaxyIds: reticleSnap.flaringCousinGalaxyIds,
        activeBridgeId: ls.activeBridge?.id ?? null,
        pulledCousinStarId: ls.pulledCousinStarId,
        pulledHomeWorldPos: livePulledHomePos,
        pulledCousinWorldPos: livePulledWorldPos,
        inwardFlightProgress01,
        flightSpeed: flightMetrics.speed,
        tetheredCousinTargets: tetheredTargets,
      });
      webglStage.renderFrame(cam, elapsedSec, reducedMotion);

      // 5. Step & Project Zero-G Hovering 3D Lesson Cards (Small at High-Orbit Overlook -> Large as Odie Approaches!)
      let maxSpinSpeed = 0;
      let maxSlip = 0;
      let fastestSpinNx = 0.5;
      let fastestSpinNy = 0.5;
      let fastestOverdrive = 0;
      const isComparingPair = Boolean(ls.pulledCousinStarId);

      for (const starId of ls.effectiveMountedStarIds) {
        const cardBtn = starCardBtnRefs.current[starId];
        const star = layout.starById[starId];
        if (!cardBtn || !star) continue;

        let spinBody = spinBodiesRef.current.get(starId);
        if (!spinBody) {
          spinBody = createCardSpinBodyState();
          spinBodiesRef.current.set(starId, spinBody);
        }

        stepCardSpinPhysics(spinBody, physicsDtSec, { reducedMotion });
        const angSpeed = getAngularSpeed(spinBody);
        if (spinBody.slipIntensity > maxSlip) maxSlip = spinBody.slipIntensity;

        if (spinBody.crossedZeroOnClash) {
          tactileRef.current?.onMomentumTurnaround(ls.soundMuted);
          if (odieSpinObsRef.current) odieSpinObsRef.current.clashNonce += 1;
        }
        if (spinBody.enteredOverdrive) {
          tactileRef.current?.onEnterOverdrive(ls.soundMuted);
          if (odieSpinObsRef.current) odieSpinObsRef.current.overdriveNonce += 1;
        }
        if (spinBody.settledDetent) {
          tactileRef.current?.onSettleDetent(ls.soundMuted);
          if (odieSpinObsRef.current) odieSpinObsRef.current.settleNonce += 1;
        }
        if (spinBody.isGrabbed && spinBody.slipIntensity > 0.22) {
          tactileRef.current?.onMomentumSlipFrame(spinBody.slipIntensity, nowMs);
        }

        const homePlanet = layout.galaxyById[star.galaxyId];
        const isPulledCard = Boolean(
          starId === ls.pulledCousinStarId && livePulledWorldPos
        );
        const isPulledHomeCard = Boolean(
          isComparingPair &&
            starId === pullAnim.homeStarId &&
            livePulledHomePos
        );

        const baseAnchorPos = isPulledCard
          ? livePulledWorldPos!
          : isPulledHomeCard
            ? livePulledHomePos!
            : star.position;

        const dist = vec3Distance(cam.pos, baseAnchorPos);
        const distToHomePlanet = homePlanet
          ? vec3Distance(cam.pos, homePlanet.position)
          : undefined;

        const isForeignUnpulledStar = Boolean(
          !isPulledCard &&
            !isPulledHomeCard &&
            ls.focusedGalaxyId &&
            star.galaxyId !== ls.focusedGalaxyId &&
            dist > 520
        );

        const bloom = isForeignUnpulledStar
          ? 0
          : isPulledCard || isPulledHomeCard
            ? 1
            : computeStarMonolithBloom(dist, {
                distToHomeGalaxy: distToHomePlanet,
                isCompactViewport: ls.isCompactMobile,
                inwardFlightProgress01,
              });

        if (bloom <= 0.025) {
          writeOverlayStyle(cardBtn, '', '0', 'none', '1');
          continue;
        }

        // Subtle, living zero-gravity hover & attitude drift (damped smoothly when closely grabbed/inspected)
        const closeDamping =
          spinBody.isGrabbed || isComparingPair
            ? 0.85
            : dist < 145
              ? 0.55
              : 0.0;
        const hoverPose = homePlanet
          ? computeZeroGCardHoverPose(star, homePlanet, elapsedSec, {
              dampingFactor01: closeDamping,
              reducedMotion,
            })
          : {
              worldOffset: { x: 0, y: 0, z: 0 },
              pitchDeg: 0,
              yawDeg: 0,
              rollDeg: 0,
            };

        const unfurlT = isPulledCard || isPulledHomeCard ? 1 : smoothstep(0, 1, bloom);
        const hoveredSlotPos = vec3Add(baseAnchorPos, hoverPose.worldOffset);
        const renderWorldPos =
          isPulledCard || isPulledHomeCard || !homePlanet
            ? hoveredSlotPos
            : lerpVec3(homePlanet.cardCrescentCenter, hoveredSlotPos, unfurlT);

        const proj = projectCosmicPointToScreen(renderWorldPos, cam, vw, vh);

        if (angSpeed > maxSpinSpeed) {
          maxSpinSpeed = angSpeed;
          fastestSpinNx = clamp(proj.sx / Math.max(1, vw), 0, 1);
          fastestSpinNy = clamp(proj.sy / Math.max(1, vh), 0, 1);
          fastestOverdrive = spinBody.overdrive;
        }

        if (!proj.inFront || !proj.inViewport) {
          writeOverlayStyle(cardBtn, '', '0', 'none', '1');
          continue;
        }

        // True continuous small-to-large 3D perspective scale (~0.27 at High-Orbit Overlook -> ~1.0 close up!)
        const perspectiveCardScale = computeHoveringCardPerspectiveScale(
          proj.perspectiveScale,
          {
            isCompactViewport: ls.isCompactMobile,
            isComparingPair,
            totalInPlanet: star.totalInGalaxy,
          }
        );
        const morphScale = perspectiveCardScale * (0.35 + 0.65 * unfurlT);
        const liftScale = 1 + spinBody.grabLift * 0.045;
        const finalScale = morphScale * liftScale;

        const isPairForeground =
          !isComparingPair ||
          starId === ls.focusedStarId ||
          starId === ls.pulledCousinStarId;

        let opacityStr = '1';
        if (!isPairForeground) {
          opacityStr = '0.18';
        } else if (bloom < 0.85) {
          opacityStr = clamp((bloom - 0.025) / 0.825, 0, 0.99).toFixed(3);
        }

        const rotCss = quatToCssMatrix3d(spinBody.q);
        const hoverRotCss = reducedMotion
          ? ''
          : `rotateX(${hoverPose.pitchDeg.toFixed(2)}deg) rotateY(${hoverPose.yawDeg.toFixed(
              2
            )}deg) rotateZ(${hoverPose.rollDeg.toFixed(2)}deg) `;
        const tf = `translate3d(${proj.sx.toFixed(1)}px, ${proj.sy.toFixed(
          1
        )}px, 0px) translate(-50%, -50%) scale3d(${finalScale.toFixed(
          4
        )}, ${finalScale.toFixed(4)}, ${finalScale.toFixed(4)}) ${hoverRotCss}${rotCss}`;

        const zIdx = String(
          spinBody.isGrabbed
            ? 950
            : isPulledCard
              ? 880
              : ls.isCloseCardInspection && starId === ls.focusedStarId
                ? 850
                : Math.max(120, Math.round(780 - proj.depthZ))
        );

        writeOverlayStyle(
          cardBtn,
          tf,
          opacityStr,
          bloom > 0.32 && isPairForeground ? 'auto' : 'none',
          zIdx
        );

        const spinActive = angSpeed > 0.14 || Math.abs(1 - Math.abs(spinBody.q.w)) > 0.002;
        const rearVisible = getFrontNormalZ(spinBody.q) < 0.08;
        const overdriveOn = spinBody.overdrive > 0.06;

        const grabAttr = spinBody.isGrabbed ? 'true' : 'false';
        const spinAttr = spinActive ? 'true' : 'false';
        const rearAttr = rearVisible ? 'true' : 'false';
        const overAttr = overdriveOn ? 'true' : 'false';

        if (cardBtn.dataset.grabbed !== grabAttr) cardBtn.dataset.grabbed = grabAttr;
        if (cardBtn.dataset.spinActive !== spinAttr) cardBtn.dataset.spinActive = spinAttr;
        if (cardBtn.dataset.rearVisible !== rearAttr) cardBtn.dataset.rearVisible = rearAttr;
        if (cardBtn.dataset.overdrive !== overAttr) cardBtn.dataset.overdrive = overAttr;

        if (spinActive || spinBody.isGrabbed) {
          cardBtn.style.setProperty(
            '--spin-sheen-deg',
            `${spinBody.sheenAngleDeg.toFixed(1)}deg`
          );
          cardBtn.style.setProperty('--spin-energy', spinBody.spinEnergy.toFixed(3));
          cardBtn.style.setProperty('--overdrive-alpha', spinBody.overdrive.toFixed(3));
        }
      }

      // Stream live 3D card-spin telemetry to Perched Odie inside High Orbit!
      cumulativeSpinPhase += maxSpinSpeed * physicsDtSec;
      if (odieSpinObsRef.current) {
        odieSpinObsRef.current.active = maxSpinSpeed > 0.25;
        odieSpinObsRef.current.cardNx = fastestSpinNx;
        odieSpinObsRef.current.cardNy = fastestSpinNy;
        odieSpinObsRef.current.angularSpeed = maxSpinSpeed;
        odieSpinObsRef.current.spinPhaseRad = cumulativeSpinPhase;
        odieSpinObsRef.current.overdrive = fastestOverdrive;
      }

      tactileRef.current?.syncContinuousHydrostaticAudio(
        maxSpinSpeed,
        maxSlip,
        ls.soundMuted
      );

      // 6. Project Semantic 3D Subject Sun Crests, 60 Orbiting Planet Names, Reticle & Bridge Callouts
      const safeTop = ls.isCompactMobile ? 64 : 66;
      const safeBottom =
        vh -
        (ls.dockCollapsed
          ? 52
          : ls.isCompactMobile
            ? 82
            : 156);
      const safeLeft = ls.isCompactMobile ? 14 : 24;
      const safeRight = vw - (ls.isCompactMobile ? 14 : 24);

      const isActivelyDivingFromOutside =
        inwardFlightProgress01 !== null && inwardFlightProgress01 < 0.72;
      const suppressDistantLabelsForCards =
        !isActivelyDivingFromOutside &&
        (activeGalaxyCardBloom > 0.14 ||
          (ls.cosmicTier === 'galaxy' && inwardFlightProgress01 === null) ||
          ctxSnap.nearestGalaxyDist < 650);

      // 6A. 8 Subject Sun Crests
      const clusterBoxes: Array<ScreenLabelBox & { sc: number; op: string; zi: string }> = [];
      for (const sun of layout.clusters) {
        const btn = clusterBtnRefs.current[sun.subjectId];
        if (!btn) continue;
        if (suppressDistantLabelsForCards) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }
        const dist = vec3Distance(cam.pos, sun.position);
        const alpha = computeClusterAnchorAlpha(dist);

        const p = projectCosmicPointToScreen(sun.position, cam, vw, vh);
        if (
          alpha < 0.06 ||
          !p.inFront ||
          p.sx < 14 ||
          p.sx > vw - 14 ||
          p.sy < safeTop - 18 ||
          p.sy > safeBottom + 18
        ) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        const sc = clamp(p.perspectiveScale * 1.18, 0.82, 1.08);
        const halfClusterW = (ls.isCompactMobile ? 54 : 88) * sc;
        const halfClusterH = (ls.isCompactMobile ? 18 : 20) * sc;
        // Anchor crest cleanly below/above the blazing photosphere so the 3D Sun sphere & coronal spikes shine unobstructed!
        const photosphereScreenR = clamp(
          sun.sunRadius * p.perspectiveScale,
          20,
          82
        );
        clusterBoxes.push({
          id: sun.subjectId,
          x: clamp(p.sx, safeLeft + halfClusterW, safeRight - halfClusterW),
          y: clamp(
            p.sy - photosphereScreenR - (ls.isCompactMobile ? 18 : 22),
            safeTop + halfClusterH,
            Math.max(safeTop + 40, safeBottom - halfClusterH)
          ),
          halfW: halfClusterW,
          halfH: halfClusterH,
          sc,
          op: alpha.toFixed(2),
          zi: String(Math.max(40, Math.round(98 - dist / 65))),
        });
      }

      const relaxedClusters = resolveScreenLabelCollisions(
        clusterBoxes,
        {
          minX: safeLeft,
          maxX: Math.max(safeLeft + 100, safeRight),
          minY: safeTop,
          maxY: Math.max(safeTop + 60, safeBottom),
        },
        2
      );
      const placedClusterMap = new Map<string, ScreenLabelBox>();
      for (let i = 0; i < relaxedClusters.length; i++) {
        const box = relaxedClusters[i];
        placedClusterMap.set(box.id, box);
        const meta = clusterBoxes[i];
        const btn = clusterBtnRefs.current[box.id];
        if (!btn || !meta) continue;
        const tf = `translate3d(${box.x.toFixed(1)}px, ${box.y.toFixed(
          1
        )}px, 0) translate(-50%, -50%) scale(${meta.sc.toFixed(2)})`;
        writeOverlayStyle(
          btn,
          tf,
          meta.op,
          Number(meta.op) > 0.25 ? 'auto' : 'none',
          meta.zi
        );
      }

      // 6B. 60 Orbiting Subtopic Planet Names (whisper-quiet from Galactic Center, blooming inside Star Systems or on Flare)
      const flaringSet = new Set(reticleSnap.flaringCousinGalaxyIds);
      const galaxyBoxes: Array<ScreenLabelBox & { sc: number; op: string; zi: string }> = [];
      const sortedPlanetsByDepth = layout.galaxies
        .map((planet) => ({ planet, dist: vec3Distance(cam.pos, planet.position) }))
        .sort((a, b) => a.dist - b.dist);

      for (const { planet, dist } of sortedPlanetsByDepth) {
        const btn = galaxyBtnRefs.current[planet.id];
        if (!btn) continue;

        if (suppressDistantLabelsForCards) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        const isSheathed = reticleSnap.sheathActiveGalaxyId === planet.id;
        const isFlaring = flaringSet.has(planet.id);
        const isHighlightedOrFlaring =
          isSheathed || isFlaring || planet.id === ls.focusedGalaxyId;

        const hlAttr = isSheathed ? 'sheath' : isFlaring ? 'flare' : 'idle';
        if (btn.dataset.gossamerState !== hlAttr) {
          btn.dataset.gossamerState = hlAttr;
        }

        // On compact mobile at Galactic Center (> 2,500 units), keep unhighlighted planet captions hidden
        // so the blazing Subject Suns & sunlit orbiting worlds look like a true observatory sky!
        if (
          ls.isCompactMobile &&
          ctxSnap.tier === 'supercluster' &&
          dist > 2500 &&
          !isHighlightedOrFlaring &&
          planet.subjectId !== ls.focusedSubjectId
        ) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        const alpha = computeGalaxyAnchorAlpha(dist, isHighlightedOrFlaring);

        const p = projectCosmicPointToScreen(planet.position, cam, vw, vh);
        if (
          alpha < 0.08 ||
          !p.inFront ||
          p.sx < 14 ||
          p.sx > safeRight + 10 ||
          p.sy < safeTop - 10 ||
          p.sy > safeBottom + 10
        ) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        const sc = clamp(
          p.perspectiveScale * 0.85,
          ls.isCompactMobile ? 0.82 : 0.86,
          1.08
        );
        const gx = clamp(p.sx, safeLeft + 38, safeRight - 38);
        const planetScreenR = clamp(planet.planetRadius * p.perspectiveScale, 10, 44);
        let labelY = p.sy + planetScreenR + 12;

        let occludedByCluster = false;
        for (const clBox of placedClusterMap.values()) {
          if (
            Math.abs(gx - clBox.x) < clBox.halfW + 46 &&
            Math.abs(labelY - clBox.y) < clBox.halfH + 14
          ) {
            if (ctxSnap.tier === 'supercluster' && !isHighlightedOrFlaring) {
              occludedByCluster = true;
              break;
            }
            labelY =
              labelY >= clBox.y
                ? clBox.y + clBox.halfH + 15
                : clBox.y - clBox.halfH - 15;
          }
        }
        if (occludedByCluster) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        if (ctxSnap.tier === 'supercluster' && !isHighlightedOrFlaring) {
          let occludedByNearerPlanet = false;
          for (let j = 0; j < galaxyBoxes.length; j++) {
            const existing = galaxyBoxes[j];
            if (
              Math.abs(gx - existing.x) < 92 &&
              Math.abs(labelY - existing.y) < 21
            ) {
              occludedByNearerPlanet = true;
              break;
            }
          }
          if (occludedByNearerPlanet) {
            writeOverlayStyle(btn, '', '0', 'none', '1');
            continue;
          }
        }

        galaxyBoxes.push({
          id: planet.id,
          x: gx,
          y: labelY,
          halfW: (ls.isCompactMobile ? 52 : 64) * sc,
          halfH: 11 * sc,
          sc,
          op: alpha.toFixed(2),
          zi: String(
            isSheathed
              ? 135
              : isFlaring
                ? 125
                : Math.max(22, Math.round(88 - dist / 65))
          ),
        });
      }

      const combinedSeeds: ScreenLabelBox[] = [
        ...relaxedClusters.map((c) => ({
          id: `cl-${c.id}`,
          x: c.x,
          y: c.y,
          halfW: c.halfW + 8,
          halfH: c.halfH + 5,
        })),
        ...galaxyBoxes,
      ];

      const relaxedCombined = resolveScreenLabelCollisions(
        combinedSeeds,
        {
          minX: safeLeft,
          maxX: Math.max(safeLeft + 100, safeRight),
          minY: safeTop + 6,
          maxY: Math.max(safeTop + 60, safeBottom - 6),
        },
        3
      );
      const clusterOffset = relaxedClusters.length;
      for (let i = 0; i < galaxyBoxes.length; i++) {
        const box = relaxedCombined[clusterOffset + i];
        const meta = galaxyBoxes[i];
        const btn = galaxyBtnRefs.current[meta.id];
        if (!btn || !box) continue;
        const tf = `translate3d(${box.x.toFixed(1)}px, ${box.y.toFixed(
          1
        )}px, 0) translate(-50%, -50%) scale(${meta.sc.toFixed(2)})`;
        writeOverlayStyle(
          btn,
          tf,
          meta.op,
          Number(meta.op) > 0.25 ? 'auto' : 'none',
          meta.zi
        );
      }

      // 6C. Soft 3D Flight Reticle Previewing Target World & Cross-Disciplinary Bridges
      const retEl = reticleOverlayRef.current;
      if (retEl) {
        const showReticle =
          !suppressDistantLabelsForCards &&
          !ls.pulledCousinStarId &&
          (inFlightNow ||
            Boolean(hoverRef.current.galaxyId) ||
            ctxSnap.tier === 'cluster');
        if (!showReticle) {
          writeOverlayStyle(retEl, '', '0', 'none', '1');
        } else {
          const rp = projectCosmicPointToScreen(
            reticleSnap.targetGalaxy.position,
            cam,
            vw,
            vh
          );
          if (
            !rp.inFront ||
            rp.sx < safeLeft + 24 ||
            rp.sx > safeRight - 24 ||
            rp.sy < safeTop + 20 ||
            rp.sy > safeBottom - 24
          ) {
            writeOverlayStyle(retEl, '', '0', 'none', '1');
          } else {
            const rAlpha = clamp(
              hoverRef.current.galaxyId
                ? 0.96
                : inFlightNow
                  ? 0.92
                  : 0.45 + reticleSnap.alignment01 * 0.5,
              0,
              0.96
            );
            const tf = `translate3d(${rp.sx.toFixed(1)}px, ${rp.sy.toFixed(
              1
            )}px, 0) translate(-50%, -50%)`;
            writeOverlayStyle(retEl, tf, rAlpha.toFixed(2), 'none', '142');
          }
        }
      }

      // 6D. Floating Shared-Principle Labels on Surging Two-Color Gossamer Bridges
      for (const item of ls.floatingBridgeCallouts) {
        const btn = bridgeCalloutBtnRefs.current[item.id];
        if (!btn) continue;
        if (suppressDistantLabelsForCards) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }
        const midWorld = evalQuadraticBezier3D(
          item.fromPos,
          item.ctrlPos,
          item.toPos,
          0.5
        );
        const p = projectCosmicPointToScreen(midWorld, cam, vw, vh);
        if (
          !p.inFront ||
          p.sx < safeLeft + 46 ||
          p.sx > safeRight - 46 ||
          p.sy < safeTop + 20 ||
          p.sy > safeBottom - 20
        ) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }
        let bx = p.sx;
        let by = p.sy;
        for (const clBox of placedClusterMap.values()) {
          if (
            Math.abs(bx - clBox.x) < clBox.halfW + 96 &&
            Math.abs(by - clBox.y) < clBox.halfH + 24
          ) {
            by = by >= clBox.y ? clBox.y + clBox.halfH + 28 : clBox.y - clBox.halfH - 28;
          }
        }
        bx = clamp(bx, safeLeft + 68, safeRight - 68);
        by = clamp(by, safeTop + 22, Math.max(safeTop + 44, safeBottom - 22));
        const tf = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(
          1
        )}px, 0) translate(-50%, -50%)`;
        writeOverlayStyle(btn, tf, '0.92', 'auto', '132');
      }

      // 6E. Angled 3D Cousin Cards Tethered Nearby When Closely Inspecting a Hovering Lesson Card
      const cousinBloomAlpha = ls.isCloseCardInspection
        ? smoothstep(0.35, 0.92, activeGalaxyCardBloom)
        : 0;
      const halfCousinW = ls.isCompactMobile ? 76 : 104;
      const halfCousinH = ls.isCompactMobile ? 36 : 44;

      for (const slot of ls.tetheredCousinSlots) {
        const btn = waypointBtnRefs.current[slot.bridge.id];
        if (!btn) continue;

        if (cousinBloomAlpha <= 0.03 || ls.pulledCousinStarId) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        const p = projectCosmicPointToScreen(slot.tetherWorldPos, cam, vw, vh);
        if (
          !p.inFront ||
          p.sx < 16 ||
          p.sx > safeRight + 10 ||
          p.sy < safeTop - 6 ||
          p.sy > safeBottom - 36
        ) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        const cx = clamp(p.sx, safeLeft + halfCousinW, safeRight - halfCousinW);
        const cy = clamp(
          p.sy,
          safeTop + halfCousinH + 4,
          Math.max(safeTop + halfCousinH + 24, safeBottom - 140)
        );
        const sc = clamp(
          (ls.isCompactMobile ? 0.88 : 0.96) * (0.65 + 0.35 * cousinBloomAlpha),
          0.62,
          1.02
        );
        const tf = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(
          1
        )}px, 0) translate(-50%, -50%) perspective(820px) rotateY(${slot.tiltYawDeg.toFixed(
          1
        )}deg) rotateX(${slot.tiltPitchDeg.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        writeOverlayStyle(
          btn,
          tf,
          (0.97 * cousinBloomAlpha).toFixed(2),
          cousinBloomAlpha > 0.45 ? 'auto' : 'none',
          '912'
        );
      }

      // 7. Step & Render Odie's First-Person Peripheral Arctic Tern Wings
      const isInspectingCardAtRest =
        Boolean(ls.pulledCousinStarId) ||
        Boolean(cardGestureRef.current) ||
        maxSpinSpeed > 0.35 ||
        (ctxSnap.tier === 'galaxy' &&
          !cam.autopilot &&
          !holdNudgeStateRef.current.active &&
          flightMetrics.speed < 18 &&
          Math.abs(flightMetrics.turnRate) < 0.08);

      stepOdieCosmicWings(wingsRef.current, physicsDtSec, {
        speed: flightMetrics.speed,
        turnRate: flightMetrics.turnRate,
        bankRoll: cam.bankRoll,
        isAutopilot: Boolean(cam.autopilot?.active),
        isStrandRide: cam.autopilot?.kind === 'strand-ride',
        isInspectingCard: isInspectingCardAtRest,
        reducedMotion,
      });

      if (odieWingCanvasRef.current && odieWingRendererRef.current) {
        odieWingRendererRef.current.render(
          odieWingCanvasRef.current,
          vw,
          vh,
          wingsRef.current,
          ctxSnap.nearestCluster.accentHex
        );
      }

      webglStage.scheduleNextFrame(tick);
    };

    // Render Frame 0 synchronously on mount so WebGL cosmos & projected labels appear immediately!
    tick(typeof performance !== 'undefined' ? performance.now() : Date.now());

    return () => {
      disposed = true;
      webglStage.dispose();
      webglStageRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout]);

  // ── 3D Sky, Hold + Nudge-to-Accelerate, Wheel & Hovering Card Handlers ───

  const handleCardPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    star: CosmicStarNode
  ) => {
    e.stopPropagation();
    setHasExploredYet(true);
    let body = spinBodiesRef.current.get(star.id);
    if (!body) {
      body = createCardSpinBodyState();
      spinBodiesRef.current.set(star.id, body);
    }

    tactileRef.current?.unlock(soundMuted);
    const { caughtFastSpin, initialSpeed } = beginCardGrab(body);
    tactileRef.current?.onCardGrab(caughtFastSpin, initialSpeed, soundMuted);
    if (odieSpinObsRef.current) {
      odieSpinObsRef.current.grabNonce += 1;
    }

    cardGestureRef.current = {
      starId: star.id,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTs: performance.now(),
      isSpinDragging: false,
      wasFastAtGrab: caughtFastSpin,
    };
  };

  const handleCardPointerMove = (
    e: React.PointerEvent<HTMLButtonElement>,
    star: CosmicStarNode
  ) => {
    const g = cardGestureRef.current;
    if (!g || g.starId !== star.id || g.pointerId !== e.pointerId) return;

    const total = Math.hypot(e.clientX - g.startX, e.clientY - g.startY);
    if (!g.isSpinDragging && total > 7) {
      g.isSpinDragging = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic test pointers
      }
    }

    if (g.isSpinDragging) {
      const body = spinBodiesRef.current.get(star.id);
      if (body) {
        const now = performance.now();
        const dtSec = clamp((now - g.lastTs) / 1000, 0.004, 0.064);
        const rect = e.currentTarget.getBoundingClientRect();
        const localNx =
          rect.width > 0
            ? ((e.clientX - rect.left) / rect.width) * 2 - 1
            : 0;
        const localNy =
          rect.height > 0
            ? ((e.clientY - rect.top) / rect.height) * 2 - 1
            : 0;

        applyCardPointerDrag(body, {
          dxPx: e.clientX - g.lastX,
          dyPx: e.clientY - g.lastY,
          dtSec,
          localNx,
          localNy,
          cardWidthPx: rect.width || 200,
          cardHeightPx: rect.height || 186,
          reducedMotion,
        });
        g.lastX = e.clientX;
        g.lastY = e.clientY;
        g.lastTs = now;
      }
    }
  };

  const handleCardPointerUpOrCancel = (
    e: React.PointerEvent<HTMLButtonElement>,
    star: CosmicStarNode
  ) => {
    const g = cardGestureRef.current;
    if (!g || g.starId !== star.id || g.pointerId !== e.pointerId) return;

    const body = spinBodiesRef.current.get(star.id);
    if (body) {
      endCardGrab(body);
    }

    if (g.isSpinDragging || g.wasFastAtGrab) {
      suppressCardClickUntilRef.current = performance.now() + 180;
    }
    cardGestureRef.current = null;
  };

  const handleCardClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    star: CosmicStarNode
  ) => {
    e.stopPropagation();
    if (performance.now() < suppressCardClickUntilRef.current) {
      return;
    }

    const cam = cameraRef.current;
    const distToCard = vec3Distance(cam.pos, star.position);
    const isCloseAndFocused =
      star.id === pulledCousinStarId ||
      (star.id === focusedStarId && isCloseCardInspection && distToCard <= 195);

    // Clicking a small distant hovering card flies Odie close so it enlarges smoothly!
    // Clicking an already-close focused card opens the lesson!
    if (!isCloseAndFocused) {
      handleFocusStarCard(star);
      return;
    }

    const r = e.currentTarget.getBoundingClientRect();
    onOpenLesson(star.id, {
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
    });
  };

  // Stage-level 360° Free-Look Pan, Mobile "Hold + Nudge-to-Accelerate", Pinch, Wheel & Raycast Autopilot
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-web-hud="true"], button')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    const d = skyDragRef.current;
    d.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (d.pointers.size === 1) {
      const now = performance.now();
      d.primaryId = e.pointerId;
      d.startX = e.clientX;
      d.startY = e.clientY;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.downTs = now;
      d.lastTs = now;
      d.isDragging = false;
      d.isHoldNudge = false;
      clearHoldTimer();

      // Mobile / Touch (and intentional press-and-hold on open space):
      // Holding stationary for >= 180ms engages "Hold + Nudge-to-Accelerate" toward your finger!
      const isTouchOrPen = e.pointerType !== 'mouse';
      let hitCelestialOnMouseDown = false;
      if (!isTouchOrPen && stageRef.current && webglStageRef.current) {
        const hit = webglStageRef.current.raycastTarget(
          e.clientX,
          e.clientY,
          stageRef.current.getBoundingClientRect()
        );
        hitCelestialOnMouseDown = Boolean(hit);
      }

      if (isTouchOrPen || !hitCelestialOnMouseDown) {
        const downPointerId = e.pointerId;
        const anchorX = e.clientX;
        const anchorY = e.clientY;
        d.holdTimerId = window.setTimeout(() => {
          if (
            d.primaryId !== downPointerId ||
            d.pointers.size !== 1 ||
            d.isDragging
          ) {
            return;
          }
          const pt = d.pointers.get(downPointerId);
          if (!pt) return;
          const drift = Math.hypot(pt.x - anchorX, pt.y - anchorY);
          if (drift > HOLD_NUDGE_SLOP_PX) return;

          d.isHoldNudge = true;
          d.holdTimerId = null;
          setHasExploredYet(true);
          if (cameraRef.current.autopilot) {
            cameraRef.current.autopilot = null;
          }

          const host = stageRef.current;
          const vw = host ? host.clientWidth : window.innerWidth;
          const vh = host ? host.clientHeight : window.innerHeight;
          const hn = evaluateHoldNudgeThrottle(
            anchorX,
            anchorY,
            pt.x,
            pt.y,
            vw,
            vh
          );
          holdNudgeStateRef.current = hn;
          syncHoldRingVisual(true, anchorX, anchorY, pt.x, pt.y, hn.throttle);
          try {
            stageRef.current?.setPointerCapture(downPointerId);
          } catch {
            // Ignore synthetic test pointers
          }
        }, HOLD_NUDGE_ENGAGE_MS);
      }
    } else if (d.pointers.size === 2) {
      clearHoldTimer();
      d.isHoldNudge = false;
      holdNudgeStateRef.current.active = false;
      syncHoldRingVisual(false);
      const pts = Array.from(d.pointers.values());
      d.pinchLastDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      d.isDragging = true;
      setHasExploredYet(true);
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = skyDragRef.current;
    if (!d.pointers.has(e.pointerId)) {
      if (
        e.pointerType === 'mouse' &&
        stageRef.current &&
        webglStageRef.current &&
        !(e.target as HTMLElement).closest('button, [data-web-hud="true"]')
      ) {
        const hit = webglStageRef.current.raycastTarget(
          e.clientX,
          e.clientY,
          stageRef.current.getBoundingClientRect()
        );
        hoverRef.current.subjectId =
          hit?.kind === 'cluster' ? (hit.subjectId ?? null) : null;
        hoverRef.current.galaxyId =
          hit?.kind === 'galaxy' ? (hit.galaxyId ?? null) : null;
        hoverRef.current.streamId =
          hit?.kind === 'stream' ? (hit.streamId ?? null) : null;
      }
      return;
    }

    d.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const cam = cameraRef.current;

    if (d.pointers.size === 2) {
      const pts = Array.from(d.pointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (d.pinchLastDist > 10) {
        const pinchDelta = dist - d.pinchLastDist;
        const ctxSnap = evaluateCosmicContext(layout, cam);
        const midX = (pts[0].x + pts[1].x) * 0.5;
        const midY = (pts[0].y + pts[1].y) * 0.5;
        const pinchRay = computeWorldRayFromScreenPoint(
          cam,
          midX,
          midY,
          viewport.w,
          viewport.h
        );
        applyCosmicDepthThrust(
          cam,
          clamp(pinchDelta * 14.5, -620, 620),
          ctxSnap.nearestGalaxyDist,
          null,
          pinchRay,
          ctxSnap.nearestStarDist
        );
      }
      d.pinchLastDist = dist;
      return;
    }

    if (e.pointerId !== d.primaryId) return;

    // Active Mobile "Hold + Nudge-to-Accelerate": vertical nudge controls forward/boost/reverse throttle
    // while finger position steers Odie's wings smoothly across 3D space!
    if (d.isHoldNudge) {
      const hn = evaluateHoldNudgeThrottle(
        d.startX,
        d.startY,
        e.clientX,
        e.clientY,
        viewport.w,
        viewport.h
      );
      holdNudgeStateRef.current = hn;
      syncHoldRingVisual(
        true,
        d.startX,
        d.startY,
        e.clientX,
        e.clientY,
        hn.throttle
      );
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.lastTs = performance.now();
      return;
    }

    const total = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
    const now = performance.now();
    const dtSec = clamp((now - d.lastTs) / 1000, 0.004, 0.064);

    if (!d.isDragging && total > HOLD_NUDGE_SLOP_PX) {
      clearHoldTimer();
      d.isDragging = true;
      setHasExploredYet(true);
      try {
        stageRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic test pointers
      }
    }

    if (d.isDragging) {
      applyCosmicLookDrag(
        cam,
        e.clientX - d.lastX,
        e.clientY - d.lastY,
        Math.min(viewport.w, viewport.h),
        dtSec
      );
    }

    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastTs = now;
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = skyDragRef.current;
    clearHoldTimer();

    const holdMs = performance.now() - d.downTs;
    const totalMove = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
    const wasQuickSkyTap =
      d.primaryId === e.pointerId &&
      !d.isDragging &&
      (!d.isHoldNudge || (holdMs < 320 && totalMove <= HOLD_NUDGE_SLOP_PX));

    d.pointers.delete(e.pointerId);
    if (d.pointers.size === 0) {
      d.primaryId = null;
      d.isDragging = false;
      d.isHoldNudge = false;
      d.pinchLastDist = 0;
      holdNudgeStateRef.current.active = false;
      syncHoldRingVisual(false);
    }

    if (
      wasQuickSkyTap &&
      stageRef.current &&
      webglStageRef.current &&
      !(e.target as HTMLElement).closest('button, [data-web-hud="true"]')
    ) {
      const hit = webglStageRef.current.raycastTarget(
        e.clientX,
        e.clientY,
        stageRef.current.getBoundingClientRect()
      );
      if (hit?.kind === 'galaxy' && hit.galaxyId) {
        handleFlyToGalaxy(hit.galaxyId);
      } else if (hit?.kind === 'cluster' && hit.subjectId) {
        handleFlyToCluster(hit.subjectId);
      } else if (hit?.kind === 'stream' && hit.bridgeId) {
        const br = graph.bridgeById[hit.bridgeId];
        if (br) {
          setSelectedBridgeId(br.id);
          handleRideGossamerStrand(br);
        }
      }
    }
  };

  const handleStageWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-web-hud="true"]')) return;
    setHasExploredYet(true);
    const cam = cameraRef.current;
    const ctxSnap = evaluateCosmicContext(layout, cam);
    const cursorRayDir = computeWorldRayFromScreenPoint(
      cam,
      e.clientX,
      e.clientY,
      viewport.w,
      viewport.h
    );
    const attractorTarget =
      (isCloseCardInspection &&
        focusedStarId &&
        layout.starById[focusedStarId]?.position) ||
      (focusedGalaxyId &&
        layout.galaxyById[focusedGalaxyId]?.cardCrescentCenter) ||
      (hoverRef.current.galaxyId &&
        layout.galaxyById[hoverRef.current.galaxyId]?.position) ||
      (hoverRef.current.subjectId &&
        layout.clusterById[hoverRef.current.subjectId]?.position) ||
      null;

    applyCosmicDepthThrust(
      cam,
      clamp(-e.deltaY * 1.45, -420, 420),
      ctxSnap.nearestGalaxyDist,
      attractorTarget,
      cursorRayDir,
      ctxSnap.nearestStarDist
    );
  };

  // Derived HUD Labels
  const activeCluster = focusedSubjectId ? layout.clusterById[focusedSubjectId] : null;
  const activeGalaxy = focusedGalaxyId ? layout.galaxyById[focusedGalaxyId] : null;
  const activeStar = focusedStarId ? layout.starById[focusedStarId] : null;
  const reticleGalaxy = layout.galaxyById[reticleGalaxyId] ?? layout.galaxies[0];
  const reticleCluster = reticleGalaxy
    ? layout.clusterById[reticleGalaxy.subjectId]
    : null;

  const canPullBack =
    cosmicTier !== 'supercluster' ||
    Boolean(
      focusedSubjectId ||
        focusedGalaxyId ||
        isCloseCardInspection ||
        pulledCousinStarId
    );

  const stepBackLabel = pulledCousinStarId
    ? 'Release'
    : isCloseCardInspection
      ? 'High Orbit'
      : cosmicTier === 'galaxy' && activeCluster
        ? `${activeCluster.shortName} Sun`
        : 'Center';

  const activeStarIndexInGalaxy =
    activeGalaxy && focusedStarId
      ? Math.max(0, activeGalaxy.starIds.indexOf(focusedStarId))
      : 0;

  const activeBridgeIdx = activeBridge
    ? Math.max(
        0,
        contextualBridges.findIndex((b) => b.id === activeBridge.id)
      )
    : 0;

  return (
    <div
      ref={stageRef}
      data-testid="interdisciplinary-web-view"
      data-cosmic-tier={cosmicTier}
      data-close-card={isCloseCardInspection ? 'true' : 'false'}
      data-autopilot={isCameraInFlight ? 'true' : 'false'}
      data-comparing={pulledCousinStarId ? 'true' : 'false'}
      data-sheath-galaxy={sheathGalaxyIdState ?? 'none'}
      onPointerDown={handleStagePointerDown}
      onPointerMove={handleStagePointerMove}
      onPointerUp={handleStagePointerUp}
      onPointerCancel={handleStagePointerUp}
      onWheel={handleStageWheel}
      className="relative flex h-dvh w-full touch-none flex-col justify-between overflow-hidden bg-[#02050E] text-[#F8F4EC] select-none"
    >
      {/* Layer 1: Three.js WebGL 360° Galactic Observatory (8 Subject Suns, 60 Sunlit Rotating Planets, Moon-Glints & Gossamer Web) */}
      <div
        ref={webglMountRef}
        data-testid="cosmic-webgl-mount"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />

      {/* Layer 2A: GPU-Projected Semantic 3D Celestial Anchors (8 Subject Suns, 60 Subtopic Worlds, Reticle & Bridge Callouts) */}
      <div
        aria-label="3D Subject Suns, Orbiting Subtopic Worlds, and Shared-Principle Gossamer Bridges"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      >
        {/* 8 Subject Sun Crests */}
        {layout.clusters.map((sun) => {
          const prog = progressOverlay.clusterState[sun.subjectId];
          const isSelected = focusedSubjectId === sun.subjectId;
          return (
            <button
              key={sun.subjectId}
              ref={(el) => {
                clusterBtnRefs.current[sun.subjectId] = el;
              }}
              type="button"
              data-testid={`web-cluster-${sun.subjectId}`}
              aria-label={`${sun.name} Sun: ${sun.galaxyIds.length} orbiting subtopic worlds, ${sun.crossBridgeCount} interdisciplinary connections`}
              onMouseEnter={() => {
                hoverRef.current.subjectId = sun.subjectId;
              }}
              onMouseLeave={() => {
                if (hoverRef.current.subjectId === sun.subjectId) {
                  hoverRef.current.subjectId = null;
                }
              }}
              onClick={() => handleFlyToCluster(sun.subjectId)}
              style={{
                opacity: 0,
                left: 0,
                top: 0,
                borderColor: isSelected ? '#F3C979' : `${sun.accentHex}5E`,
                boxShadow: isSelected
                  ? '0 10px 28px rgba(0,0,0,0.82), 0 0 20px -4px rgba(243,201,121,0.45)'
                  : undefined,
              }}
              className={`group absolute flex min-h-[36px] flex-col items-center rounded-lg border px-2.5 py-1 text-center transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none sm:min-h-[42px] sm:rounded-xl sm:px-3.5 sm:py-1.5 ${
                isSelected
                  ? 'bg-[#0A182D]/95'
                  : 'bg-[#050E1D]/88 hover:border-[#F3C979]/80 hover:bg-[#0B1B32]/95'
              }`}
            >
              <span className="font-display text-[12px] font-bold tracking-[0.015em] whitespace-nowrap text-[#FFF9EE] sm:text-[13.5px]">
                {isCompactMobile ? sun.shortName : sun.name}
              </span>
              <span className="mt-0.5 font-mono text-[9px] whitespace-nowrap text-[#B8C7D8]/92 tabular-nums sm:text-[10px]">
                {prog && prog.completedCount > 0
                  ? `${prog.completedCount}/${prog.totalCount} · ${sun.galaxyIds.length} worlds`
                  : isCompactMobile
                    ? `${sun.galaxyIds.length} worlds`
                    : `${sun.galaxyIds.length} worlds · ${sun.crossBridgeCount} bridges`}
              </span>
            </button>
          );
        })}

        {/* 60 Orbiting Subtopic World Names */}
        {layout.galaxies.map((planet) => {
          const st = progressOverlay.subtopicState[planet.id];
          const isSelected = focusedGalaxyId === planet.id;
          const isSheathed = sheathGalaxyIdState === planet.id;
          return (
            <button
              key={planet.id}
              ref={(el) => {
                galaxyBtnRefs.current[planet.id] = el;
              }}
              type="button"
              data-testid={`web-subtopic-${planet.id}`}
              data-gossamer-state="idle"
              aria-label={`${planet.cleanTitle} world (${getSubjectById(planet.subjectId)?.name ?? planet.subjectId} Sun): ${planet.starIds.length} hovering lesson cards, ${planet.crossBridgeCount} cousin bridges`}
              onMouseEnter={() => {
                hoverRef.current.galaxyId = planet.id;
              }}
              onMouseLeave={() => {
                if (hoverRef.current.galaxyId === planet.id) {
                  hoverRef.current.galaxyId = null;
                }
              }}
              onClick={() => handleFlyToGalaxy(planet.id)}
              style={{ opacity: 0, left: 0, top: 0 }}
              className={`absolute flex min-h-[20px] max-w-[142px] items-center gap-1 rounded px-1.5 py-0.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none data-[gossamer-state=flare]:bg-[#071528]/86 data-[gossamer-state=flare]:font-semibold data-[gossamer-state=flare]:text-[#FFF3D4] data-[gossamer-state=sheath]:border-b data-[gossamer-state=sheath]:border-[#F3C979]/80 data-[gossamer-state=sheath]:bg-[#08192F]/90 data-[gossamer-state=sheath]:font-semibold data-[gossamer-state=sheath]:text-[#FFF9E8] sm:max-w-[162px] ${
                isSelected || isSheathed
                  ? 'border-b border-[#F3C979]/85 bg-[#08192F]/90 font-semibold text-[#FFF9E8]'
                  : 'bg-transparent text-[#CBD5E1]/94 hover:bg-[#08192F]/84 hover:text-[#FFF8EA]'
              }`}
            >
              {st?.state === 'completed' ? (
                <Check className="h-2.5 w-2.5 shrink-0 text-[#F3C979]" aria-hidden="true" />
              ) : (
                <span
                  style={{ color: planet.accentHex }}
                  className="shrink-0 font-mono text-[8.5px] font-semibold tabular-nums [text-shadow:0_1px_4px_rgba(0,0,0,0.98),0_0_8px_rgba(0,0,0,0.95)]"
                >
                  {String(planet.number).padStart(2, '0')}
                </span>
              )}
              <span className="truncate text-[9.5px] font-medium whitespace-nowrap [text-shadow:0_1px_4px_rgba(0,0,0,0.98),0_0_10px_rgba(0,0,0,0.95)] sm:text-[10px]">
                {planet.shortLabel}
              </span>
            </button>
          );
        })}

        {/* Soft 3D Flight Reticle Previewing Target Orbiting World & Cousin Bridges */}
        {reticleGalaxy && (
          <div
            ref={reticleOverlayRef}
            data-testid="cosmic-flight-reticle"
            aria-hidden="true"
            style={{ opacity: 0, left: 0, top: 0 }}
            className="pointer-events-none absolute flex flex-col items-center"
          >
            <div className="relative h-14 w-14 sm:h-16 sm:w-16">
              <span className="absolute top-0 left-0 h-3 w-3 rounded-tl-md border-t-2 border-l-2 border-[#F3C979]" />
              <span className="absolute top-0 right-0 h-3 w-3 rounded-tr-md border-t-2 border-r-2 border-[#F3C979]" />
              <span className="absolute bottom-0 left-0 h-3 w-3 rounded-bl-md border-b-2 border-l-2 border-[#F3C979]" />
              <span className="absolute right-0 bottom-0 h-3 w-3 rounded-br-md border-r-2 border-b-2 border-[#F3C979]" />
            </div>
            <div className="mt-4 flex max-w-[236px] flex-col items-center rounded-lg border border-[#F3C979]/55 bg-[#050E1D]/94 px-3 py-1.5 text-center shadow-[0_10px_26px_rgba(0,0,0,0.82)] sm:max-w-[272px]">
              <span className="font-mono text-[9px] font-semibold whitespace-nowrap text-[#F3C979]">
                {isCameraInFlight && focusedGalaxyId === reticleGalaxy.id
                  ? `Approaching · ${reticleCluster?.shortName ?? ''} World`
                  : `${reticleCluster?.shortName ?? ''} World`}
              </span>
              <span className="font-display w-full truncate text-[11.5px] font-bold text-[#FFF8E8] sm:text-xs">
                {reticleGalaxy.cleanTitle}
              </span>
              <span className="font-mono text-[9px] whitespace-nowrap text-[#B8C7D8] tabular-nums">
                {reticleGalaxy.starIds.length} hovering cards · {reticleGalaxy.crossBridgeCount} cousin bridges
              </span>
            </div>
          </div>
        )}

        {/* Floating Shared-Principle Labels on Surging Two-Color Gossamer Bridges */}
        {floatingBridgeCallouts.map((item) => (
          <button
            key={item.id}
            ref={(el) => {
              bridgeCalloutBtnRefs.current[item.id] = el;
            }}
            type="button"
            data-testid={`cosmic-bridge-label-${item.bridge.id}`}
            aria-label={`Shared principle ${item.label} (${item.pairLabel}): click to fly along this gossamer bridge`}
            onClick={() => {
              setSelectedBridgeId(item.bridge.id);
              handleRideGossamerStrand(item.bridge);
            }}
            style={{
              opacity: 0,
              left: 0,
              top: 0,
              borderColor: `${item.colorA}55`,
            }}
            className="absolute flex max-w-[172px] flex-col items-center rounded-md border bg-[#040B18]/88 px-2 py-0.5 text-center shadow-[0_6px_16px_rgba(0,0,0,0.72)] transition-colors hover:border-[#F3C979] hover:bg-[#0B1B32]/95 focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none sm:max-w-[196px]"
          >
            <span className="w-full truncate text-[9.5px] font-semibold whitespace-nowrap text-[#FFF4D6] sm:text-[10px]">
              {item.label}
            </span>
            <span className="font-mono text-[8.5px] whitespace-nowrap text-[#94A3B8]">
              {item.pairLabel}
            </span>
          </button>
        ))}

        {/* Tethered Angled 3D Cousin Cards Floating Nearby When Closely Inspecting a Hovering Lesson Card */}
        {tetheredCousinSlots.map((slot) => {
          const cousinSubj = getSubjectById(slot.cousinSubjectId);
          const cousinSubjName =
            cousinSubj?.shortName ?? cousinSubj?.name ?? 'Cousin';
          const isCurrentBridge = activeBridge?.id === slot.bridge.id;
          const rimTiltSign = slot.tiltYawDeg >= 0 ? -1 : 1;
          return (
            <button
              key={slot.bridge.id}
              ref={(el) => {
                waypointBtnRefs.current[slot.bridge.id] = el;
              }}
              type="button"
              data-testid={`cosmic-cousin-card-${slot.bridge.id}`}
              aria-label={`Cousin Card in ${cousinSubjName}: ${slot.cousinStar.lesson.title}. Shared principle: ${slot.bridge.bridgeTitle}. Click to pull side by side and spell out connection.`}
              onClick={(e) => {
                e.stopPropagation();
                handlePullCousinCardSideBySide(slot.bridge, slot.tetherWorldPos);
              }}
              style={{
                opacity: 0,
                left: 0,
                top: 0,
                borderColor: isCurrentBridge
                  ? '#F3C979'
                  : `${slot.cousinStar.accentHex}99`,
                boxShadow: `${rimTiltSign * 4}px 5px 0px ${slot.cousinStar.accentHex}44, 0 14px 30px rgba(0,0,0,0.82)`,
              }}
              className="group absolute flex w-[148px] flex-col gap-1 rounded-xl border bg-[#071427]/96 px-2.5 py-2 text-left text-[#F8F4EC] transition-colors hover:border-[#F3C979] hover:bg-[#0C1D36]/98 focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none sm:w-[206px] sm:px-3 sm:py-2.5"
            >
              <span className="flex items-center justify-between gap-1 font-mono text-[9px] whitespace-nowrap text-[#B8C7D8] sm:text-[9.5px]">
                <span className="truncate">
                  <span className="text-[#F3C979]">Cousin</span>
                  <span aria-hidden="true"> · </span>
                  <span
                    style={{ color: slot.cousinStar.accentHex }}
                    className="font-semibold"
                  >
                    {cousinSubjName}
                  </span>
                </span>
                <span className="hidden shrink-0 text-[8.5px] text-[#F3C979] opacity-85 group-hover:opacity-100 sm:inline">
                  Compare ⇄
                </span>
              </span>

              <span className="font-display line-clamp-2 text-[11px] leading-[1.22] font-semibold text-[#FFF8EC] sm:text-[12.5px]">
                {slot.cousinStar.lesson.title}
              </span>

              <span className="truncate font-mono text-[8.5px] text-[#CBD5E1] sm:text-[9.5px]">
                <span className="text-[#F3C979]" aria-hidden="true">
                  ⇄{' '}
                </span>
                <span>{slot.bridge.bridgeTitle}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Layer 2B: Zero-G Hovering 3D Lesson Cards (Small at High-Orbit Overlook -> Large via Real Perspective as Odie Approaches) */}
      <div
        style={{ perspective: '1080px', perspectiveOrigin: '50% 50%' }}
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      >
        {effectiveMountedStarIds.map((starId) => {
          const star = layout.starById[starId];
          if (!star) return null;
          const { lesson, subjectId } = star;
          const subj = getSubjectById(subjectId);
          const planet = layout.galaxyById[star.galaxyId];
          const rec = progress.lessons[lesson.id];
          const isCompleted = Boolean(rec?.completed);
          const totalSteps = Math.max(1, lesson.steps.length);
          const reachedSteps = isCompleted
            ? totalSteps
            : Math.min(totalSteps, (rec?.highestStepIndex ?? -1) + 1);
          const stepPct = Math.round((Math.max(0, reachedSteps) / totalSteps) * 100);

          const isFocusedClose = isCloseCardInspection && star.id === focusedStarId;
          const isPulledCousin = star.id === pulledCousinStarId;
          const cardStatus = isCompleted
            ? 'done'
            : reachedSteps > 0 || isPulledCousin
              ? 'up-next'
              : 'active';

          const preview = resolveLessonPhenomenonPreview(lesson);
          const primaryBridge =
            (isPulledCousin && activeBridge) ||
            (isFocusedClose && activeBridge) ||
            (star.primaryBridgeId ? graph.bridgeById[star.primaryBridgeId] : null);

          const cousinSubjId = primaryBridge
            ? primaryBridge.sourceSubjectId === subjectId
              ? primaryBridge.targetSubjectId
              : primaryBridge.sourceSubjectId
            : null;
          const cousinSubj = cousinSubjId ? getSubjectById(cousinSubjId) : null;

          const cousinSubjNames: string[] = [];
          for (const bid of star.bridgeIds) {
            const br = graph.bridgeById[bid];
            if (!br) continue;
            const otherSubjId =
              br.sourceSubjectId === subjectId
                ? br.targetSubjectId
                : br.sourceSubjectId;
            if (otherSubjId === subjectId) continue;
            const otherName = getSubjectById(otherSubjId)?.shortName;
            if (otherName && !cousinSubjNames.includes(otherName)) {
              cousinSubjNames.push(otherName);
            }
          }
          const cousinCardLine =
            cousinSubjNames.length === 0
              ? planet?.shortLabel ?? ''
              : cousinSubjNames.length === 1
                ? `Cousin · ${cousinSubjNames[0]}`
                : `Cousins · ${cousinSubjNames.slice(0, 2).join(', ')}${
                    cousinSubjNames.length > 2
                      ? ` +${cousinSubjNames.length - 2}`
                      : ''
                  }`;

          const titleLen = lesson.title.length;
          const titleClass = isCompactMobile
            ? titleLen > 46
              ? 'text-[11px] leading-[1.18] line-clamp-2'
              : 'text-[11.5px] leading-[1.20] line-clamp-2'
            : titleLen > 48
              ? 'text-[12px] leading-[1.20] line-clamp-2'
              : 'text-[13px] leading-[1.22] line-clamp-2';

          return (
            <button
              key={star.id}
              ref={(el) => {
                starCardBtnRefs.current[star.id] = el;
              }}
              type="button"
              data-testid={`cosmic-star-card-${star.id}`}
              data-card-status={cardStatus}
              data-focused={isFocusedClose || isPulledCousin ? 'true' : 'false'}
              data-grabbed="false"
              data-spin-active="false"
              data-rear-visible="false"
              data-overdrive="false"
              aria-label={`${lesson.title} (${subj?.name ?? subjectId}): lesson ${
                star.indexInGalaxy + 1
              } of ${star.totalInGalaxy}${
                cousinSubjNames.length > 0
                  ? `, connected to ${cousinSubjNames.join(', ')}`
                  : ''
              }. ${
                isFocusedClose || isPulledCousin
                  ? 'Click to open lesson, or drag to spin 3D card.'
                  : 'Click to fly up to this hovering 3D card, or drag to spin.'
              }`}
              onPointerDown={(e) => handleCardPointerDown(e, star)}
              onPointerMove={(e) => handleCardPointerMove(e, star)}
              onPointerUp={(e) => handleCardPointerUpOrCancel(e, star)}
              onPointerCancel={(e) => handleCardPointerUpOrCancel(e, star)}
              onClick={(e) => handleCardClick(e, star)}
              style={
                {
                  opacity: 0,
                  left: 0,
                  top: 0,
                  '--card-accent': star.accentHex,
                  '--card-secondary': star.secondaryHex,
                } as React.CSSProperties
              }
              className="odyssey-spatial-card-btn absolute h-[176px] w-[160px] rounded-2xl text-left focus-visible:outline-none sm:h-[202px] sm:w-[208px]"
            >
              {/* High-Speed Kugel Overdrive Prismatic Halo */}
              <span aria-hidden="true" className="odyssey-monolith-overdrive-halo" />

              {/* 7 Parallel Laminated Volumetric Z-Slices (-6px .. +6px) for 16px Solid Extrusion */}
              <span
                aria-hidden="true"
                className="odyssey-monolith-slice odyssey-monolith-slice-outer odyssey-monolith-slice-z-n6"
              />
              <span
                aria-hidden="true"
                className="odyssey-monolith-slice odyssey-monolith-slice-outer odyssey-monolith-slice-z-n4 odyssey-monolith-spin-detail"
              />
              <span
                aria-hidden="true"
                className="odyssey-monolith-slice odyssey-monolith-slice-outer odyssey-monolith-slice-z-n2 odyssey-monolith-spin-detail"
              />
              <span
                aria-hidden="true"
                className="odyssey-monolith-slice odyssey-monolith-slice-core odyssey-monolith-slice-z-0"
              />
              <span
                aria-hidden="true"
                className="odyssey-monolith-slice odyssey-monolith-slice-outer odyssey-monolith-slice-z-p2 odyssey-monolith-spin-detail"
              />
              <span
                aria-hidden="true"
                className="odyssey-monolith-slice odyssey-monolith-slice-outer odyssey-monolith-slice-z-p4 odyssey-monolith-spin-detail"
              />
              <span
                aria-hidden="true"
                className="odyssey-monolith-slice odyssey-monolith-slice-outer odyssey-monolith-slice-z-p6 odyssey-monolith-spin-detail"
              />

              {/* Z = +8px Smoked Dark Spatial Glass Front Face */}
              <span className="odyssey-spatial-glass flex h-full w-full flex-col justify-between rounded-2xl p-2.5 sm:p-3">
                <span className="odyssey-spatial-parallax-copy flex h-full flex-col justify-between">
                  <span className="flex items-center justify-between gap-1 font-mono text-[9.5px] tracking-tight text-[#CBD5E1] tabular-nums">
                    <span className="truncate">
                      <span style={{ color: star.accentHex }} className="font-semibold">
                        {subj?.shortName ?? subj?.name}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="text-[#F3C979]">
                        {isPulledCousin
                          ? 'Cousin Card'
                          : `${String(star.indexInGalaxy + 1).padStart(2, '0')}/${String(
                              star.totalInGalaxy
                            ).padStart(2, '0')}`}
                      </span>
                    </span>
                    {isCompleted && (
                      <span className="shrink-0 text-[#F3C979]">Done</span>
                    )}
                  </span>

                  {/* Live 16:9 Animated Scientific Phenomenon Diagram */}
                  <PhenomenonPreviewCard
                    spec={preview}
                    isEnergized={isFocusedClose || isPulledCousin}
                    className="my-1 h-[56px] w-full shrink-0 sm:h-[70px]"
                  />

                  <span className="flex flex-col gap-0.5">
                    <span
                      className={`font-display block font-semibold tracking-[-0.01em] text-[#F8F4EC] ${titleClass}`}
                    >
                      {lesson.title}
                    </span>
                    {cousinCardLine && (
                      <span className="block truncate font-mono text-[8.5px] text-[#B8C7D8] sm:text-[9px]">
                        {cousinCardLine}
                      </span>
                    )}
                  </span>

                  <span className="mt-0.5 flex items-center justify-between gap-2">
                    <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/12">
                      <span
                        style={{
                          width: `${Math.max(
                            isFocusedClose || isPulledCousin ? 18 : 8,
                            stepPct
                          )}%`,
                          backgroundColor: isCompleted ? '#F3C979' : star.accentHex,
                        }}
                        className="block h-full rounded-full"
                      />
                    </span>
                    <span className="shrink-0 font-mono text-[9px] text-[#94A3B8] tabular-nums">
                      {isFocusedClose || isPulledCousin ? (
                        <span className="font-semibold text-[#F3C979]">Open →</span>
                      ) : (
                        <span className="text-[#E2E8F0]">Fly in →</span>
                      )}
                    </span>
                  </span>
                </span>
              </span>

              {/* Z = -8px Engraved Rear Monument Tablet Face: Spelled-Out Shared Principle & Explanation */}
              <span className="odyssey-monolith-rear flex-col justify-between p-2.5 text-left sm:p-3">
                <span className="font-mono text-[9px] font-semibold tracking-wider text-[#F3C979]">
                  Shared Principle
                  {cousinSubj ? ` · ${cousinSubj.shortName}` : ''}
                </span>
                {primaryBridge ? (
                  <span className="my-auto flex flex-col gap-1 overflow-hidden py-1">
                    <span className="font-display line-clamp-2 text-[11px] leading-snug font-semibold text-[#FFF4D2] sm:text-[12px]">
                      {primaryBridge.bridgeTitle}
                    </span>
                    <span className="line-clamp-4 text-[9.5px] leading-[1.34] text-[#D6E1EE] sm:text-[10px]">
                      {renderScientificText(
                        primaryBridge.explanation,
                        `rear-${star.id}`
                      )}
                    </span>
                  </span>
                ) : (
                  <span className="my-auto text-[10.5px] leading-relaxed text-[#CBD5E1]">
                    Explore how {lesson.title} connects across disciplines.
                  </span>
                )}
                <span className="font-mono text-[8.5px] text-[#94A3B8]">
                  Drag to spin · Tap front to open
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Layer 3A: Foreground First-Person Odie Peripheral Arctic Tern Wingtips & Starlight Slipstreams */}
      <canvas
        ref={odieWingCanvasRef}
        data-testid="cosmic-odie-wings-canvas"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-25 h-full w-full"
      />

      {/* Layer 3B: Tactile "Hold + Nudge-to-Accelerate" Starlight Touch-Vector Ring */}
      <div
        ref={holdRingContainerRef}
        data-testid="cosmic-hold-nudge-ring"
        aria-hidden="true"
        style={{ opacity: 0, left: 0, top: 0 }}
        className="pointer-events-none absolute z-25 flex flex-col items-center transition-opacity duration-150"
      >
        <svg width="128" height="128" viewBox="0 0 128 128" className="overflow-visible">
          <circle
            cx="64"
            cy="64"
            r="34"
            fill="rgba(5, 14, 29, 0.48)"
            stroke="rgba(243, 201, 121, 0.72)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <circle
            cx="64"
            cy="64"
            r="5"
            fill="rgba(243, 201, 121, 0.92)"
          />
          <line
            ref={holdVectorLineRef}
            x1="64"
            y1="64"
            x2="64"
            y2="64"
            stroke="#2DD4BF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle
            ref={holdTipDotRef}
            cx="64"
            cy="64"
            r="6.5"
            fill="#2DD4BF"
            stroke="#FFF8EA"
            strokeWidth="1.5"
          />
        </svg>
        <span
          ref={holdLabelRef}
          className="-mt-2 rounded-md border border-[#F3C979]/45 bg-[#050E1D]/92 px-2 py-0.5 font-mono text-[9.5px] font-semibold whitespace-nowrap text-[#FFF4D2] shadow-[0_6px_16px_rgba(0,0,0,0.75)]"
        >
          Gentle Glide · Nudge ↑ faster
        </span>
      </div>

      {/* Layer 3C: Minimal Floating Top Controls + Quiet Auto-Fading Orientation Whisper */}
      <div
        data-web-hud="true"
        className="pointer-events-none relative z-30 flex shrink-0 flex-col gap-1.5 px-2.5 pt-2 sm:px-5 sm:pt-3.5"
      >
        <div className="flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Top-Left: Odyssey Perch Wordmark + Mode Switch + Scale Trail */}
          <div
            data-testid="cosmic-top-left-bar"
            className="pointer-events-auto flex min-w-0 items-center gap-2"
          >
            <div className="flex items-center gap-1.5 rounded-xl border border-white/14 bg-[#06101F]/94 px-2 py-1 shadow-[0_10px_24px_rgba(0,0,0,0.65)] sm:gap-2 sm:px-2.5 sm:py-1.5">
              <OdysseyWordmark
                tone="dark"
                quietMascot
                className="text-[1.05rem] sm:text-[1.35rem] [&>span:last-child]:hidden sm:[&>span:last-child]:inline"
                mascotClassName="h-7 w-7 sm:h-8 sm:w-8"
                mascotPerched={!perchEmpty && cosmicTier !== 'galaxy' && !isCameraInFlight}
                isActivePerch={cosmicTier !== 'galaxy'}
                onMascotClick={onSwitchToStandard}
                mascotAriaLabel="Return to Standard view"
              />
              <div
                role="group"
                aria-label="Organization Mode"
                className="flex items-center gap-0.5 border-l border-white/12 pl-1.5 sm:gap-1 sm:pl-2"
              >
                <button
                  type="button"
                  data-testid="mode-switch-standard"
                  onClick={onSwitchToStandard}
                  className="min-h-[28px] rounded-lg px-1.5 py-0.5 text-[11px] font-semibold whitespace-nowrap text-[#CBD5E1] transition-colors hover:bg-white/8 hover:text-white sm:min-h-[30px] sm:px-2.5 sm:text-[11.5px]"
                >
                  Standard
                </button>
                <button
                  type="button"
                  data-testid="mode-switch-connections"
                  aria-current="page"
                  onClick={() => {
                    if (canPullBack) handleReturnToGalacticCenter();
                  }}
                  className="min-h-[28px] rounded-lg bg-[#225D58] px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-[#F8F4EC] transition-colors hover:bg-[#2A6F69] sm:min-h-[30px] sm:px-2.5 sm:text-[11.5px]"
                >
                  <span className="sm:hidden">Connections</span>
                  <span className="hidden sm:inline">Interdisciplinary Connections</span>
                </button>
              </div>
            </div>

            {/* Quiet Scale Trail on Desktop */}
            <nav
              aria-label="Galactic scale location"
              className="hidden items-center gap-1.5 rounded-xl border border-white/12 bg-[#06101F]/90 px-3 py-1.5 font-mono text-[11px] text-[#CBD5E1] shadow-[0_8px_20px_rgba(0,0,0,0.55)] lg:flex"
            >
              <button
                type="button"
                onClick={handleReturnToGalacticCenter}
                className="whitespace-nowrap transition-colors hover:text-[#F3C979]"
              >
                Galactic Center
              </button>
              {activeCluster && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => handleFlyToCluster(activeCluster.subjectId)}
                    style={{ color: activeCluster.accentHex }}
                    className="font-semibold whitespace-nowrap transition-opacity hover:opacity-85"
                  >
                    {activeCluster.shortName} Sun
                  </button>
                </>
              )}
              {activeGalaxy && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => handleFlyToGalaxy(activeGalaxy.id)}
                    className="max-w-[180px] truncate text-[#F8F4EC] transition-colors hover:text-[#F3C979]"
                  >
                    {activeGalaxy.shortLabel}
                  </button>
                </>
              )}
            </nav>
          </div>

          {/* Top-Right: Perched Odie beside Cards (in High Orbit), Sequence Stepper, Step Back, Center & Audio */}
          <div
            data-testid="cosmic-top-right-bar"
            className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-1.5"
          >
            {cosmicTier === 'galaxy' && activeGalaxy && (
              <div
                data-testid="cosmic-galaxy-perched-odie"
                className="hidden items-center gap-1.5 rounded-xl border border-[#F3C979]/35 bg-[#06101F]/94 px-2 py-0.5 shadow-[0_8px_22px_rgba(0,0,0,0.68)] md:flex"
              >
                <OdysseyMascot
                  tone="dark"
                  perched={!isCameraInFlight}
                  isActivePerch
                  spinObservationRef={odieSpinObsRef}
                  className="h-8 w-8 sm:h-9 sm:w-9"
                />
                <div className="flex items-center gap-0.5 font-mono text-[10.5px] text-[#FFF4D2] tabular-nums">
                  <button
                    type="button"
                    data-testid="cosmic-prev-star-card"
                    aria-label="Previous hovering lesson card"
                    onClick={() => handleStepGoldenSequenceCard(-1)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#CBD5E1] hover:bg-white/8 hover:text-white"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="px-0.5 whitespace-nowrap">
                    {activeStarIndexInGalaxy + 1}/{activeGalaxy.starIds.length}
                  </span>
                  <button
                    type="button"
                    data-testid="cosmic-next-star-card"
                    aria-label="Next hovering lesson card"
                    onClick={() => handleStepGoldenSequenceCard(1)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-[#CBD5E1] hover:bg-white/8 hover:text-white"
                  >
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {activeGalaxy && (
              <button
                type="button"
                data-testid="cosmic-open-topic-room"
                onClick={() => onOpenSubtopic(activeGalaxy.subjectId, activeGalaxy.id)}
                className="hidden min-h-[36px] items-center gap-1.5 rounded-xl border border-white/16 bg-[#06101F]/94 px-3 text-xs font-semibold whitespace-nowrap text-[#E2E8F0] transition-colors hover:border-[#2DD4BF]/70 hover:text-white xl:inline-flex"
              >
                <span>Topic Room</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}

            {canPullBack && (
              <button
                type="button"
                data-testid="cosmic-fly-out-step"
                onClick={handleFlyOutStep}
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-[#F3C979]/55 bg-[#06101F]/94 px-2.5 text-[11px] font-semibold whitespace-nowrap text-[#FFF3D1] shadow-[0_8px_20px_rgba(0,0,0,0.65)] transition-colors hover:border-[#F3C979] hover:bg-[#0D1E36] sm:min-h-[36px] sm:gap-1.5 sm:px-3 sm:text-xs"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-[#F3C979]" aria-hidden="true" />
                <span>{stepBackLabel}</span>
              </button>
            )}

            {cosmicTier === 'galaxy' && !pulledCousinStarId && (
              <button
                type="button"
                data-testid="web-reset-overview"
                onClick={handleReturnToGalacticCenter}
                aria-label="Fly back to Galactic Center"
                className="hidden min-h-[36px] items-center gap-1.5 rounded-xl border border-white/16 bg-[#06101F]/94 px-2.5 text-xs font-semibold whitespace-nowrap text-[#CBD5E1] transition-colors hover:border-[#F3C979]/65 hover:text-white md:inline-flex"
              >
                <Compass className="h-3.5 w-3.5 shrink-0 text-[#F3C979]" aria-hidden="true" />
                <span>Center</span>
              </button>
            )}

            <FlightSoundToggle
              muted={soundMuted}
              onToggle={onToggleSound}
              tone="dark"
              className="h-[34px] w-[34px] rounded-xl bg-[#06101F]/94 sm:h-9 sm:w-9"
            />
          </div>
        </div>

        {/* Planetary High-Orbit Sanctuary Caption */}
        {cosmicTier === 'galaxy' && activeGalaxy && !pulledCousinStarId && (
          <div className="pointer-events-none flex justify-center">
            <p
              data-testid="cosmic-active-galaxy-banner"
              className="truncate px-3 text-center text-[11px] font-medium tracking-wide text-[#E2E8F0] [text-shadow:0_1px_10px_rgba(0,0,0,0.96)] sm:text-xs"
            >
              <span style={{ color: activeGalaxy.accentHex }} className="font-semibold">
                {activeCluster?.shortName ?? activeGalaxy.subjectId} Sun
              </span>
              <span aria-hidden="true" className="mx-1.5 text-[#94A3B8]">
                ·
              </span>
              <span className="font-display font-semibold text-[#FFF8EA]">
                {activeGalaxy.cleanTitle}
              </span>
              {!isCloseCardInspection && !isCameraInFlight && (
                <span className="hidden text-[#B8C7D8] sm:inline">
                  {' '}
                  · Scroll or click any hovering card to fly closer
                </span>
              )}
            </p>
          </div>
        )}

        {/* Quiet Auto-Fading First-Visit Flight Whisper at Galactic Center */}
        {!hasExploredYet && cosmicTier === 'supercluster' && (
          <div className="pointer-events-none flex justify-center">
            <p
              data-testid="cosmic-onboarding-cue"
              className="px-2 text-center text-[10.5px] font-medium tracking-wide whitespace-nowrap text-[#CBD5E1]/90 [text-shadow:0_1px_10px_rgba(0,0,0,0.96)] sm:rounded-lg sm:border sm:border-white/10 sm:bg-[#050D1B]/86 sm:px-3 sm:py-1 sm:font-mono sm:text-[11px] sm:font-normal sm:tracking-normal sm:text-[#CBD5E1] sm:shadow-[0_6px_18px_rgba(0,0,0,0.6)]"
            >
              <span className="sm:hidden">
                Drag to pan 360° · Hold &amp; nudge to fly · Tap any sun or world
              </span>
              <span className="hidden sm:inline">
                Drag to pan 360° · Scroll toward cursor to fly · Click any sun or world for autopilot
              </span>
            </p>
          </div>
        )}
      </div>

      {/* Layer 3D: Collapsible Bottom Smoked-Glass Interdisciplinary Connection Bridge Dock */}
      {activeBridge && activeBridgeEndpoints && (
        <div
          data-web-hud="true"
          className="pointer-events-none relative z-30 mx-auto mt-auto w-full max-w-[900px] px-2.5 pb-2.5 sm:px-5 sm:pb-3.5"
        >
          {dockCollapsed ? (
            <div className="flex justify-center">
              <button
                type="button"
                data-testid="cosmic-toggle-dock"
                onClick={() => setDockCollapsed(false)}
                className="pointer-events-auto inline-flex min-h-[36px] items-center gap-2 rounded-xl border border-white/16 bg-[#06101F]/94 px-3.5 py-1.5 text-xs font-semibold text-[#F8F4EC] shadow-[0_10px_26px_rgba(0,0,0,0.75)] transition-colors hover:border-[#F3C979]/65"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#F3C979]" aria-hidden="true" />
                <span className="max-w-[240px] truncate sm:max-w-[360px]">
                  {activeBridge.bridgeTitle}
                </span>
                <ChevronUp className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
              </button>
            </div>
          ) : isCompactMobile && !mobileDockExpanded ? (
            /* Mobile Compact Centered Single-Bar Bridge Dock (<= 15% aggregate sticky height!) */
            <div
              data-testid="cosmic-bridge-dock"
              className="pointer-events-auto flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#06101F]/95 px-3 py-2 shadow-[0_14px_32px_rgba(0,0,0,0.82)]"
            >
              <button
                type="button"
                onClick={() => setMobileDockExpanded(true)}
                className="flex min-w-0 flex-1 flex-col text-left"
              >
                <span className="truncate font-mono text-[10px] text-[#B8C7D8]">
                  <span style={{ color: activeBridgeEndpoints.homeStar?.accentHex }}>
                    {activeBridgeEndpoints.homeSubject?.shortName}
                  </span>
                  {' ⇄ '}
                  <span style={{ color: activeBridgeEndpoints.cousinStar?.accentHex }}>
                    {activeBridgeEndpoints.cousinSubject?.shortName}
                  </span>
                  {' · Tap for explanation'}
                </span>
                <span className="font-display truncate text-xs font-semibold text-[#F8F4EC]">
                  {activeBridge.bridgeTitle}
                </span>
              </button>

              <div className="flex shrink-0 items-center gap-1">
                {cosmicTier === 'galaxy' && (
                  <button
                    type="button"
                    data-testid="cosmic-compare-cousin"
                    onClick={handleToggleCompareCousin}
                    aria-label={
                      pulledCousinStarId
                        ? 'Return cousin card'
                        : 'Pull cousin card side by side'
                    }
                    className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl border px-2 text-[11px] font-semibold ${
                      pulledCousinStarId
                        ? 'border-[#F3C979] bg-[#F3C979]/18 text-[#FFF4D2]'
                        : 'border-white/16 bg-white/6 text-[#E2E8F0]'
                    }`}
                  >
                    <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  data-testid="cosmic-ride-strand"
                  onClick={() => handleRideGossamerStrand()}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-[#225D58] px-2.5 text-[11px] font-semibold whitespace-nowrap text-[#F8F4EC] hover:bg-[#2A6F69]"
                >
                  <span>Fly</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-testid="cosmic-toggle-dock"
                  aria-label="Expand spelled-out connection explanation"
                  onClick={() => setMobileDockExpanded(true)}
                  className="inline-flex h-[34px] w-[28px] items-center justify-center rounded-lg text-[#94A3B8] hover:text-white"
                >
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            /* Full Spelled-Out Interdisciplinary Connection Bridge (Both Topic Names + Shared Principle + Clear Explanation) */
            <section
              data-testid="cosmic-bridge-dock"
              aria-label="Spelled-Out Interdisciplinary Connection Bridge"
              className="pointer-events-auto rounded-2xl border border-white/16 bg-[#06101F]/96 px-3.5 py-2.5 shadow-[0_16px_38px_rgba(0,0,0,0.86)] sm:px-5 sm:py-3"
            >
              <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-1.5">
                <div
                  data-testid="cosmic-bridge-topic-pair"
                  className="min-w-0 flex-1 text-[11px] leading-snug text-[#E2E8F0] sm:text-xs"
                >
                  <span
                    style={{ color: activeBridgeEndpoints.homeStar?.accentHex }}
                    className="font-mono font-semibold"
                  >
                    {activeBridgeEndpoints.homeSubject?.shortName}
                  </span>
                  {activeBridgeEndpoints.homeStar && (
                    <span className="font-medium text-[#FFF8EC]">
                      {': '}
                      {activeBridgeEndpoints.homeStar.lesson.title}
                    </span>
                  )}
                  <span className="mx-1.5 font-mono text-[#F3C979]">⇄</span>
                  <span
                    style={{ color: activeBridgeEndpoints.cousinStar?.accentHex }}
                    className="font-mono font-semibold"
                  >
                    {activeBridgeEndpoints.cousinSubject?.shortName}
                  </span>
                  {activeBridgeEndpoints.cousinStar && (
                    <span className="font-medium text-[#FFF8EC]">
                      {': '}
                      {activeBridgeEndpoints.cousinStar.lesson.title}
                    </span>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {contextualBridges.length > 1 && (
                    <div className="flex items-center gap-0.5 font-mono text-[10.5px] text-[#94A3B8] tabular-nums">
                      <button
                        type="button"
                        data-testid="cosmic-prev-bridge"
                        aria-label="Previous cousin connection"
                        onClick={() => handleCycleBridge(-1)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/8 hover:text-white"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span>
                        {activeBridgeIdx + 1}/{contextualBridges.length}
                      </span>
                      <button
                        type="button"
                        data-testid="cosmic-next-bridge"
                        aria-label="Next cousin connection"
                        onClick={() => handleCycleBridge(1)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/8 hover:text-white"
                      >
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    data-testid="cosmic-toggle-dock"
                    aria-label="Collapse bridge panel"
                    onClick={() => {
                      if (isCompactMobile) setMobileDockExpanded(false);
                      else setDockCollapsed(true);
                    }}
                    className="inline-flex h-7 items-center gap-1 rounded-lg px-2 text-[11px] font-medium text-[#94A3B8] transition-colors hover:bg-white/8 hover:text-white"
                  >
                    {isCompactMobile ? (
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <>
                        <span>Hide</span>
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-2 flex flex-col gap-2.5 lg:flex-row lg:items-end lg:justify-between lg:gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                    <span className="font-mono text-[10px] font-semibold text-[#F3C979]">
                      Shared Principle ·
                    </span>
                    <h2 className="font-display text-sm font-bold tracking-[-0.01em] text-[#FFF6E0] sm:text-[15px]">
                      {activeBridge.bridgeTitle}
                    </h2>
                  </div>
                  <p
                    data-testid="cosmic-bridge-explanation"
                    className="mt-1 line-clamp-3 text-xs leading-relaxed text-[#D8E3F0] sm:text-[12.5px]"
                  >
                    {renderScientificText(
                      activeBridge.explanation,
                      `dock-exp-${activeBridge.id}`
                    )}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  {cosmicTier === 'galaxy' || activeStar ? (
                    pulledCousinStarId ? (
                      <>
                        {activeBridgeEndpoints.homeStar && (
                          <button
                            type="button"
                            data-testid="cosmic-open-lesson"
                            onClick={() => {
                              const targetId = activeBridgeEndpoints.homeStar!.id;
                              const cardEl = starCardBtnRefs.current[targetId];
                              const r = cardEl?.getBoundingClientRect();
                              onOpenLesson(
                                targetId,
                                r && r.width > 0
                                  ? {
                                      left: r.left,
                                      top: r.top,
                                      width: r.width,
                                      height: r.height,
                                    }
                                  : undefined
                              );
                            }}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-[#225D58] px-3 text-xs font-semibold whitespace-nowrap text-[#F8F4EC] transition-colors hover:bg-[#2A6F69] sm:min-h-[36px]"
                          >
                            <span>
                              Open {activeBridgeEndpoints.homeSubject?.shortName}
                            </span>
                          </button>
                        )}

                        {activeBridgeEndpoints.cousinStar && (
                          <button
                            type="button"
                            data-testid="cosmic-open-cousin-lesson"
                            onClick={() => {
                              const targetId = activeBridgeEndpoints.cousinStar!.id;
                              const cardEl = starCardBtnRefs.current[targetId];
                              const r = cardEl?.getBoundingClientRect();
                              onOpenLesson(
                                targetId,
                                r && r.width > 0
                                  ? {
                                      left: r.left,
                                      top: r.top,
                                      width: r.width,
                                      height: r.height,
                                    }
                                  : undefined
                              );
                            }}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#F3C979]/55 bg-[#1B2538] px-3 text-xs font-semibold whitespace-nowrap text-[#FFF4D2] transition-colors hover:border-[#F3C979] hover:bg-[#23314A] sm:min-h-[36px]"
                          >
                            <span>
                              Open {activeBridgeEndpoints.cousinSubject?.shortName}
                            </span>
                          </button>
                        )}

                        <button
                          type="button"
                          data-testid="cosmic-ride-strand"
                          onClick={() => handleRideGossamerStrand()}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#2DD4BF]/45 bg-[#12353A] px-3 text-xs font-semibold whitespace-nowrap text-[#E6FFFA] transition-colors hover:border-[#2DD4BF] hover:bg-[#18464C] sm:min-h-[36px]"
                        >
                          <span>
                            Fly to {activeBridgeEndpoints.cousinSubject?.shortName}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          data-testid="cosmic-compare-cousin"
                          onClick={handleToggleCompareCousin}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-white/18 bg-white/6 px-2.5 text-xs font-semibold whitespace-nowrap text-[#CBD5E1] transition-colors hover:border-[#F3C979]/65 hover:text-white sm:min-h-[36px]"
                        >
                          <span>Return Cousin</span>
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          data-testid="cosmic-compare-cousin"
                          onClick={handleToggleCompareCousin}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#F3C979]/50 bg-[#182235] px-3 text-xs font-semibold whitespace-nowrap text-[#FFF4D2] transition-colors hover:border-[#F3C979] hover:bg-[#212F47] sm:min-h-[36px]"
                        >
                          <Columns2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Pull Cousin Side-by-Side</span>
                        </button>

                        <button
                          type="button"
                          data-testid="cosmic-ride-strand"
                          onClick={() => handleRideGossamerStrand()}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-[#2DD4BF]/45 bg-[#12353A] px-3 text-xs font-semibold whitespace-nowrap text-[#E6FFFA] transition-colors hover:border-[#2DD4BF] hover:bg-[#18464C] sm:min-h-[36px]"
                        >
                          <span>
                            Fly to {activeBridgeEndpoints.cousinSubject?.shortName}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        </button>

                        {activeBridgeEndpoints.homeStar && (
                          <button
                            type="button"
                            data-testid="cosmic-open-lesson"
                            onClick={() => {
                              const targetId =
                                focusedStarId ?? activeBridgeEndpoints.homeStar!.id;
                              const cardEl = starCardBtnRefs.current[targetId];
                              const r = cardEl?.getBoundingClientRect();
                              onOpenLesson(
                                targetId,
                                r && r.width > 0
                                  ? {
                                      left: r.left,
                                      top: r.top,
                                      width: r.width,
                                      height: r.height,
                                    }
                                  : undefined
                              );
                            }}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-[#225D58] px-3.5 text-xs font-semibold whitespace-nowrap text-[#F8F4EC] transition-colors hover:bg-[#2A6F69] sm:min-h-[36px]"
                          >
                            <span>Open Lesson</span>
                          </button>
                        )}
                      </>
                    )
                  ) : (
                    <>
                      {activeBridgeEndpoints.homeGalaxy && (
                        <button
                          type="button"
                          data-testid="cosmic-fly-source"
                          onClick={() =>
                            handleFlyToGalaxy(
                              activeBridgeEndpoints.homeGalaxy!.id,
                              activeBridgeEndpoints.homeStar?.id
                            )
                          }
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border border-white/16 bg-white/6 px-3 text-xs font-semibold whitespace-nowrap text-[#E2E8F0] transition-colors hover:border-[#F3C979]/65 hover:text-white sm:min-h-[36px]"
                        >
                          <span>
                            Explore {activeBridgeEndpoints.homeGalaxy.shortLabel}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        data-testid="cosmic-ride-strand"
                        onClick={() => handleRideGossamerStrand()}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-[#225D58] px-3.5 text-xs font-semibold whitespace-nowrap text-[#F8F4EC] transition-colors hover:bg-[#2A6F69] sm:min-h-[36px]"
                      >
                        <span>
                          Fly to {activeBridgeEndpoints.cousinSubject?.shortName}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
