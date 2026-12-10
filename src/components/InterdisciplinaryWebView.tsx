import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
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
  applyCosmicDepthThrust,
  applyCosmicLookDrag,
  computeClusterAnchorAlpha,
  computeClusterVantagePose,
  computeGalaxyAnchorAlpha,
  computeGalaxyVantagePose,
  computeOffscreenClusterBeacons,
  computeStarMonolithBloom,
  computeStarVantagePose,
  computeSuperclusterOverviewPose,
  createCosmicFlightCamera,
  createOdieCosmicWingState,
  engageCosmicAutopilot,
  engageStrandRideAutopilot,
  evaluateCosmicContext,
  getCosmicCameraBasis,
  getCosmicUniverseLayout,
  projectCosmicPointToScreen,
  stepCosmicFlightCamera,
  stepOdieCosmicWings,
  vec3Add,
  vec3Distance,
  vec3Scale,
  type CosmicScaleTier,
  type CosmicStarNode,
} from '../engine/cosmicUniverseMath';
import {
  createCosmicWebglStage,
  type CosmicWebglStageController,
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
import { clamp, damp, lerp, type Vec3 } from '../engine/spatialRoomMath';
import type { SubjectId, UserProgress } from '../types/curriculum';
import { FlightSoundToggle, OdysseyWordmark } from './OdysseyBrand';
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
  const layout = useMemo(() => getCosmicUniverseLayout(), []);
  const graph = layout.graph;
  const progressOverlay = useMemo(
    () => computeGraphProgressOverlay(graph, progress),
    [graph, progress]
  );

  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));
  const isCompactMobile = viewport.w < 720;

  // Low-frequency semantic UI state (updated ONLY when discrete focus or cosmic tier changes)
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
  const [selectedBridgeId, setSelectedBridgeId] = useState<string | null>(null);
  const [bridgeCycleIdx, setBridgeCycleIdx] = useState<number>(0);
  const [pulledCousinStarId, setPulledCousinStarId] = useState<string | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [mobileDockExpanded, setMobileDockExpanded] = useState<boolean>(false);

  // Mounted pool of nearby blooming 3D monolith star cards + nearby subtopic galaxy anchors
  const [mountedStarIds, setMountedStarIds] = useState<string[]>(() => {
    if (initialSubtopicId && layout.galaxyById[initialSubtopicId]) {
      return [...layout.galaxyById[initialSubtopicId].starIds];
    }
    return [];
  });
  const [mountedGalaxyIds, setMountedGalaxyIds] = useState<string[]>(() => {
    if (initialSubjectId && layout.clusterById[initialSubjectId]) {
      return [...layout.clusterById[initialSubjectId].galaxyIds];
    }
    return layout.galaxies.slice(0, 18).map((g) => g.id);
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
  const beaconBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const cameraRef = useRef(
    createCosmicFlightCamera(layout, {
      initialSubjectId,
      initialSubtopicId,
      isCompactViewport:
        typeof window !== 'undefined' ? window.innerWidth < 720 : false,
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
    progress: number;
    targetSlotPos: Vec3 | null;
    currentWorldPos: Vec3 | null;
  }>({
    starId: null,
    progress: 0,
    targetSlotPos: null,
    currentWorldPos: null,
  });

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

  const skyDragRef = useRef({
    pointers: new Map<number, { x: number; y: number }>(),
    primaryId: null as number | null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTs: 0,
    isDragging: false,
    pinchLastDist: 0,
  });

  const cardGestureRef = useRef<CardGestureState | null>(null);
  const suppressCardClickUntilRef = useRef<number>(0);

  // Sync viewport dimensions on resize
  useEffect(() => {
    const syncSize = () => {
      const el = stageRef.current;
      const w = el ? el.clientWidth : window.innerWidth;
      const h = el ? el.clientHeight : window.innerHeight;
      if (w > 0 && h > 0) {
        setViewport((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
        webglStageRef.current?.resize(w, h);
      }
    };
    syncSize();
    window.addEventListener('resize', syncSize);
    return () => window.removeEventListener('resize', syncSize);
  }, []);

  // Respond to deep-linked initialSubjectId / initialSubtopicId prop updates
  const didMountDeepLinkRef = useRef(false);
  useEffect(() => {
    if (!didMountDeepLinkRef.current) {
      didMountDeepLinkRef.current = true;
      return;
    }
    const cam = cameraRef.current;
    if (initialSubtopicId && layout.galaxyById[initialSubtopicId]) {
      const gal = layout.galaxyById[initialSubtopicId];
      const pose = computeGalaxyVantagePose(gal, cam.yaw, isCompactMobile);
      setFocusedSubjectId(gal.subjectId);
      setFocusedGalaxyId(gal.id);
      setFocusedStarId(gal.starIds[0] ?? null);
      setPulledCousinStarId(null);
      engageCosmicAutopilot(cam, {
        kind: 'galaxy',
        endPos: pose.pos,
        lookTargetEnd: pose.lookAt,
        targetSubjectId: gal.subjectId,
        targetGalaxyId: gal.id,
      });
    } else if (initialSubjectId && layout.clusterById[initialSubjectId]) {
      const cl = layout.clusterById[initialSubjectId];
      const pose = computeClusterVantagePose(cl, cam.yaw, isCompactMobile);
      setFocusedSubjectId(cl.subjectId);
      setFocusedGalaxyId(null);
      setFocusedStarId(null);
      setPulledCousinStarId(null);
      engageCosmicAutopilot(cam, {
        kind: 'cluster',
        endPos: pose.pos,
        lookTargetEnd: pose.lookAt,
        targetSubjectId: cl.subjectId,
      });
    }
  }, [initialSubjectId, initialSubtopicId, isCompactMobile, layout]);

  // Contextual cross-disciplinary bridges for the explorer's current star / galaxy / cluster neighborhood
  const contextualBridges = useMemo((): ConceptBridgeEdge[] => {
    if (focusedStarId && layout.starById[focusedStarId]) {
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
  }, [focusedStarId, focusedGalaxyId, focusedSubjectId, graph, layout.starById]);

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

  // Identify the "local" star and the beckoning "cousin" star for the active bridge
  const activeBridgeEndpoints = useMemo(() => {
    if (!activeBridge) return null;
    const sourceIsLocal =
      (focusedStarId && activeBridge.sourceLessonId === focusedStarId) ||
      (!focusedStarId &&
        focusedGalaxyId &&
        activeBridge.sourceSubtopicId === focusedGalaxyId) ||
      (!focusedStarId &&
        !focusedGalaxyId &&
        focusedSubjectId &&
        activeBridge.sourceSubjectId === focusedSubjectId);

    const targetIsLocal =
      (focusedStarId && activeBridge.targetLessonId === focusedStarId) ||
      (!focusedStarId &&
        focusedGalaxyId &&
        activeBridge.targetSubtopicId === focusedGalaxyId) ||
      (!focusedStarId &&
        !focusedGalaxyId &&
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
    focusedSubjectId,
    layout.galaxyById,
    layout.starById,
  ]);

  // Beckoning Cousin Waypoints radiating along outgoing gossamer tendrils when inside a galaxy
  const beckoningWaypoints = useMemo(() => {
    if (cosmicTier !== 'galaxy' || pulledCousinStarId) return [];
    return contextualBridges.slice(0, 4).map((br) => {
      const fromSource =
        (focusedStarId && br.sourceLessonId === focusedStarId) ||
        (!focusedStarId && br.sourceSubtopicId === focusedGalaxyId);
      const localStar =
        layout.starById[fromSource ? br.sourceLessonId : br.targetLessonId];
      const cousinStar =
        layout.starById[fromSource ? br.targetLessonId : br.sourceLessonId];
      const cousinSubj = getSubjectById(
        fromSource ? br.targetSubjectId : br.sourceSubjectId
      );
      return {
        bridge: br,
        localStar,
        cousinStar,
        cousinSubjectName: cousinSubj?.shortName ?? cousinSubj?.name ?? 'Cousin',
      };
    });
  }, [
    cosmicTier,
    pulledCousinStarId,
    contextualBridges,
    focusedStarId,
    focusedGalaxyId,
    layout.starById,
  ]);

  // Ensure pulled cousin card is always included in the mounted 3D monolith card pool
  const effectiveMountedStarIds = useMemo(() => {
    const set = new Set(mountedStarIds);
    if (focusedStarId && cosmicTier === 'galaxy') set.add(focusedStarId);
    if (pulledCousinStarId) set.add(pulledCousinStarId);
    return Array.from(set);
  }, [mountedStarIds, focusedStarId, cosmicTier, pulledCousinStarId]);

  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  // ── Navigation & Flight Actions ──────────────────────────────────────────

  const triggerGlideSound = useCallback(
    (durationSec = 1.45) => {
      if (!soundMuted) {
        unlockFlightAudio();
        playCosmicStrandGlideAudio(durationSec * 1000, false);
      }
    },
    [soundMuted]
  );

  const handlePullBackOverview = useCallback(() => {
    const cam = cameraRef.current;
    if (pulledCousinStarId) {
      setPulledCousinStarId(null);
      pulledCousinAnimRef.current.starId = null;
      pulledCousinAnimRef.current.targetSlotPos = null;
      pulledCousinAnimRef.current.currentWorldPos = null;
      if (focusedGalaxyId && layout.galaxyById[focusedGalaxyId]) {
        const pose = computeGalaxyVantagePose(
          layout.galaxyById[focusedGalaxyId],
          cam.yaw,
          isCompactMobile
        );
        engageCosmicAutopilot(
          cam,
          {
            kind: 'galaxy',
            endPos: pose.pos,
            lookTargetEnd: pose.lookAt,
            targetSubjectId: layout.galaxyById[focusedGalaxyId].subjectId,
            targetGalaxyId: focusedGalaxyId,
          },
          reducedMotion
        );
      }
      return;
    }

    const pose = computeSuperclusterOverviewPose(cam.yaw);
    setFocusedSubjectId(null);
    setFocusedGalaxyId(null);
    setFocusedStarId(null);
    setSelectedBridgeId(null);
    setCosmicTier('supercluster');
    triggerGlideSound(1.35);
    engageCosmicAutopilot(
      cam,
      {
        kind: 'overview',
        endPos: pose.pos,
        lookTargetEnd: pose.lookAt,
      },
      reducedMotion
    );
  }, [
    pulledCousinStarId,
    focusedGalaxyId,
    layout.galaxyById,
    isCompactMobile,
    reducedMotion,
    triggerGlideSound,
  ]);

  const handleFlyToCluster = useCallback(
    (subjectId: SubjectId) => {
      const cluster = layout.clusterById[subjectId];
      if (!cluster) return;
      const cam = cameraRef.current;
      const pose = computeClusterVantagePose(cluster, cam.yaw, isCompactMobile);
      setPulledCousinStarId(null);
      pulledCousinAnimRef.current.starId = null;
      setFocusedSubjectId(subjectId);
      setFocusedGalaxyId(null);
      setFocusedStarId(null);
      setSelectedBridgeId(null);
      setBridgeCycleIdx(0);
      setCosmicTier('cluster');
      setMountedGalaxyIds((prev) =>
        Array.from(new Set([...cluster.galaxyIds, ...prev])).slice(0, 22)
      );
      triggerGlideSound(1.4);
      engageCosmicAutopilot(
        cam,
        {
          kind: 'cluster',
          endPos: pose.pos,
          lookTargetEnd: pose.lookAt,
          targetSubjectId: subjectId,
        },
        reducedMotion
      );
    },
    [layout.clusterById, isCompactMobile, reducedMotion, triggerGlideSound]
  );

  const handleFlyToGalaxy = useCallback(
    (galaxyId: string, preferredStarId?: string | null) => {
      const galaxy = layout.galaxyById[galaxyId];
      if (!galaxy) return;
      const cam = cameraRef.current;
      const pose = computeGalaxyVantagePose(galaxy, cam.yaw, isCompactMobile);
      setPulledCousinStarId(null);
      pulledCousinAnimRef.current.starId = null;
      setFocusedSubjectId(galaxy.subjectId);
      setFocusedGalaxyId(galaxy.id);
      setFocusedStarId(preferredStarId ?? galaxy.starIds[0] ?? null);
      setSelectedBridgeId(null);
      setBridgeCycleIdx(0);
      setCosmicTier('galaxy');
      setMountedStarIds([...galaxy.starIds]);
      triggerGlideSound(1.35);
      engageCosmicAutopilot(
        cam,
        {
          kind: 'galaxy',
          endPos: pose.pos,
          lookTargetEnd: pose.lookAt,
          targetSubjectId: galaxy.subjectId,
          targetGalaxyId: galaxy.id,
          targetStarId: preferredStarId ?? galaxy.starIds[0] ?? null,
        },
        reducedMotion
      );
    },
    [layout.galaxyById, isCompactMobile, reducedMotion, triggerGlideSound]
  );

  const handleFocusStarCard = useCallback(
    (star: CosmicStarNode) => {
      const galaxy = layout.galaxyById[star.galaxyId];
      setPulledCousinStarId(null);
      pulledCousinAnimRef.current.starId = null;
      setFocusedSubjectId(star.subjectId);
      setFocusedGalaxyId(star.galaxyId);
      setFocusedStarId(star.id);
      setSelectedBridgeId(star.primaryBridgeId);
      setBridgeCycleIdx(0);
      setCosmicTier('galaxy');
      if (!soundMuted) {
        unlockFlightAudio();
        playCousinResonanceChime(false);
      }

      if (galaxy) {
        const cam = cameraRef.current;
        const d = vec3Distance(cam.pos, star.position);
        if (d > 240 || d < 85) {
          const pose = computeStarVantagePose(star, galaxy, cam.yaw, isCompactMobile);
          engageCosmicAutopilot(
            cam,
            {
              kind: 'star',
              endPos: pose.pos,
              lookTargetEnd: pose.lookAt,
              durationSec: 0.88,
              targetSubjectId: star.subjectId,
              targetGalaxyId: galaxy.id,
              targetStarId: star.id,
            },
            reducedMotion
          );
        }
      }
    },
    [layout.galaxyById, soundMuted, isCompactMobile, reducedMotion]
  );

  const handleToggleCompareCousin = useCallback(() => {
    if (pulledCousinStarId) {
      setPulledCousinStarId(null);
      pulledCousinAnimRef.current.starId = null;
      pulledCousinAnimRef.current.targetSlotPos = null;
      pulledCousinAnimRef.current.currentWorldPos = null;
      return;
    }
    if (!activeBridgeEndpoints?.homeStar || !activeBridgeEndpoints.cousinStar) {
      return;
    }
    const homeStar = activeBridgeEndpoints.homeStar;
    const cousinStar = activeBridgeEndpoints.cousinStar;
    const homeGal =
      layout.galaxyById[homeStar.galaxyId] ?? activeBridgeEndpoints.homeGalaxy;
    if (!homeGal) return;

    const cam = cameraRef.current;
    // Frame both 3D monoliths symmetrically side-by-side right in front of the home star's 3D perch!
    const standPose = computeStarVantagePose(homeStar, homeGal, cam.yaw, isCompactMobile);
    const tempBasis = getCosmicCameraBasis({
      yaw: standPose.yaw,
      pitch: standPose.pitch,
      bankRoll: 0,
    });
    const lateralSpacing = isCompactMobile ? 54 : 114;
    const slotPos = vec3Add(
      homeStar.position,
      vec3Scale(tempBasis.right, lateralSpacing)
    );
    const pairMidpoint = vec3Scale(vec3Add(homeStar.position, slotPos), 0.5);
    const pairStandOff = isCompactMobile ? 252 : 204;
    const pairCamPos = vec3Add(
      pairMidpoint,
      vec3Scale(homeGal.discNormal, pairStandOff)
    );

    setFocusedSubjectId(homeStar.subjectId);
    setFocusedGalaxyId(homeStar.galaxyId);
    setFocusedStarId(homeStar.id);
    setCosmicTier('galaxy');
    setPulledCousinStarId(cousinStar.id);

    pulledCousinAnimRef.current = {
      starId: cousinStar.id,
      progress: reducedMotion ? 1 : 0.14,
      targetSlotPos: slotPos,
      currentWorldPos: reducedMotion ? { ...slotPos } : { ...cousinStar.position },
    };

    if (!soundMuted) {
      unlockFlightAudio();
      playCousinResonanceChime(false);
    }

    engageCosmicAutopilot(
      cam,
      {
        kind: 'star',
        endPos: pairCamPos,
        lookTargetEnd: pairMidpoint,
        durationSec: 0.78,
        targetSubjectId: homeStar.subjectId,
        targetGalaxyId: homeGal.id,
        targetStarId: homeStar.id,
      },
      reducedMotion
    );
  }, [
    pulledCousinStarId,
    activeBridgeEndpoints,
    layout.galaxyById,
    isCompactMobile,
    reducedMotion,
    soundMuted,
  ]);

  const handleRideGossamerStrand = useCallback(
    (bridgeOverride?: ConceptBridgeEdge) => {
      const br = bridgeOverride ?? activeBridge;
      if (!br) return;
      const cam = cameraRef.current;
      setPulledCousinStarId(null);
      pulledCousinAnimRef.current.starId = null;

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
        triggerGlideSound(1.65);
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
        setPulledCousinStarId(null);
        pulledCousinAnimRef.current.starId = null;
      }
    },
    [contextualBridges, activeBridge, bridgeCycleIdx, pulledCousinStarId]
  );

  // ── Window Keyboard Flight Controls (WASD + Arrows + Space/E/Q + H + Escape) ─
  const latestUiActionsRef = useRef({
    handlePullBackOverview,
    handleCycleBridge,
    pulledCousinStarId,
    cosmicTier,
    focusedSubjectId,
    focusedGalaxyId,
  });
  latestUiActionsRef.current = {
    handlePullBackOverview,
    handleCycleBridge,
    pulledCousinStarId,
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
        return; // Allow Spacebar activation when a button is keyboard-focused
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') {
        const act = latestUiActionsRef.current;
        if (
          act.pulledCousinStarId ||
          act.cosmicTier !== 'supercluster' ||
          act.focusedSubjectId ||
          act.focusedGalaxyId
        ) {
          act.handlePullBackOverview();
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
      tactileRef.current?.silenceAll();
    };
  }, []);

  // Keep latest reactive snapshot in a ref so the Three.js mount effect runs strictly ONCE
  const liveStateRef = useRef({
    focusedSubjectId,
    focusedGalaxyId,
    focusedStarId,
    activeBridge,
    pulledCousinStarId,
    beckoningWaypoints,
    effectiveMountedStarIds,
    mountedGalaxyIds,
    isCompactMobile,
    dockCollapsed,
    soundMuted,
    cosmicTier,
  });
  liveStateRef.current = {
    focusedSubjectId,
    focusedGalaxyId,
    focusedStarId,
    activeBridge,
    pulledCousinStarId,
    beckoningWaypoints,
    effectiveMountedStarIds,
    mountedGalaxyIds,
    isCompactMobile,
    dockCollapsed,
    soundMuted,
    cosmicTier,
  };

  // Sync progress overlay changes to WebGL stage without recreating scene
  useEffect(() => {
    webglStageRef.current?.syncProgress(progressOverlay);
  }, [progressOverlay]);

  // ── Mount Three.js WebGL 360° Cosmic Stage & Unified 60fps Simulation Loop ─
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
    let lastGalaxyPoolKey = '';
    let disposed = false;

    const tick = (nowMs: number) => {
      if (disposed) return;

      if (document.hidden) {
        lastNowMs = nowMs;
        webglStage.scheduleNextFrame(tick);
        return;
      }

      const dtSec = lastNowMs
        ? clamp((nowMs - lastNowMs) / 1000, 0.004, 0.24)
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

      // 1. Evaluate continuous 3D cosmic proximity context
      const ctxSnap = evaluateCosmicContext(layout, cam);

      // 2. Step 6-DOF Free-Flight Camera & Autopilot Spline
      const flightMetrics = stepCosmicFlightCamera(cam, dtSec, {
        keys: keysRef.current,
        isPointerDragging: skyDragRef.current.isDragging,
        nearestGalaxyDist: ctxSnap.nearestGalaxyDist,
        reducedMotion,
      });

      // Synchronize discrete cosmic scale tier & serendipitous neighborhood focus on smooth arrival
      if (!cam.autopilot) {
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
          } else {
            setFocusedSubjectId(null);
            setFocusedGalaxyId(null);
            setFocusedStarId(null);
          }
        } else if (
          ctxSnap.tier === 'galaxy' &&
          !ls.pulledCousinStarId &&
          ls.focusedGalaxyId !== ctxSnap.nearestGalaxy.id &&
          ctxSnap.nearestGalaxyDist < 285
        ) {
          setFocusedSubjectId(ctxSnap.nearestGalaxy.subjectId);
          setFocusedGalaxyId(ctxSnap.nearestGalaxy.id);
          setFocusedStarId(ctxSnap.nearestStar.id);
        }
      }

      // Periodically refresh mounted DOM pools (~6 Hz) when flying freely through space
      if (poolSyncAccumSec >= 0.16) {
        poolSyncAccumSec = 0;

        // Nearest blooming stars (< 425 units)
        const nearbyStars: Array<{ id: string; d: number }> = [];
        for (let i = 0; i < layout.stars.length; i++) {
          const s = layout.stars[i];
          const dx = s.position.x - cam.pos.x;
          const dy = s.position.y - cam.pos.y;
          const dz = s.position.z - cam.pos.z;
          const dSq = dx * dx + dy * dy + dz * dz;
          if (dSq < 425 * 425) {
            nearbyStars.push({ id: s.id, d: dSq });
          }
        }
        nearbyStars.sort((a, b) => a.d - b.d);
        const topStarIds = nearbyStars.slice(0, 10).map((x) => x.id);
        const starKey = topStarIds.slice().sort().join(',');
        if (starKey !== lastStarPoolKey) {
          lastStarPoolKey = starKey;
          setMountedStarIds(topStarIds);
        }

        // Nearest subtopic galaxy anchors (< 1360 units)
        const nearbyGals: Array<{ id: string; d: number }> = [];
        for (let i = 0; i < layout.galaxies.length; i++) {
          const g = layout.galaxies[i];
          const d = vec3Distance(cam.pos, g.position);
          if (d < 1360 || g.subjectId === ls.focusedSubjectId) {
            nearbyGals.push({ id: g.id, d });
          }
        }
        nearbyGals.sort((a, b) => a.d - b.d);
        const topGalIds = nearbyGals.slice(0, 18).map((x) => x.id);
        const galKey = topGalIds.slice().sort().join(',');
        if (galKey !== lastGalaxyPoolKey) {
          lastGalaxyPoolKey = galKey;
          setMountedGalaxyIds(topGalIds);
        }
      }

      // 3. Step Pulled Side-by-Side Cousin Card 3D World Trajectory
      const pullAnim = pulledCousinAnimRef.current;
      let livePulledWorldPos: Vec3 | null = null;
      if (
        ls.pulledCousinStarId &&
        pullAnim.starId === ls.pulledCousinStarId &&
        pullAnim.targetSlotPos
      ) {
        const cousinHome = layout.starById[ls.pulledCousinStarId]?.position;
        if (cousinHome) {
          pullAnim.progress = reducedMotion
            ? 1
            : damp(pullAnim.progress, 1, 5.8, dtSec);
          livePulledWorldPos = {
            x: lerp(cousinHome.x, pullAnim.targetSlotPos.x, pullAnim.progress),
            y: lerp(cousinHome.y, pullAnim.targetSlotPos.y, pullAnim.progress),
            z: lerp(cousinHome.z, pullAnim.targetSlotPos.z, pullAnim.progress),
          };
          pullAnim.currentWorldPos = livePulledWorldPos;
        }
      }

      // 4. Sync Highlights & Render Three.js WebGL 360° Cosmic Universe
      webglStage.syncHighlights({
        focusedSubjectId: ls.focusedSubjectId,
        focusedGalaxyId: ls.focusedGalaxyId,
        focusedStarId: ls.focusedStarId,
        hoveredSubjectId: hoverRef.current.subjectId,
        hoveredGalaxyId: hoverRef.current.galaxyId,
        hoveredStreamId: hoverRef.current.streamId,
        activeBridgeId: ls.activeBridge?.id ?? null,
        pulledCousinStarId: ls.pulledCousinStarId,
        pulledCousinWorldPos: livePulledWorldPos,
      });
      webglStage.renderFrame(cam, elapsedSec, reducedMotion);

      // 5. Step & Project Active 3D Volumetric Monolith Star Cards (Kugel Spin + Continuous 3D Bloom)
      let maxSpinSpeed = 0;
      let maxSlip = 0;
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
        if (angSpeed > maxSpinSpeed) maxSpinSpeed = angSpeed;
        if (spinBody.slipIntensity > maxSlip) maxSlip = spinBody.slipIntensity;

        if (spinBody.crossedZeroOnClash) {
          tactileRef.current?.onMomentumTurnaround(ls.soundMuted);
        }
        if (spinBody.enteredOverdrive) {
          tactileRef.current?.onEnterOverdrive(ls.soundMuted);
        }
        if (spinBody.settledDetent) {
          tactileRef.current?.onSettleDetent(ls.soundMuted);
        }
        if (spinBody.isGrabbed && spinBody.slipIntensity > 0.22) {
          tactileRef.current?.onMomentumSlipFrame(spinBody.slipIntensity, nowMs);
        }

        const isPulledCard = starId === ls.pulledCousinStarId && livePulledWorldPos;
        const worldPos = isPulledCard ? livePulledWorldPos! : star.position;
        const dist = vec3Distance(cam.pos, worldPos);
        const bloom = isPulledCard ? 1 : computeStarMonolithBloom(dist);
        const proj = projectCosmicPointToScreen(worldPos, cam, vw, vh);

        if (bloom <= 0.025 || !proj.inFront || !proj.inViewport) {
          writeOverlayStyle(cardBtn, '', '0', 'none', '1');
          continue;
        }

        // Scale smoothly with true 3D perspective + bloom morph curve
        const baseScale = ls.isCompactMobile
          ? clamp(proj.perspectiveScale * 0.24, 0.42, 1.04)
          : clamp(proj.perspectiveScale * 0.25, 0.44, 1.12);
        const morphScale = baseScale * (0.26 + 0.74 * bloom);
        const liftScale = 1 + spinBody.grabLift * 0.045;
        const finalScale = morphScale * liftScale;

        // Preserve opacity: 1 whenever bloom >= 0.85 (and not background-dimmed during pair compare)
        // so Chromium/WebKit keeps full unflattened 16px preserve-3d extrusion!
        const isPairForeground =
          !isComparingPair ||
          starId === ls.focusedStarId ||
          starId === ls.pulledCousinStarId;

        let opacityStr = '1';
        if (!isPairForeground) {
          opacityStr = '0.16';
        } else if (bloom < 0.85) {
          opacityStr = clamp((bloom - 0.025) / 0.825, 0, 0.99).toFixed(3);
        }

        const rotCss = quatToCssMatrix3d(spinBody.q);
        const tf = `translate3d(${proj.sx.toFixed(1)}px, ${proj.sy.toFixed(
          1
        )}px, 0px) translate(-50%, -50%) scale3d(${finalScale.toFixed(
          4
        )}, ${finalScale.toFixed(4)}, ${finalScale.toFixed(4)}) ${rotCss}`;

        const zIdx = String(
          spinBody.isGrabbed
            ? 950
            : isPulledCard
              ? 880
              : starId === ls.focusedStarId
                ? 850
                : Math.max(120, Math.round(780 - proj.depthZ))
        );

        writeOverlayStyle(
          cardBtn,
          tf,
          opacityStr,
          bloom > 0.35 && isPairForeground ? 'auto' : 'none',
          zIdx
        );

        // Sync tactile 3D slice & engraved rear tablet attributes only when changed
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

      tactileRef.current?.syncContinuousHydrostaticAudio(
        maxSpinSpeed,
        maxSlip,
        ls.soundMuted
      );

      // 6. Project Semantic Cluster, Galaxy, & Beckoning Cousin Waypoint Anchors
      const safeTop = ls.isCompactMobile ? 56 : 68;
      const safeBottom =
        vh -
        (ls.dockCollapsed
          ? 56
          : ls.isCompactMobile
            ? 96
            : 168);
      const safeMarginX = ls.isCompactMobile ? 16 : 28;

      // 6A. 8 Galaxy Cluster Anchors
      const clusterBoxes: Array<ScreenLabelBox & { sc: number; op: string; zi: string }> = [];
      const suppressDistantLabelsForCards = ctxSnap.nearestGalaxyDist < 260;

      for (const cluster of layout.clusters) {
        const btn = clusterBtnRefs.current[cluster.subjectId];
        if (!btn) continue;
        const dist = vec3Distance(cam.pos, cluster.position);
        let alpha = computeClusterAnchorAlpha(dist);
        if (suppressDistantLabelsForCards) alpha *= 0.22;

        const p = projectCosmicPointToScreen(cluster.position, cam, vw, vh);
        if (
          alpha < 0.06 ||
          !p.inFront ||
          p.sx < 20 ||
          p.sx > vw - 20 ||
          p.sy < safeTop - 16 ||
          p.sy > safeBottom + 16
        ) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        const sc = clamp(p.perspectiveScale * 0.85, 0.8, 1.08);
        clusterBoxes.push({
          id: cluster.subjectId,
          x: p.sx,
          y: p.sy,
          halfW: (ls.isCompactMobile ? 58 : 88) * sc,
          halfH: 22 * sc,
          sc,
          op: alpha.toFixed(2),
          zi: String(Math.max(15, Math.round(90 - dist / 45))),
        });
      }

      const relaxedClusters = resolveScreenLabelCollisions(
        clusterBoxes,
        {
          minX: safeMarginX,
          maxX: vw - safeMarginX,
          minY: safeTop,
          maxY: Math.max(safeTop + 60, safeBottom),
        },
        2
      );
      for (let i = 0; i < relaxedClusters.length; i++) {
        const box = relaxedClusters[i];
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
          Number(meta.op) > 0.28 ? 'auto' : 'none',
          meta.zi
        );
      }

      // 6B. Nearby Subtopic Galaxy Anchors
      const galaxyBoxes: Array<ScreenLabelBox & { sc: number; op: string; zi: string }> = [];
      for (const galId of ls.mountedGalaxyIds) {
        const btn = galaxyBtnRefs.current[galId];
        const gal = layout.galaxyById[galId];
        if (!btn || !gal) continue;

        const dist = vec3Distance(cam.pos, gal.position);
        let alpha = computeGalaxyAnchorAlpha(dist);
        if (suppressDistantLabelsForCards && gal.id !== ls.focusedGalaxyId) {
          alpha *= 0.15;
        }

        const p = projectCosmicPointToScreen(gal.position, cam, vw, vh);
        if (
          alpha < 0.08 ||
          !p.inFront ||
          p.sx < 24 ||
          p.sx > vw - 24 ||
          p.sy < safeTop - 12 ||
          p.sy > safeBottom + 12
        ) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }

        const sc = clamp(p.perspectiveScale * 0.58, 0.82, 1.06);
        galaxyBoxes.push({
          id: gal.id,
          x: p.sx,
          y: p.sy,
          halfW: (ls.isCompactMobile ? 68 : 92) * sc,
          halfH: 19 * sc,
          sc,
          op: alpha.toFixed(2),
          zi: String(Math.max(30, Math.round(115 - dist / 25))),
        });
      }

      const relaxedGalaxies = resolveScreenLabelCollisions(
        galaxyBoxes,
        {
          minX: safeMarginX,
          maxX: vw - safeMarginX,
          minY: safeTop,
          maxY: Math.max(safeTop + 60, safeBottom),
        },
        3
      );
      for (let i = 0; i < relaxedGalaxies.length; i++) {
        const box = relaxedGalaxies[i];
        const meta = galaxyBoxes[i];
        const btn = galaxyBtnRefs.current[box.id];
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

      // 6C. Beckoning Cousin Waypoint Anchors along Outgoing Feathery Tendrils
      for (const wp of ls.beckoningWaypoints) {
        const btn = waypointBtnRefs.current[wp.bridge.id];
        if (!btn || !wp.localStar || !wp.cousinStar) continue;

        const pA = wp.localStar.position;
        const pB = wp.cousinStar.position;
        const distAB = vec3Distance(pA, pB) || 1;
        const mid = vec3Scale(vec3Add(pA, pB), 0.5);
        const ctrl: Vec3 = {
          x: mid.x,
          y: mid.y + clamp(distAB * 0.08, 12, 95),
          z: mid.z,
        };
        const tetherWorldPt = evalQuadraticBezier3D(pA, ctrl, pB, 0.28);
        const p = projectCosmicPointToScreen(tetherWorldPt, cam, vw, vh);

        if (
          !p.inFront ||
          p.sx < 40 ||
          p.sx > vw - 40 ||
          p.sy < safeTop + 6 ||
          p.sy > safeBottom - 8
        ) {
          writeOverlayStyle(btn, '', '0', 'none', '1');
          continue;
        }
        const cx = clamp(p.sx, safeMarginX + 54, vw - safeMarginX - 54);
        const cy = clamp(p.sy, safeTop + 18, Math.max(safeTop + 40, safeBottom - 18));
        const tf = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(
          1
        )}px, 0) translate(-50%, -50%)`;
        writeOverlayStyle(btn, tf, '0.96', 'auto', '910');
      }

      // 7. Update 360° Off-Screen Galaxy Cluster Edge Glow Beacons (strictly clear of top bar & bottom bridge dock!)
      const beacons = computeOffscreenClusterBeacons(layout, cam, vw, vh, {
        top: safeTop + 20,
        bottom: Math.max(safeTop + 80, safeBottom - 22),
        left: safeMarginX + 26,
        right: Math.max(120, vw - safeMarginX - 26),
      });
      const activeBeaconMap = new Map(beacons.map((b) => [b.subjectId, b]));
      for (const cl of layout.clusters) {
        const bEl = beaconBtnRefs.current[cl.subjectId];
        if (!bEl) continue;
        const b = activeBeaconMap.get(cl.subjectId);
        if (!b || ls.pulledCousinStarId) {
          writeOverlayStyle(bEl, '', '0', 'none', '1');
          continue;
        }
        const tf = `translate3d(${b.edgeX.toFixed(1)}px, ${b.edgeY.toFixed(
          1
        )}px, 0) translate(-50%, -50%)`;
        writeOverlayStyle(
          bEl,
          tf,
          (b.intensity * (suppressDistantLabelsForCards ? 0.42 : 0.88)).toFixed(2),
          'auto',
          '26'
        );
      }

      // 8. Step & Render Odie's First-Person Peripheral Arctic Tern Wings
      const isInspectingCard =
        Boolean(ls.pulledCousinStarId) ||
        Boolean(cardGestureRef.current) ||
        maxSpinSpeed > 0.35 ||
        (ctxSnap.tier === 'galaxy' &&
          !cam.autopilot &&
          flightMetrics.speed < 18 &&
          Math.abs(flightMetrics.turnRate) < 0.08);

      stepOdieCosmicWings(wingsRef.current, physicsDtSec, {
        speed: flightMetrics.speed,
        turnRate: flightMetrics.turnRate,
        bankRoll: cam.bankRoll,
        isAutopilot: Boolean(cam.autopilot?.active),
        isStrandRide: cam.autopilot?.kind === 'strand-ride',
        isInspectingCard,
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

    webglStage.scheduleNextFrame(tick);

    return () => {
      disposed = true;
      webglStage.dispose();
      webglStageRef.current = null;
    };
    // Mounted strictly once so HUD state updates never tear down WebGL or reset flight pose
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── 3D Sky & 3D Monolith Card Pointer / Touch / Wheel Handlers ───────────

  const handleCardPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    star: CosmicStarNode
  ) => {
    e.stopPropagation();
    let body = spinBodiesRef.current.get(star.id);
    if (!body) {
      body = createCardSpinBodyState();
      spinBodiesRef.current.set(star.id, body);
    }

    tactileRef.current?.unlock(soundMuted);
    const { caughtFastSpin, initialSpeed } = beginCardGrab(body);
    tactileRef.current?.onCardGrab(caughtFastSpin, initialSpeed, soundMuted);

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
      // Defer pointer capture strictly until drag threshold (>7px) is exceeded so normal clicks fire onClick cleanly!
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
    const isAlreadyFocused =
      star.id === focusedStarId || star.id === pulledCousinStarId;
    if (!isAlreadyFocused) {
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

  // Stage-level 360° Look Drag, Two-Finger Pinch Flight, Scroll-Wheel Depth Flight & Direct 3D Raycast Tap-to-Glide
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-web-hud="true"], button')) return;

    const d = skyDragRef.current;
    d.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (d.pointers.size === 1) {
      d.primaryId = e.pointerId;
      d.startX = e.clientX;
      d.startY = e.clientY;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.lastTs = performance.now();
      d.isDragging = false;
    } else if (d.pointers.size === 2) {
      const pts = Array.from(d.pointers.values());
      d.pinchLastDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      d.isDragging = true;
    }
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = skyDragRef.current;
    if (!d.pointers.has(e.pointerId)) {
      // Hover raycast highlight on desktop mouse move over deep space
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
        applyCosmicDepthThrust(cam, pinchDelta * 3.8, ctxSnap.nearestGalaxyDist);
      }
      d.pinchLastDist = dist;
      return;
    }

    if (e.pointerId !== d.primaryId) return;
    const total = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
    const now = performance.now();
    const dtSec = clamp((now - d.lastTs) / 1000, 0.004, 0.064);

    if (!d.isDragging && total > 7) {
      d.isDragging = true;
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
    const wasSkyTap = !d.isDragging && d.primaryId === e.pointerId;
    d.pointers.delete(e.pointerId);
    if (d.pointers.size === 0) {
      d.primaryId = null;
      d.isDragging = false;
      d.pinchLastDist = 0;
    }

    if (
      wasSkyTap &&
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
    const cam = cameraRef.current;
    const ctxSnap = evaluateCosmicContext(layout, cam);
    // Scroll up (negative deltaY) flies deeper forward along 3D gaze; scroll down pulls back
    applyCosmicDepthThrust(
      cam,
      clamp(-e.deltaY * 1.45, -360, 360),
      ctxSnap.nearestGalaxyDist
    );
  };

  // Derived HUD Labels
  const activeCluster = focusedSubjectId ? layout.clusterById[focusedSubjectId] : null;
  const activeGalaxy = focusedGalaxyId ? layout.galaxyById[focusedGalaxyId] : null;
  const activeStar = focusedStarId ? layout.starById[focusedStarId] : null;
  const canPullBack =
    cosmicTier !== 'supercluster' ||
    Boolean(focusedSubjectId || focusedGalaxyId || pulledCousinStarId);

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
      onPointerDown={handleStagePointerDown}
      onPointerMove={handleStagePointerMove}
      onPointerUp={handleStagePointerUp}
      onPointerCancel={handleStagePointerUp}
      onWheel={handleStageWheel}
      className="relative flex h-dvh w-full touch-none flex-col justify-between overflow-hidden bg-[#040915] text-[#F8F4EC] select-none"
    >
      {/* Layer 1: Three.js WebGL 360° Cosmic Nebulae, Star Nurseries & Gossamer Light Streams */}
      <div
        ref={webglMountRef}
        data-testid="cosmic-webgl-mount"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />

      {/* Layer 2A: GPU-Projected Semantic 3D Cosmic Anchors (Clusters, Galaxies & Beckoning Cousin Waypoints) */}
      <div
        aria-label="3D Cosmic Galaxy Clusters and Star Nurseries"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      >
        {/* 8 Discipline Galaxy Cluster Anchors */}
        {layout.clusters.map((cluster) => {
          const prog = progressOverlay.clusterState[cluster.subjectId];
          const isSelected = focusedSubjectId === cluster.subjectId;
          return (
            <button
              key={cluster.subjectId}
              ref={(el) => {
                clusterBtnRefs.current[cluster.subjectId] = el;
              }}
              type="button"
              data-testid={`web-cluster-${cluster.subjectId}`}
              aria-label={`${cluster.name} galaxy cluster: ${cluster.galaxyIds.length} galaxies, ${cluster.crossBridgeCount} cross-disciplinary connections`}
              onMouseEnter={() => {
                hoverRef.current.subjectId = cluster.subjectId;
              }}
              onMouseLeave={() => {
                if (hoverRef.current.subjectId === cluster.subjectId) {
                  hoverRef.current.subjectId = null;
                }
              }}
              onClick={() => handleFlyToCluster(cluster.subjectId)}
              style={{
                opacity: 0,
                left: 0,
                top: 0,
                borderColor: isSelected ? '#F3C979' : `${cluster.accentHex}66`,
              }}
              className={`group absolute flex min-h-[42px] flex-col items-center rounded-xl border px-3 py-1.5 text-center transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none ${
                isSelected
                  ? 'bg-[#0A182D]/95 shadow-[0_10px_28px_rgba(0,0,0,0.75)]'
                  : 'bg-[#061122]/90 hover:bg-[#0C1D36]/96'
              }`}
            >
              <span className="font-display text-xs font-bold tracking-wide whitespace-nowrap text-[#F8F4EC] sm:text-[13.5px]">
                {isCompactMobile ? cluster.shortName : cluster.name}
              </span>
              <span className="mt-0.5 font-mono text-[10px] whitespace-nowrap text-[#B8C7D8] tabular-nums">
                {prog && prog.completedCount > 0
                  ? `${prog.completedCount}/${prog.totalCount} · ${cluster.galaxyIds.length} galaxies`
                  : isCompactMobile
                    ? `${cluster.galaxyIds.length} galaxies`
                    : `${cluster.galaxyIds.length} galaxies · ${cluster.crossBridgeCount} bridges`}
              </span>
            </button>
          );
        })}

        {/* Nearby Swirling Subtopic Galaxy Nursery Anchors */}
        {mountedGalaxyIds.map((galId) => {
          const gal = layout.galaxyById[galId];
          if (!gal) return null;
          const st = progressOverlay.subtopicState[gal.id];
          const isSelected = focusedGalaxyId === gal.id;
          return (
            <button
              key={gal.id}
              ref={(el) => {
                galaxyBtnRefs.current[gal.id] = el;
              }}
              type="button"
              data-testid={`web-subtopic-${gal.id}`}
              aria-label={`${gal.cleanTitle} galaxy: ${gal.starIds.length} lesson stars, ${gal.crossBridgeCount} cross-disciplinary bridges`}
              onMouseEnter={() => {
                hoverRef.current.galaxyId = gal.id;
              }}
              onMouseLeave={() => {
                if (hoverRef.current.galaxyId === gal.id) {
                  hoverRef.current.galaxyId = null;
                }
              }}
              onClick={() => handleFlyToGalaxy(gal.id)}
              style={{ opacity: 0, left: 0, top: 0 }}
              className={`absolute flex min-h-[36px] max-w-[196px] items-center gap-1.5 rounded-xl border px-2.5 py-1 text-left transition-colors focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none ${
                isSelected
                  ? 'border-[#F3C979] bg-[#0F2038]/96 text-[#FFF8E6]'
                  : 'border-white/18 bg-[#071325]/92 text-[#E5ECF4] hover:border-[#2DD4BF]/80 hover:text-white'
              }`}
            >
              {st?.state === 'completed' ? (
                <Check className="h-3 w-3 shrink-0 text-[#F3C979]" aria-hidden="true" />
              ) : (
                <span
                  style={{ color: gal.accentHex }}
                  className="shrink-0 font-mono text-[10px] font-semibold tabular-nums"
                >
                  {String(gal.number).padStart(2, '0')}
                </span>
              )}
              <span className="truncate text-[11px] font-semibold whitespace-nowrap">
                {gal.shortLabel}
              </span>
            </button>
          );
        })}

        {/* Tethered Beckoning Cousin Waypoints along Outgoing Gossamer Tendrils */}
        {beckoningWaypoints.map((wp) => {
          if (!wp.cousinStar) return null;
          const isCurrentBridge = activeBridge?.id === wp.bridge.id;
          return (
            <button
              key={wp.bridge.id}
              ref={(el) => {
                waypointBtnRefs.current[wp.bridge.id] = el;
              }}
              type="button"
              data-testid={`cosmic-cousin-waypoint-${wp.bridge.id}`}
              aria-label={`Ride light strand to ${wp.cousinSubjectName}: ${wp.cousinStar.lesson.title}`}
              onClick={() => {
                setSelectedBridgeId(wp.bridge.id);
                handleRideGossamerStrand(wp.bridge);
              }}
              style={{
                opacity: 0,
                left: 0,
                top: 0,
                borderColor: isCurrentBridge
                  ? '#F3C979'
                  : `${wp.cousinStar.accentHex}75`,
              }}
              className="absolute flex min-h-[32px] max-w-[205px] items-center gap-1.5 rounded-lg border bg-[#061224]/94 px-2.5 py-1 text-left text-[11px] text-[#F8F4EC] shadow-[0_8px_20px_rgba(0,0,0,0.68)] transition-colors hover:border-[#F3C979] hover:bg-[#0D1E36]/96 focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none"
            >
              <span
                style={{ color: wp.cousinStar.accentHex }}
                className="shrink-0 font-mono text-[10px] font-semibold"
              >
                → {wp.cousinSubjectName}
              </span>
              <span className="truncate font-medium text-[#CBD5E1]">
                {wp.cousinStar.lesson.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Layer 2B: True 16px-Extruded 3D Glass-Stone Monolith Star Cards (Smoothly Blooming in 3D Space) */}
      <div
        style={{ perspective: '1080px', perspectiveOrigin: '50% 50%' }}
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      >
        {effectiveMountedStarIds.map((starId) => {
          const star = layout.starById[starId];
          if (!star) return null;
          const { lesson, subjectId } = star;
          const subj = getSubjectById(subjectId);
          const gal = layout.galaxyById[star.galaxyId];
          const rec = progress.lessons[lesson.id];
          const isCompleted = Boolean(rec?.completed);
          const totalSteps = Math.max(1, lesson.steps.length);
          const reachedSteps = isCompleted
            ? totalSteps
            : Math.min(totalSteps, (rec?.highestStepIndex ?? -1) + 1);
          const stepPct = Math.round((Math.max(0, reachedSteps) / totalSteps) * 100);

          const isFocused = star.id === focusedStarId;
          const isPulledCousin = star.id === pulledCousinStarId;
          const cardStatus = isCompleted
            ? 'done'
            : reachedSteps > 0 || isPulledCousin
              ? 'up-next'
              : 'active';

          const preview = resolveLessonPhenomenonPreview(lesson);
          const primaryBridge =
            (isPulledCousin && activeBridge) ||
            (isFocused && activeBridge) ||
            (star.primaryBridgeId ? graph.bridgeById[star.primaryBridgeId] : null);

          const cousinSubjId = primaryBridge
            ? primaryBridge.sourceSubjectId === subjectId
              ? primaryBridge.targetSubjectId
              : primaryBridge.sourceSubjectId
            : null;
          const cousinSubj = cousinSubjId ? getSubjectById(cousinSubjId) : null;

          const titleLen = lesson.title.length;
          const titleClass = isCompactMobile
            ? titleLen > 48
              ? 'text-[11px] leading-[1.20]'
              : 'text-[12px] leading-[1.22]'
            : titleLen > 50
              ? 'text-[12.5px] leading-[1.22]'
              : 'text-[13.5px] leading-[1.24]';

          return (
            <button
              key={star.id}
              ref={(el) => {
                starCardBtnRefs.current[star.id] = el;
              }}
              type="button"
              data-testid={`cosmic-star-card-${star.id}`}
              data-card-status={cardStatus}
              data-focused={isFocused || isPulledCousin ? 'true' : 'false'}
              data-grabbed="false"
              data-spin-active="false"
              data-rear-visible="false"
              data-overdrive="false"
              aria-label={`${lesson.title} (${subj?.name ?? subjectId}): ${
                star.bridgeIds.length
              } cross-disciplinary connections. ${
                isFocused || isPulledCousin
                  ? 'Click to open lesson, or drag to spin 3D card.'
                  : 'Click to focus connections, or drag to spin 3D card.'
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
              className="odyssey-spatial-card-btn absolute h-[174px] w-[166px] rounded-2xl text-left focus-visible:outline-none sm:h-[196px] sm:w-[208px]"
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
                  {/* Top Unboxed Discipline & Galaxy Kicker */}
                  <span className="flex items-center justify-between gap-1 font-mono text-[9.5px] tracking-tight text-[#CBD5E1] tabular-nums">
                    <span className="truncate">
                      <span style={{ color: star.accentHex }} className="font-semibold">
                        {subj?.shortName ?? subj?.name}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>
                        {isPulledCousin
                          ? 'Cousin'
                          : gal
                            ? String(gal.number).padStart(2, '0')
                            : `0${star.indexInGalaxy + 1}`}
                      </span>
                    </span>
                    <span className="shrink-0 text-[#F3C979]">
                      {isCompleted ? 'Done' : `${star.bridgeIds.length} br`}
                    </span>
                  </span>

                  {/* Live 16:9 Animated Scientific Phenomenon Diagram */}
                  <PhenomenonPreviewCard
                    spec={preview}
                    isEnergized={isFocused || isPulledCousin}
                    className="my-1 h-[62px] w-full shrink-0 sm:h-[74px]"
                  />

                  {/* Unclipped Fraunces Lesson Title */}
                  <span
                    className={`font-display block font-semibold tracking-[-0.01em] text-[#F8F4EC] ${titleClass}`}
                  >
                    {lesson.title}
                  </span>

                  {/* Progress Filament + Focus Launch Cue */}
                  <span className="mt-1 flex items-center justify-between gap-2">
                    <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/12">
                      <span
                        style={{
                          width: `${Math.max(isFocused || isPulledCousin ? 18 : 8, stepPct)}%`,
                          backgroundColor: isCompleted ? '#F3C979' : star.accentHex,
                        }}
                        className="block h-full rounded-full"
                      />
                    </span>
                    <span className="shrink-0 font-mono text-[9px] text-[#94A3B8] tabular-nums">
                      {isFocused || isPulledCousin ? (
                        <span className="font-semibold text-[#F3C979]">Open →</span>
                      ) : (
                        `${totalSteps} steps`
                      )}
                    </span>
                  </span>
                </span>
              </span>

              {/* Z = -8px Engraved Rear Monument Tablet Face: Cross-Disciplinary Shared Principle */}
              <span className="odyssey-monolith-rear flex-col justify-between p-2.5 text-left sm:p-3">
                <span className="font-mono text-[9px] font-semibold tracking-wider uppercase text-[#F3C979]">
                  Shared Principle
                  {cousinSubj ? ` · ${cousinSubj.shortName}` : ''}
                </span>
                {primaryBridge ? (
                  <span className="my-auto flex flex-col gap-1 overflow-hidden py-1">
                    <span className="font-display text-[11.5px] leading-snug font-semibold text-[#FFF4D2] sm:text-[12.5px]">
                      {primaryBridge.bridgeTitle}
                    </span>
                    <span className="text-[10px] leading-[1.35] text-[#CBD5E1] sm:text-[10.5px]">
                      {renderScientificText(
                        primaryBridge.sharedPrinciple,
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

      {/* Layer 3B: Soft 360° Screen-Edge Glow Beacons for Off-Screen Galaxy Clusters */}
      <div
        aria-label="Off-screen galaxy cluster directional beacons"
        className="pointer-events-none absolute inset-0 z-25 overflow-hidden"
      >
        {layout.clusters.map((cluster) => (
          <button
            key={`beacon-${cluster.subjectId}`}
            ref={(el) => {
              beaconBtnRefs.current[cluster.subjectId] = el;
            }}
            type="button"
            data-testid={`cosmic-edge-beacon-${cluster.subjectId}`}
            aria-label={`Turn toward ${cluster.name} galaxy cluster`}
            onClick={() => handleFlyToCluster(cluster.subjectId)}
            style={{
              opacity: 0,
              left: 0,
              top: 0,
              borderColor: `${cluster.accentHex}66`,
              boxShadow: `0 0 18px -3px ${cluster.accentHex}66`,
            }}
            className="absolute flex min-h-[26px] items-center gap-1 rounded-lg border bg-[#061121]/88 px-2 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap text-[#E2E8F0] transition-colors hover:border-[#F3C979] hover:text-white focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none"
          >
            <span style={{ color: cluster.accentHex }} aria-hidden="true">
              ✦
            </span>
            <span>{cluster.shortName}</span>
          </button>
        ))}
      </div>

      {/* Layer 3C: Minimal Floating Top Corner Controls (Zero Opaque Banner Wall & Zero Mobile Overlap) */}
      <div
        data-web-hud="true"
        className="pointer-events-none relative z-30 flex shrink-0 items-center justify-between gap-1.5 px-2.5 pt-2 sm:gap-3 sm:px-5 sm:pt-3.5"
      >
        {/* Top-Left: Odyssey Perch Wordmark + Mode Switch + Smoked-Glass Cosmic Scale Trail */}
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
              mascotPerched={!perchEmpty}
              isActivePerch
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
                  if (canPullBack) handlePullBackOverview();
                }}
                className="min-h-[28px] rounded-lg bg-[#225D58] px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-[#F8F4EC] transition-colors hover:bg-[#2A6F69] sm:min-h-[30px] sm:px-2.5 sm:text-[11.5px]"
              >
                <span className="sm:hidden">Connections</span>
                <span className="hidden sm:inline">Interdisciplinary Connections</span>
              </button>
            </div>
          </div>

          {/* Crisp Smoked-Glass Scale Trail on Desktop */}
          <nav
            aria-label="Cosmic scale location"
            className="hidden items-center gap-1.5 rounded-xl border border-white/12 bg-[#06101F]/90 px-3 py-1.5 font-mono text-[11px] text-[#CBD5E1] shadow-[0_8px_20px_rgba(0,0,0,0.55)] lg:flex"
          >
            <button
              type="button"
              onClick={handlePullBackOverview}
              className="transition-colors hover:text-[#F3C979]"
            >
              All Clusters
            </button>
            {activeCluster && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => handleFlyToCluster(activeCluster.subjectId)}
                  style={{ color: activeCluster.accentHex }}
                  className="font-semibold transition-opacity hover:opacity-85"
                >
                  {activeCluster.shortName}
                </button>
              </>
            )}
            {activeGalaxy && (
              <>
                <span aria-hidden="true">·</span>
                <span className="max-w-[180px] truncate text-[#F8F4EC]">
                  {activeGalaxy.shortLabel}
                </span>
              </>
            )}
          </nav>
        </div>

        {/* Top-Right: Topic Room Jump, Pull Back Overview & Audio Toggle */}
        <div
          data-testid="cosmic-top-right-bar"
          className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-1.5"
        >
          {activeGalaxy && (
            <button
              type="button"
              data-testid="cosmic-open-topic-room"
              onClick={() => onOpenSubtopic(activeGalaxy.subjectId, activeGalaxy.id)}
              className="hidden min-h-[36px] items-center gap-1.5 rounded-xl border border-white/16 bg-[#06101F]/94 px-3 text-xs font-semibold whitespace-nowrap text-[#E2E8F0] transition-colors hover:border-[#2DD4BF]/70 hover:text-white md:inline-flex"
            >
              <span>Topic Room</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          {canPullBack && (
            <button
              type="button"
              data-testid="web-reset-overview"
              onClick={handlePullBackOverview}
              className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-[#F3C979]/45 bg-[#06101F]/94 px-2 text-[11px] font-semibold whitespace-nowrap text-[#F3C979] shadow-[0_8px_20px_rgba(0,0,0,0.65)] transition-colors hover:border-[#F3C979] hover:bg-[#0D1E36] sm:min-h-[36px] sm:gap-1.5 sm:px-2.5 sm:text-xs"
            >
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{pulledCousinStarId ? 'Release' : 'Pull Back'}</span>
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

      {/* Layer 3D: Collapsible Bottom Smoked-Glass Cross-Disciplinary Bridge Dock */}
      {activeBridge && activeBridgeEndpoints && (
        <div
          data-web-hud="true"
          className="pointer-events-none relative z-30 mx-auto mt-auto w-full max-w-[850px] px-2.5 pb-2.5 sm:px-5 sm:pb-3.5"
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
            /* Mobile Compact Single-Bar Bridge Dock (< 15% aggregate sticky height!) */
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
                  {' · Tap for bridge'}
                </span>
                <span className="font-display truncate text-xs font-semibold text-[#F8F4EC]">
                  {activeBridge.bridgeTitle}
                </span>
              </button>

              <div className="flex shrink-0 items-center gap-1.5">
                {cosmicTier === 'galaxy' && (
                  <button
                    type="button"
                    data-testid="cosmic-compare-cousin"
                    onClick={handleToggleCompareCousin}
                    aria-label={
                      pulledCousinStarId
                        ? 'Release cousin card'
                        : 'Compare cousin card side by side'
                    }
                    className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl border px-2.5 text-[11px] font-semibold ${
                      pulledCousinStarId
                        ? 'border-[#F3C979] bg-[#F3C979]/18 text-[#FFF4D2]'
                        : 'border-white/16 bg-white/6 text-[#E2E8F0]'
                    }`}
                  >
                    <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{pulledCousinStarId ? 'Release' : 'Compare'}</span>
                  </button>
                )}
                <button
                  type="button"
                  data-testid="cosmic-ride-strand"
                  onClick={() => handleRideGossamerStrand()}
                  className="inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-[#225D58] px-2.5 text-[11px] font-semibold whitespace-nowrap text-[#F8F4EC] hover:bg-[#2A6F69]"
                >
                  <span>Ride</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-testid="cosmic-toggle-dock"
                  aria-label="Expand bridge details"
                  onClick={() => setMobileDockExpanded(true)}
                  className="inline-flex h-[34px] w-[30px] items-center justify-center rounded-lg text-[#94A3B8] hover:text-white"
                >
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            /* Full Academic Cross-Disciplinary Bridge Dock (Desktop & Expanded Mobile) */
            <section
              data-testid="cosmic-bridge-dock"
              aria-label="Cross-Disciplinary Conceptual Bridge"
              className="pointer-events-auto rounded-2xl border border-white/15 bg-[#06101F]/95 px-3.5 py-3 shadow-[0_16px_38px_rgba(0,0,0,0.84)] sm:px-5 sm:py-3.5"
            >
              {/* Top Metadata Row: Unboxed Discipline Pair + Bridge Stepper + Hide Toggle */}
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 truncate font-mono text-[10.5px] text-[#B8C7D8] sm:text-[11px]">
                  <span
                    style={{ color: activeBridgeEndpoints.homeStar?.accentHex }}
                    className="font-semibold"
                  >
                    {activeBridgeEndpoints.homeSubject?.shortName}
                  </span>
                  {activeBridgeEndpoints.homeGalaxy && (
                    <span className="hidden sm:inline">
                      {' · '}
                      {activeBridgeEndpoints.homeGalaxy.shortLabel}
                    </span>
                  )}
                  <span className="mx-1.5 text-[#F3C979]">⇄</span>
                  <span
                    style={{ color: activeBridgeEndpoints.cousinStar?.accentHex }}
                    className="font-semibold"
                  >
                    {activeBridgeEndpoints.cousinSubject?.shortName}
                  </span>
                  {activeBridgeEndpoints.cousinGalaxy && (
                    <span className="hidden sm:inline">
                      {' · '}
                      {activeBridgeEndpoints.cousinGalaxy.shortLabel}
                    </span>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {contextualBridges.length > 1 && (
                    <div className="flex items-center gap-0.5 font-mono text-[10.5px] text-[#94A3B8] tabular-nums">
                      <button
                        type="button"
                        data-testid="cosmic-prev-bridge"
                        aria-label="Previous cross-disciplinary bridge"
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
                        aria-label="Next cross-disciplinary bridge"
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

              {/* Bridge Title, Shared Principle & Action Controls */}
              <div className="mt-1.5 flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-sm font-bold tracking-[-0.01em] text-[#FFF6E0] sm:text-[16px]">
                    {activeBridge.bridgeTitle}
                  </h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#CBD5E1] sm:text-[12.5px]">
                    {renderScientificText(
                      activeBridge.sharedPrinciple,
                      `dock-${activeBridge.id}`
                    )}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:flex-nowrap">
                  {cosmicTier === 'galaxy' || activeStar ? (
                    <>
                      <button
                        type="button"
                        data-testid="cosmic-compare-cousin"
                        onClick={handleToggleCompareCousin}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                          pulledCousinStarId
                            ? 'border-[#F3C979] bg-[#F3C979]/18 text-[#FFF4D2] hover:bg-[#F3C979]/25'
                            : 'border-white/16 bg-white/6 text-[#E2E8F0] hover:border-[#F3C979]/60 hover:text-white'
                        }`}
                      >
                        <Columns2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {pulledCousinStarId
                            ? 'Release Cousin'
                            : 'Compare Side-by-Side'}
                        </span>
                      </button>

                      <button
                        type="button"
                        data-testid="cosmic-ride-strand"
                        onClick={() => handleRideGossamerStrand()}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#2DD4BF]/45 bg-[#12353A] px-3 text-xs font-semibold whitespace-nowrap text-[#E6FFFA] transition-colors hover:border-[#2DD4BF] hover:bg-[#18464C]"
                      >
                        <span>
                          Ride Strand to{' '}
                          {activeBridgeEndpoints.cousinSubject?.shortName}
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
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#225D58] px-3.5 text-xs font-semibold whitespace-nowrap text-[#F8F4EC] transition-colors hover:bg-[#2A6F69]"
                        >
                          <span>Open Lesson</span>
                        </button>
                      )}
                    </>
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
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/16 bg-white/6 px-3 text-xs font-semibold whitespace-nowrap text-[#E2E8F0] transition-colors hover:border-[#F3C979]/65 hover:text-white"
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
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#225D58] px-3.5 text-xs font-semibold whitespace-nowrap text-[#F8F4EC] transition-colors hover:bg-[#2A6F69]"
                      >
                        <span>
                          Ride Strand to{' '}
                          {activeBridgeEndpoints.cousinSubject?.shortName}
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
