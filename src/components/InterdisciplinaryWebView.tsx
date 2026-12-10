import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  Minus,
  Plus,
  RotateCw,
  Shuffle,
} from 'lucide-react';
import { getSubjectById } from '../data/subjects';
import { getLessonById } from '../data/lessons';
import type { RectBox } from '../engine/birdFlightMath';
import {
  getCardBackTypographyClass,
  resolveLessonCardBackSummary,
  stripCardBackMarkup,
} from '../engine/cardBackCopy';
import {
  CONNECTION_LENSES,
  DEFAULT_WEB_CAMERA_DIST,
  MAX_WEB_CAMERA_DIST,
  MIN_WEB_CAMERA_DIST,
  buildFocusedFloatingCards,
  computeGraphProgressOverlay,
  createWebCameraState,
  filterBridgesByLens,
  getInterdisciplinaryGraph,
  resolveScreenLabelCollisions,
  stepWebCamera,
  type ConceptBridgeEdge,
  type ConnectionLensId,
  type ProjectedWebPoint,
  type ScreenLabelBox,
} from '../engine/interdisciplinaryGraph';
import {
  renderInterdisciplinaryWebCanvas,
  type CardScreenAnchor,
  type ProjectedSceneCache,
} from '../engine/interdisciplinaryCanvasRenderer';
import { resolveLessonPhenomenonPreview } from '../engine/phenomenonPreviews';
import { clamp } from '../engine/spatialRoomMath';
import { SUBJECT_ROOM_THEMES } from '../engine/subjectRoomThemes';
import type { SubjectId, UserProgress } from '../types/curriculum';
import { AmbientPhenomenonGlyph } from './AmbientPhenomenonGlyph';
import { FlightSoundToggle, OdysseyWordmark } from './OdysseyBrand';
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
  const graph = useMemo(() => getInterdisciplinaryGraph(), []);
  const progressOverlay = useMemo(
    () => computeGraphProgressOverlay(graph, progress),
    [graph, progress]
  );

  const [activeLens, setActiveLens] = useState<ConnectionLensId>('all');
  const [selectedSubjectId, setSelectedSubjectId] = useState<SubjectId | null>(
    initialSubjectId
  );
  const [pairSubjects, setPairSubjects] = useState<[SubjectId, SubjectId] | null>(null);
  const [selectedSubtopicId, setSelectedSubtopicId] = useState<string | null>(
    initialSubtopicId
  );
  const [selectedBridgeId, setSelectedBridgeId] = useState<string | null>(null);
  const [showFloatingCards, setShowFloatingCards] = useState<boolean>(
    Boolean(initialSubtopicId)
  );
  const [showcaseIdx, setShowcaseIdx] = useState<number>(0);
  const [flippedCardIds, setFlippedCardIds] = useState<Record<string, boolean>>({});
  const [cardTilts, setCardTilts] = useState<
    Record<string, { rx: number; ry: number }>
  >({});

  const [viewport, setViewport] = useState<{ w: number; h: number }>(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1440,
    h: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const clusterBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const subtopicBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const floatingCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const cardAnchorsRef = useRef<CardScreenAnchor[]>([]);
  const projCacheRef = useRef<ProjectedSceneCache>({
    clusters: {} as Record<SubjectId, ProjectedWebPoint>,
    subtopics: {},
    bundles: {},
  });

  const initialOverviewDist =
    typeof window !== 'undefined' && window.innerWidth < 720
      ? 1260
      : DEFAULT_WEB_CAMERA_DIST;

  const cameraRef = useRef(
    createWebCameraState(
      initialSubtopicId ? 540 : initialSubjectId ? 620 : initialOverviewDist
    )
  );

  const hoverRef = useRef<{
    subjectId: SubjectId | null;
    subtopicId: string | null;
    bundleId: string | null;
  }>({
    subjectId: null,
    subtopicId: null,
    bundleId: null,
  });

  const dragRef = useRef({
    pointers: new Map<number, { x: number; y: number }>(),
    primaryId: null as number | null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTs: 0,
    isDragging: false,
    pinchStartDist: 0,
    pinchStartCamDist: DEFAULT_WEB_CAMERA_DIST,
  });

  // Sync viewport size and adjust overview distance when switching between desktop & mobile
  useEffect(() => {
    const sync = () => {
      const el = stageRef.current;
      const w = el ? el.clientWidth : window.innerWidth;
      const h = el ? el.clientHeight : window.innerHeight;
      if (w > 0 && h > 0) {
        setViewport((prev) => {
          if (prev.w === w && prev.h === h) return prev;
          const wasMobile = prev.w < 720;
          const nowMobile = w < 720;
          if (
            wasMobile !== nowMobile &&
            !renderStateRef.current.selectedSubjectId &&
            !renderStateRef.current.pairSubjects &&
            !renderStateRef.current.selectedSubtopicId
          ) {
            const targetDist = nowMobile ? 1260 : DEFAULT_WEB_CAMERA_DIST;
            cameraRef.current.targetDistance = targetDist;
            cameraRef.current.distance = targetDist;
          }
          return { w, h };
        });
      }
    };
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);

  // Respond to initialSubjectId / initialSubtopicId prop changes (e.g., deep link from 3D room)
  useEffect(() => {
    const cam = cameraRef.current;
    if (initialSubtopicId && graph.subtopicById[initialSubtopicId]) {
      const node = graph.subtopicById[initialSubtopicId];
      setSelectedSubjectId(node.subjectId);
      setPairSubjects(null);
      setSelectedSubtopicId(initialSubtopicId);
      setShowFloatingCards(true);
      cam.desiredTarget = { ...node.position };
      cam.targetDistance = 540;
    } else if (initialSubjectId && graph.clusterById[initialSubjectId]) {
      const cluster = graph.clusterById[initialSubjectId];
      setSelectedSubjectId(initialSubjectId);
      setPairSubjects(null);
      setSelectedSubtopicId(null);
      setShowFloatingCards(false);
      cam.desiredTarget = { ...cluster.position };
      cam.targetDistance = 630;
    }
  }, [graph, initialSubjectId, initialSubtopicId]);

  const lensBridges = useMemo(
    () => filterBridgesByLens(graph, activeLens),
    [graph, activeLens]
  );

  // Curated highlights pool for the All-Disciplines Discovery bar
  const curatedShowcasePool = useMemo(() => {
    const highlights = lensBridges.filter((b) => b.isCuratedHighlight);
    return highlights.length > 0 ? highlights : lensBridges;
  }, [lensBridges]);

  // Bridges relevant to current discipline / pair / subtopic selection
  const contextualBridges = useMemo(() => {
    if (selectedSubtopicId) {
      const list = lensBridges.filter(
        (b) =>
          b.sourceSubtopicId === selectedSubtopicId ||
          b.targetSubtopicId === selectedSubtopicId
      );
      return list.length > 0
        ? list
        : graph.bridges.filter(
            (b) =>
              b.sourceSubtopicId === selectedSubtopicId ||
              b.targetSubtopicId === selectedSubtopicId
          );
    }
    if (pairSubjects) {
      const [a, b] = pairSubjects;
      const list = lensBridges.filter(
        (e) =>
          (e.sourceSubjectId === a && e.targetSubjectId === b) ||
          (e.sourceSubjectId === b && e.targetSubjectId === a)
      );
      return list.length > 0
        ? list
        : graph.bridges.filter(
            (e) =>
              (e.sourceSubjectId === a && e.targetSubjectId === b) ||
              (e.sourceSubjectId === b && e.targetSubjectId === a)
          );
    }
    if (selectedSubjectId) {
      const list = lensBridges.filter(
        (e) =>
          e.sourceSubjectId === selectedSubjectId ||
          e.targetSubjectId === selectedSubjectId
      );
      return list.length > 0
        ? list
        : graph.bridges.filter(
            (e) =>
              e.sourceSubjectId === selectedSubjectId ||
              e.targetSubjectId === selectedSubjectId
          );
    }
    return curatedShowcasePool;
  }, [
    selectedSubtopicId,
    pairSubjects,
    selectedSubjectId,
    lensBridges,
    graph.bridges,
    curatedShowcasePool,
  ]);

  const activeBridge: ConceptBridgeEdge | null = useMemo(() => {
    if (selectedBridgeId && graph.bridgeById[selectedBridgeId]) {
      return graph.bridgeById[selectedBridgeId];
    }
    if (contextualBridges.length === 0) return null;
    const safeIdx =
      ((showcaseIdx % contextualBridges.length) + contextualBridges.length) %
      contextualBridges.length;
    return contextualBridges[safeIdx];
  }, [selectedBridgeId, graph.bridgeById, contextualBridges, showcaseIdx]);

  const isCompactMobile = viewport.w < 720;
  const maxFloatingCards = isCompactMobile ? 2 : 3;

  const focusedCardSet = useMemo(() => {
    if (!showFloatingCards || !activeBridge) {
      return { activeBridge: null, relatedBridges: [], cards: [] };
    }
    return buildFocusedFloatingCards(graph, {
      focusedBridgeId: activeBridge.id,
      focusedSubtopicId: selectedSubtopicId,
      activeLens,
      maxCards: maxFloatingCards,
    });
  }, [
    showFloatingCards,
    activeBridge,
    graph,
    selectedSubtopicId,
    activeLens,
    maxFloatingCards,
  ]);

  // Measure floating 3D card centers so the canvas behind them draws live pulsing energy tethers
  const syncFloatingCardAnchors = useCallback(() => {
    if (!showFloatingCards || focusedCardSet.cards.length === 0 || !stageRef.current) {
      cardAnchorsRef.current = [];
      return;
    }
    const stageRect = stageRef.current.getBoundingClientRect();
    const anchors: CardScreenAnchor[] = [];
    for (const c of focusedCardSet.cards) {
      const el = floatingCardRefs.current[c.lesson.id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      anchors.push({
        lessonId: c.lesson.id,
        subjectId: c.subjectId,
        accentHex: SUBJECT_ROOM_THEMES[c.subjectId].accentHex,
        x: r.left - stageRect.left + r.width * 0.5,
        y: r.top - stageRect.top + r.height * 0.5,
        isPrimary: c.role === 'primary',
      });
    }
    cardAnchorsRef.current = anchors;
  }, [showFloatingCards, focusedCardSet.cards]);

  useEffect(() => {
    syncFloatingCardAnchors();
    const id = window.setTimeout(syncFloatingCardAnchors, 80);
    return () => window.clearTimeout(id);
  }, [syncFloatingCardAnchors, viewport]);

  // Keep latest render options in a ref so the 60fps RAF loop never tears down the canvas
  const renderStateRef = useRef({
    activeLens,
    progressOverlay,
    selectedSubjectId,
    pairSubjects,
    selectedSubtopicId,
    activeBridge,
    showFloatingCards,
    isCompactMobile,
  });
  renderStateRef.current = {
    activeLens,
    progressOverlay,
    selectedSubjectId,
    pairSubjects,
    selectedSubtopicId,
    activeBridge,
    showFloatingCards,
    isCompactMobile,
  };

  // Camera navigation handlers
  const handleResetOverview = useCallback(() => {
    const cam = cameraRef.current;
    setSelectedSubjectId(null);
    setPairSubjects(null);
    setSelectedSubtopicId(null);
    setSelectedBridgeId(null);
    setShowFloatingCards(false);
    setFlippedCardIds({});
    cam.desiredTarget = { x: 0, y: 0, z: 0 };
    cam.targetDistance = isCompactMobile ? 1260 : DEFAULT_WEB_CAMERA_DIST;
    cam.targetYaw = 0.08;
    cam.targetPitch = 0.16;
  }, [isCompactMobile]);

  const handleFocusCluster = useCallback(
    (subjectId: SubjectId) => {
      const cluster = graph.clusterById[subjectId];
      if (!cluster) return;
      const cam = cameraRef.current;
      setSelectedSubjectId(subjectId);
      setPairSubjects(null);
      setSelectedSubtopicId(null);
      setSelectedBridgeId(null);
      setShowFloatingCards(false);
      setShowcaseIdx(0);
      cam.desiredTarget = { ...cluster.position };
      cam.targetDistance = isCompactMobile ? 760 : 580;
    },
    [graph.clusterById, isCompactMobile]
  );

  const handleFocusBundle = useCallback(
    (subjectA: SubjectId, subjectB: SubjectId, featuredBridgeId: string) => {
      const cA = graph.clusterById[subjectA];
      const cB = graph.clusterById[subjectB];
      if (!cA || !cB) return;
      const cam = cameraRef.current;
      setPairSubjects([subjectA, subjectB]);
      setSelectedSubjectId(null);
      setSelectedSubtopicId(null);
      setSelectedBridgeId(featuredBridgeId);
      setShowFloatingCards(false);
      setShowcaseIdx(0);
      cam.desiredTarget = {
        x: (cA.position.x + cB.position.x) * 0.5,
        y: (cA.position.y + cB.position.y) * 0.5,
        z: (cA.position.z + cB.position.z) * 0.5,
      };
      cam.targetDistance = isCompactMobile ? 840 : 720;
    },
    [graph.clusterById, isCompactMobile]
  );

  const handleFocusSubtopic = useCallback(
    (subtopicId: string) => {
      const sub = graph.subtopicById[subtopicId];
      if (!sub) return;
      const cam = cameraRef.current;
      setSelectedSubjectId(sub.subjectId);
      setPairSubjects(null);
      setSelectedSubtopicId(subtopicId);
      setSelectedBridgeId(null);
      setShowcaseIdx(0);
      setShowFloatingCards(true);
      setFlippedCardIds({});
      cam.desiredTarget = { ...sub.position };
      cam.targetDistance = 520;
    },
    [graph.subtopicById]
  );

  const handleCycleBridge = useCallback(
    (delta: number) => {
      if (contextualBridges.length === 0) return;
      const currentIdx = activeBridge
        ? Math.max(
            0,
            contextualBridges.findIndex((b) => b.id === activeBridge.id)
          )
        : showcaseIdx;
      const nextIdx =
        ((currentIdx + delta) % contextualBridges.length + contextualBridges.length) %
        contextualBridges.length;
      const nextBridge = contextualBridges[nextIdx];
      setShowcaseIdx(nextIdx);
      setSelectedBridgeId(nextBridge.id);
      setFlippedCardIds({});
    },
    [contextualBridges, activeBridge, showcaseIdx]
  );

  const handleZoomStep = useCallback((deltaDist: number) => {
    const cam = cameraRef.current;
    cam.targetDistance = clamp(
      cam.targetDistance + deltaDist,
      MIN_WEB_CAMERA_DIST,
      MAX_WEB_CAMERA_DIST
    );
  }, []);

  // Keyboard support (Escape backs out one zoom level)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showFloatingCards) {
          setShowFloatingCards(false);
        } else if (selectedSubtopicId || selectedSubjectId || pairSubjects) {
          handleResetOverview();
        }
      } else if (e.key === 'ArrowRight' && contextualBridges.length > 1) {
        handleCycleBridge(1);
      } else if (e.key === 'ArrowLeft' && contextualBridges.length > 1) {
        handleCycleBridge(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showFloatingCards,
    selectedSubtopicId,
    selectedSubjectId,
    pairSubjects,
    handleResetOverview,
    contextualBridges.length,
    handleCycleBridge,
  ]);

  // 60fps Interactive / Paced Idle Canvas + Diffed GPU-Projected Semantic DOM Overlay Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const projCache = projCacheRef.current;
    const domStyleCache = new WeakMap<
      HTMLButtonElement,
      { tf: string; op: string; pe: string; zi: string }
    >();

    const applyButtonStyle = (
      _key: string,
      btn: HTMLButtonElement,
      tf: string,
      op: string,
      pe: 'auto' | 'none',
      zi: string
    ) => {
      const prev = domStyleCache.get(btn);
      if (!prev) {
        domStyleCache.set(btn, { tf, op, pe, zi });
        if (tf) btn.style.transform = tf;
        btn.style.opacity = op;
        btn.style.pointerEvents = pe;
        if (zi) btn.style.zIndex = zi;
        return;
      }
      if (tf && prev.tf !== tf) {
        btn.style.transform = tf;
        prev.tf = tf;
      }
      if (prev.op !== op) {
        btn.style.opacity = op;
        prev.op = op;
      }
      if (prev.pe !== pe) {
        btn.style.pointerEvents = pe;
        prev.pe = pe;
      }
      if (zi && prev.zi !== zi) {
        btn.style.zIndex = zi;
        prev.zi = zi;
      }
    };

    let rafId = 0;
    let timerId = 0;
    let lastTs = 0;
    let elapsedSec = 0;
    let disposed = false;

    const scheduleNext = (delayMs: number) => {
      timerId = window.setTimeout(() => {
        if (!disposed) {
          rafId = window.requestAnimationFrame(tick);
        }
      }, delayMs);
    };

    const tick = (now: number) => {
      if (disposed) return;
      if (document.hidden) {
        lastTs = now;
        scheduleNext(200);
        return;
      }

      const cam = cameraRef.current;
      const cameraMoving =
        dragRef.current.isDragging ||
        Math.abs(cam.yaw - cam.targetYaw) > 0.0008 ||
        Math.abs(cam.pitch - cam.targetPitch) > 0.0008 ||
        Math.abs(cam.distance - cam.targetDistance) > 0.35 ||
        Math.abs(cam.target.x - cam.desiredTarget.x) > 0.25 ||
        Math.abs(cam.target.y - cam.desiredTarget.y) > 0.25 ||
        Math.abs(cam.target.z - cam.desiredTarget.z) > 0.25 ||
        Math.abs(cam.yawVelocity) > 0.002 ||
        Math.abs(cam.pitchVelocity) > 0.002;

      const dtMs = lastTs ? Math.min(96, Math.max(4, now - lastTs)) : 16;
      lastTs = now;
      const dtSec = dtMs / 1000;
      elapsedSec += dtSec;

      const stage = stageRef.current;
      const vw = stage ? stage.clientWidth : window.innerWidth;
      const vh = stage ? stage.clientHeight : window.innerHeight;
      if (vw <= 0 || vh <= 0) {
        scheduleNext(32);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const targetW = Math.round(vw * dpr);
      const targetH = Math.round(vh * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      stepWebCamera(cam, dtSec, dragRef.current.isDragging);

      const rs = renderStateRef.current;
      if (rs.showFloatingCards) {
        syncFloatingCardAnchors();
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderInterdisciplinaryWebCanvas(
        ctx,
        vw,
        vh,
        graph,
        cam,
        {
          timeSec: elapsedSec,
          activeLens: rs.activeLens,
          progressOverlay: rs.progressOverlay,
          selectedSubjectId: rs.selectedSubjectId,
          pairSubjects: rs.pairSubjects,
          selectedSubtopicId: rs.selectedSubtopicId,
          hoveredSubjectId: hoverRef.current.subjectId,
          hoveredSubtopicId: hoverRef.current.subtopicId,
          hoveredBundleId: hoverRef.current.bundleId,
          activeBridge: rs.activeBridge,
          showFloatingCards: rs.showFloatingCards,
          cardAnchors: cardAnchorsRef.current,
          reducedMotion,
        },
        projCache
      );

      // Safe interactive sky bounds (keeping projected nodes clear of top header & bottom inspector)
      const safeTop = rs.isCompactMobile ? 102 : 114;
      const safeBottom = vh - (rs.isCompactMobile ? 196 : 210);
      const safeMarginX = rs.isCompactMobile ? 10 : 22;
      const hasTopicLevel =
        Boolean(rs.selectedSubjectId || rs.pairSubjects) || cam.distance < 780;

      // 1. Position 8 Discipline Cluster Buttons (with 2D collision relaxation at steep orbit angles)
      const visibleClusterBoxes: Array<
        ScreenLabelBox & { sc: number; op: string; zi: string }
      > = [];

      for (const cluster of graph.clusters) {
        const btn = clusterBtnRefs.current[cluster.subjectId];
        const p = projCache.clusters[cluster.subjectId];
        if (!btn || !p) continue;

        const inSafeBand = p.visible && p.sy >= safeTop - 28 && p.sy <= safeBottom + 28;
        if (rs.showFloatingCards || !inSafeBand) {
          applyButtonStyle(`cluster-${cluster.subjectId}`, btn, '', '0', 'none', '');
          continue;
        }

        const isSelected =
          rs.selectedSubjectId === cluster.subjectId ||
          rs.pairSubjects?.[0] === cluster.subjectId ||
          rs.pairSubjects?.[1] === cluster.subjectId;
        const dimUnselected =
          (rs.selectedSubjectId || rs.pairSubjects) && !isSelected;

        const sc = clamp(p.scale * 0.96, 0.78, 1.12);
        const halfW = (rs.isCompactMobile ? 54 : 88) * sc;
        const halfH = 23 * sc;
        visibleClusterBoxes.push({
          id: cluster.subjectId,
          x: p.sx,
          y: p.sy,
          halfW,
          halfH,
          sc,
          op: dimUnselected ? '0.34' : '1',
          zi: String(Math.max(10, Math.round(2000 - p.cz))),
        });
      }

      const resolvedClusters = resolveScreenLabelCollisions(
        visibleClusterBoxes,
        {
          minX: safeMarginX,
          maxX: vw - safeMarginX,
          minY: safeTop,
          maxY: Math.max(safeTop + 60, safeBottom),
        },
        2
      );

      for (let i = 0; i < resolvedClusters.length; i++) {
        const rBox = resolvedClusters[i];
        const meta = visibleClusterBoxes[i];
        const btn = clusterBtnRefs.current[rBox.id];
        if (!btn || !meta) continue;
        const qx = Math.round(rBox.x * 2) * 0.5;
        const qy = Math.round(rBox.y * 2) * 0.5;
        const qsc = Math.round(meta.sc * 100) / 100;
        const tf = `translate3d(${qx}px, ${qy}px, 0) translate(-50%, -50%) scale(${qsc})`;
        applyButtonStyle(`cluster-${rBox.id}`, btn, tf, meta.op, 'auto', meta.zi);
      }

      // 2. Position Subtopic Star Buttons (with 2D collision relaxation so zero topic stars overlap)
      const visibleSubBoxes: Array<
        ScreenLabelBox & { sc: number; zi: string }
      > = [];

      for (const sub of graph.subtopics) {
        const btn = subtopicBtnRefs.current[sub.id];
        const p = projCache.subtopics[sub.id];
        if (!btn || !p) continue;

        const belongsToSelected = rs.pairSubjects
          ? sub.subjectId === rs.pairSubjects[0] || sub.subjectId === rs.pairSubjects[1]
          : rs.selectedSubjectId
            ? sub.subjectId === rs.selectedSubjectId
            : cam.distance < 720;

        if (
          rs.showFloatingCards ||
          !hasTopicLevel ||
          !belongsToSelected ||
          !p.visible ||
          p.sy < safeTop - 24 ||
          p.sy > safeBottom + 24 ||
          p.sx < 24 ||
          p.sx > vw - 24
        ) {
          applyButtonStyle(`sub-${sub.id}`, btn, '', '0', 'none', '');
          continue;
        }

        const sc = clamp(p.scale * 0.92, 0.82, 1.08);
        const halfW = (rs.isCompactMobile ? 68 : 88) * sc;
        const halfH = 20 * sc;
        visibleSubBoxes.push({
          id: sub.id,
          x: p.sx,
          y: p.sy,
          halfW,
          halfH,
          sc,
          zi: String(Math.max(25, Math.round(2500 - p.cz))),
        });
      }

      const resolvedSubs = resolveScreenLabelCollisions(
        visibleSubBoxes,
        {
          minX: safeMarginX,
          maxX: vw - safeMarginX,
          minY: safeTop,
          maxY: Math.max(safeTop + 60, safeBottom),
        },
        3
      );

      for (let i = 0; i < resolvedSubs.length; i++) {
        const rBox = resolvedSubs[i];
        const meta = visibleSubBoxes[i];
        const btn = subtopicBtnRefs.current[rBox.id];
        if (!btn || !meta) continue;
        const qx = Math.round(rBox.x * 2) * 0.5;
        const qy = Math.round(rBox.y * 2) * 0.5;
        const qsc = Math.round(meta.sc * 100) / 100;
        const tf = `translate3d(${qx}px, ${qy}px, 0) translate(-50%, -50%) scale(${qsc})`;
        applyButtonStyle(`sub-${rBox.id}`, btn, tf, '1', 'auto', meta.zi);
      }

      scheduleNext(cameraMoving ? 14 : 64);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      disposed = true;
      window.clearTimeout(timerId);
      window.cancelAnimationFrame(rafId);
    };
  }, [graph, syncFloatingCardAnchors]);

  // 3D Orbit / Pinch Pointer Handlers on Constellation Stage
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-web-hud="true"]')) return;
    if ((e.target as HTMLElement).closest('button')) return;

    const d = dragRef.current;
    d.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (d.pointers.size === 1) {
      d.primaryId = e.pointerId;
      d.startX = e.clientX;
      d.startY = e.clientY;
      d.lastX = e.clientX;
      d.lastY = e.clientY;
      d.lastTs = performance.now();
      d.isDragging = false;
      cameraRef.current.yawVelocity = 0;
      cameraRef.current.pitchVelocity = 0;
    } else if (d.pointers.size === 2) {
      const pts = Array.from(d.pointers.values());
      d.pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      d.pinchStartCamDist = cameraRef.current.targetDistance;
      d.isDragging = true;
    }
  };

  // Hit-test nearest inter-discipline filament midpoint on the 3D sky (clean canvas interaction, zero floating clutter)
  const findFilamentBundleNear = useCallback(
    (clientX: number, clientY: number) => {
      if (showFloatingCards || selectedSubtopicId) return null;
      const stage = stageRef.current;
      if (!stage) return null;
      const rect = stage.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      let best = null as (typeof graph.disciplineBundles)[number] | null;
      let bestDist = 28;
      for (const bundle of graph.disciplineBundles) {
        const bp = projCacheRef.current.bundles[bundle.id];
        if (!bp || !bp.visible) continue;
        const dist = Math.hypot(bp.x - x, bp.y - y);
        if (dist < bestDist) {
          bestDist = dist;
          best = bundle;
        }
      }
      return best;
    },
    [graph.disciplineBundles, showFloatingCards, selectedSubtopicId]
  );

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.pointers.has(e.pointerId)) {
      if (e.pointerType === 'mouse' && !(e.target as HTMLElement).closest('button')) {
        const hitBundle = findFilamentBundleNear(e.clientX, e.clientY);
        hoverRef.current.bundleId = hitBundle ? hitBundle.id : null;
      }
      return;
    }
    d.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const cam = cameraRef.current;
    if (d.pointers.size === 2) {
      const pts = Array.from(d.pointers.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (d.pinchStartDist > 12) {
        const delta = d.pinchStartDist - dist;
        cam.targetDistance = clamp(
          d.pinchStartCamDist + delta * 2.3,
          MIN_WEB_CAMERA_DIST,
          MAX_WEB_CAMERA_DIST
        );
      }
      return;
    }

    if (e.pointerId !== d.primaryId) return;
    const dx = e.clientX - d.lastX;
    const dy = e.clientY - d.lastY;
    const total = Math.hypot(e.clientX - d.startX, e.clientY - d.startY);
    const now = performance.now();
    const dtSec = clamp((now - d.lastTs) / 1000, 0.004, 0.064);

    if (!d.isDragging && total > 6) {
      d.isDragging = true;
      try {
        stageRef.current?.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic test pointers
      }
    }

    if (d.isDragging) {
      const dYaw = -(dx / Math.max(360, viewport.w)) * 2.5;
      const dPitch = (dy / Math.max(480, viewport.h)) * 1.65;
      cam.targetYaw += dYaw;
      cam.targetPitch = clamp(cam.targetPitch + dPitch, -0.92, 0.92);
      cam.yawVelocity = clamp(dYaw / dtSec, -3.5, 3.5);
      cam.pitchVelocity = clamp(dPitch / dtSec, -2.0, 2.0);
    }

    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastTs = now;
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    const wasTap = !d.isDragging && d.primaryId === e.pointerId;
    d.pointers.delete(e.pointerId);
    if (d.pointers.size === 0) {
      d.primaryId = null;
      d.isDragging = false;
    }
    if (wasTap && !(e.target as HTMLElement).closest('button, [data-web-hud="true"]')) {
      const hitBundle = findFilamentBundleNear(e.clientX, e.clientY);
      if (hitBundle) {
        handleFocusBundle(
          hitBundle.subjectA,
          hitBundle.subjectB,
          hitBundle.featuredBridgeId
        );
      }
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-web-hud="true"]')) return;
    const cam = cameraRef.current;
    cam.targetDistance = clamp(
      cam.targetDistance + e.deltaY * 0.65,
      MIN_WEB_CAMERA_DIST,
      MAX_WEB_CAMERA_DIST
    );
  };

  const hasSubFocus = Boolean(
    selectedSubjectId || pairSubjects || selectedSubtopicId || showFloatingCards
  );

  const activeBridgeIndex = activeBridge
    ? Math.max(
        0,
        contextualBridges.findIndex((b) => b.id === activeBridge.id)
      )
    : 0;

  const sourceLesson = activeBridge ? getLessonById(activeBridge.sourceLessonId) : null;
  const targetLesson = activeBridge ? getLessonById(activeBridge.targetLessonId) : null;
  const sourceSubject = activeBridge ? getSubjectById(activeBridge.sourceSubjectId) : null;
  const targetSubject = activeBridge ? getSubjectById(activeBridge.targetSubjectId) : null;
  const sourceSubNode = activeBridge ? graph.subtopicById[activeBridge.sourceSubtopicId] : null;
  const targetSubNode = activeBridge ? graph.subtopicById[activeBridge.targetSubtopicId] : null;

  return (
    <div
      ref={stageRef}
      data-testid="interdisciplinary-web-view"
      onPointerDown={handleStagePointerDown}
      onPointerMove={handleStagePointerMove}
      onPointerUp={handleStagePointerUp}
      onPointerCancel={handleStagePointerUp}
      onWheel={handleWheel}
      className="relative flex h-dvh w-full touch-none flex-col justify-between overflow-hidden bg-[#040814] text-[#F8F4EC] select-none"
    >
      {/* Layer 1: Full-Viewport 60fps 3D Constellation & Neural-Filament Canvas */}
      <canvas
        ref={canvasRef}
        data-testid="interdisciplinary-web-canvas"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Layer 2: GPU-Projected Semantic 3D Interactive Nodes (Clusters & Subtopic Stars) */}
      <div
        aria-label="3D Interdisciplinary Constellation"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      >
        {/* 8 Discipline Cluster Nodes */}
        {graph.clusters.map((cluster) => {
          const prog = progressOverlay.clusterState[cluster.subjectId];
          const isSelected =
            selectedSubjectId === cluster.subjectId ||
            pairSubjects?.[0] === cluster.subjectId ||
            pairSubjects?.[1] === cluster.subjectId;

          return (
            <button
              key={cluster.subjectId}
              ref={(el) => {
                clusterBtnRefs.current[cluster.subjectId] = el;
              }}
              type="button"
              data-testid={`web-cluster-${cluster.subjectId}`}
              aria-label={`${cluster.name}: ${cluster.subtopicIds.length} topics, ${cluster.crossBridgeCount} cross-disciplinary connections`}
              onMouseEnter={() => {
                hoverRef.current.subjectId = cluster.subjectId;
              }}
              onMouseLeave={() => {
                if (hoverRef.current.subjectId === cluster.subjectId) {
                  hoverRef.current.subjectId = null;
                }
              }}
              onClick={() => handleFocusCluster(cluster.subjectId)}
              style={{
                opacity: 0,
                left: 0,
                top: 0,
                borderColor: isSelected ? '#F3C979' : `${cluster.accentHex}55`,
              }}
              className={`group absolute flex min-h-[42px] flex-col items-center rounded-2xl border px-3 py-1.5 text-center transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none ${
                isSelected
                  ? 'bg-[#0B192E]/96 shadow-[0_10px_28px_rgba(0,0,0,0.72)]'
                  : 'bg-[#071224]/92 hover:bg-[#0D1E38]/96'
              }`}
            >
              <span className="font-display text-xs font-bold tracking-wide whitespace-nowrap text-[#F8F4EC] sm:text-[13.5px]">
                {isCompactMobile ? cluster.shortName : cluster.name}
              </span>
              <span className="mt-0.5 font-mono text-[10px] whitespace-nowrap text-[#B6C5D6] tabular-nums">
                {prog && prog.completedCount > 0
                  ? `${prog.completedCount}/${prog.totalCount} · ${cluster.crossBridgeCount} bridges`
                  : isCompactMobile
                    ? `${cluster.crossBridgeCount} bridges`
                    : `${cluster.subtopicIds.length} topics · ${cluster.crossBridgeCount} bridges`}
              </span>
            </button>
          );
        })}

        {/* Orbiting Subtopic Star Buttons (Mounted only for the focused Discipline or Pair so accessibility tree & compositor stay crisp) */}
        {(selectedSubjectId || pairSubjects) &&
          !showFloatingCards &&
          graph.subtopics
            .filter((sub) =>
              pairSubjects
                ? sub.subjectId === pairSubjects[0] || sub.subjectId === pairSubjects[1]
                : sub.subjectId === selectedSubjectId
            )
            .map((sub) => {
              const st = progressOverlay.subtopicState[sub.id];
              const isSelected = selectedSubtopicId === sub.id;
              return (
                <button
                  key={sub.id}
                  ref={(el) => {
                    subtopicBtnRefs.current[sub.id] = el;
                  }}
                  type="button"
                  data-testid={`web-subtopic-${sub.id}`}
                  aria-label={`${sub.cleanTitle}: ${sub.crossBridgeCount} cross-disciplinary bridges. Tap to open floating 3D cards`}
                  onMouseEnter={() => {
                    hoverRef.current.subtopicId = sub.id;
                  }}
                  onMouseLeave={() => {
                    if (hoverRef.current.subtopicId === sub.id) {
                      hoverRef.current.subtopicId = null;
                    }
                  }}
                  onClick={() => handleFocusSubtopic(sub.id)}
                  style={{ opacity: 0, left: 0, top: 0 }}
                  className={`absolute flex min-h-[38px] max-w-[188px] items-center gap-1.5 rounded-xl border px-2.5 py-1 text-left transition-colors focus-visible:ring-2 focus-visible:ring-[#F3C979] focus-visible:outline-none ${
                    isSelected
                      ? 'border-[#F3C979] bg-[#102038]/96 text-[#FFF8E6]'
                      : st?.state === 'connected-ready'
                        ? 'border-[#F07143]/70 bg-[#0A1629]/95 text-[#F8F4EC] hover:border-[#F07143]'
                        : 'border-white/18 bg-[#081324]/94 text-[#E2E8F0] hover:border-[#2DD4BF]/75 hover:text-white'
                  }`}
                >
                  {st?.state === 'completed' ? (
                    <Check
                      className="h-3 w-3 shrink-0 text-[#F3C979]"
                      aria-label="Completed"
                    />
                  ) : (
                    <span
                      style={{
                        color:
                          st?.state === 'connected-ready' ? '#F07143' : sub.accentHex,
                      }}
                      className="shrink-0 font-mono text-[10px] font-semibold tabular-nums"
                    >
                      {String(sub.number).padStart(2, '0')}
                    </span>
                  )}
                  <span className="truncate text-[11px] font-semibold whitespace-nowrap">
                    {sub.shortLabel}
                  </span>
                </button>
              );
            })}
      </div>

      {/* Layer 3A: Top Navigation & Mode Switch Bar */}
      <div data-web-hud="true" className="relative z-30 shrink-0 pt-safe">
        <header className="border-b border-white/10 bg-[#050C1B]/95">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-15 sm:px-6">
            {/* Brand Wordmark + Odie Perch */}
            <div className="flex min-w-0 items-center gap-2.5">
              <OdysseyWordmark
                tone="dark"
                quietMascot
                className="text-[1.25rem] sm:text-[1.5rem]"
                mascotClassName="h-8 w-8 sm:h-9 sm:w-9"
                mascotPerched={!perchEmpty}
                isActivePerch
                onMascotClick={onSwitchToStandard}
                mascotAriaLabel="Return to Standard view"
              />
            </div>

            {/* Segmented Mode Control: Standard vs. Interdisciplinary Connections */}
            <div
              role="group"
              aria-label="Organization Mode"
              className="flex shrink-0 items-center gap-1 rounded-xl border border-white/14 bg-[#0B172A]/90 p-1"
            >
              <button
                type="button"
                data-testid="mode-switch-standard"
                onClick={onSwitchToStandard}
                className="min-h-[34px] shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-[#CBD5E1] transition-colors hover:bg-white/8 hover:text-white sm:px-3.5"
              >
                Standard
              </button>
              <button
                type="button"
                data-testid="mode-switch-connections"
                aria-current="page"
                onClick={() => {
                  if (hasSubFocus) handleResetOverview();
                }}
                className="min-h-[34px] shrink-0 rounded-lg bg-[#225D58] px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-[#F8F4EC] shadow-sm transition-colors hover:bg-[#2A6F69] sm:px-3.5"
              >
                <span className="sm:hidden">Connections</span>
                <span className="hidden sm:inline">Interdisciplinary Connections</span>
              </button>
            </div>

            {/* Right Controls: Reset View & Audio Toggle */}
            <div className="flex shrink-0 items-center gap-1.5">
              {hasSubFocus && (
                <button
                  type="button"
                  data-testid="web-reset-overview"
                  onClick={handleResetOverview}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-white/16 bg-white/6 px-2.5 text-xs font-semibold whitespace-nowrap text-[#F3C979] transition-colors hover:border-[#F3C979]/60 hover:bg-white/12"
                >
                  <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden md:inline">All Disciplines</span>
                </button>
              )}
              <FlightSoundToggle
                muted={soundMuted}
                onToggle={onToggleSound}
                tone="dark"
                className="min-h-[38px] min-w-[38px] rounded-xl"
              />
            </div>
          </div>
        </header>

        {/* Academic Inquiry Lens Filter Strip (Hidden on compact mobile while inspecting 3D cards to maximize card headroom) */}
        {!(isCompactMobile && showFloatingCards) && (
          <div className="border-b border-white/8 bg-[#060E1E]/94">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 overflow-x-auto px-3 py-1.5 no-scrollbar sm:px-6">
              <div
                role="group"
                aria-label="Academic Inquiry Lenses"
                className="flex items-center gap-1"
              >
                {CONNECTION_LENSES.map((lens) => {
                  const isActive = activeLens === lens.id;
                  return (
                    <button
                      key={lens.id}
                      type="button"
                      data-testid={`web-lens-${lens.id}`}
                      aria-pressed={isActive}
                      onClick={() => {
                        setActiveLens(lens.id);
                        setSelectedBridgeId(null);
                        setShowcaseIdx(0);
                      }}
                      className={`min-h-[32px] shrink-0 rounded-lg px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap transition-colors ${
                        isActive
                          ? 'bg-[#F3C979]/20 font-semibold text-[#FFF4D2] ring-1 ring-[#F3C979]/55'
                          : 'text-[#B6C5D6] hover:bg-white/8 hover:text-white'
                      }`}
                    >
                      {lens.shortLabel}
                    </button>
                  );
                })}
              </div>

              <div className="hidden shrink-0 items-center gap-1.5 font-mono text-[11px] whitespace-nowrap text-[#94A3B8] tabular-nums lg:flex">
                <span>8 disciplines</span>
                <span aria-hidden="true">·</span>
                <span>60 topics</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#F3C979]">{lensBridges.length} bridges</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Layer 3B: Center Stage — Materialized Floating 3D Odyssey Glass Monolith Cards (When Focused!) */}
      {showFloatingCards && focusedCardSet.cards.length >= 2 && (
        <div
          data-web-hud="true"
          data-testid="web-floating-cards-stage"
          className="pointer-events-none relative z-20 mx-auto flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center px-2.5 py-2 sm:px-6"
        >
          <div
            style={{ perspective: '1100px' }}
            className="grid w-full grid-cols-2 items-center justify-items-center gap-3 sm:gap-6 md:flex md:justify-center md:gap-9"
          >
            {focusedCardSet.cards.map((cardSpec, idx) => {
              const { lesson, subjectId, subtopicId, role } = cardSpec;
              const subj = getSubjectById(subjectId);
              const theme = SUBJECT_ROOM_THEMES[subjectId];
              const rec = progress.lessons[lesson.id];
              const isCompleted = Boolean(rec?.completed);
              const totalSteps = Math.max(1, lesson.steps.length);
              const isFlipped = Boolean(flippedCardIds[lesson.id]);
              const tilt = cardTilts[lesson.id] ?? { rx: 0, ry: idx === 0 ? 7 : idx === 1 ? -7 : 0 };
              const preview = resolveLessonPhenomenonPreview(lesson);
              const rearSummary = stripCardBackMarkup(
                resolveLessonCardBackSummary(lesson)
              );
              const rearTextClass = getCardBackTypographyClass(
                rearSummary.length
              );

              const titleLen = lesson.title.length;
              const titleClass = isCompactMobile
                ? titleLen > 46
                  ? 'text-[11.5px] leading-[1.22]'
                  : 'text-[12.5px] leading-[1.24]'
                : titleLen > 48
                  ? 'text-[13.5px] leading-[1.24]'
                  : 'text-[15px] leading-[1.26]';

              return (
                <div
                  key={lesson.id}
                  ref={(el) => {
                    floatingCardRefs.current[lesson.id] = el;
                  }}
                  data-testid={`web-floating-card-${lesson.id}`}
                  onPointerMove={(e) => {
                    if (e.pointerType !== 'mouse') return;
                    const r = e.currentTarget.getBoundingClientRect();
                    const nx = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
                    const ny = ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1;
                    setCardTilts((prev) => ({
                      ...prev,
                      [lesson.id]: { rx: -ny * 8, ry: nx * 11 },
                    }));
                  }}
                  onPointerLeave={() => {
                    setCardTilts((prev) => {
                      const next = { ...prev };
                      delete next[lesson.id];
                      return next;
                    });
                  }}
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: `rotateX(${tilt.rx.toFixed(1)}deg) rotateY(${(
                      tilt.ry + (isFlipped ? 180 : 0)
                    ).toFixed(1)}deg)`,
                    transition: 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="pointer-events-auto relative h-[176px] w-full max-w-[182px] sm:h-[192px] sm:max-w-[238px]"
                >
                  {/* Volumetric Laminated Core Rim */}
                  <div
                    aria-hidden="true"
                    style={{
                      borderColor: `${theme.accentHex}66`,
                      boxShadow: `0 18px 38px -12px rgba(0,0,0,0.82), 0 0 24px -6px ${theme.accentHex}55`,
                    }}
                    className="pointer-events-none absolute inset-0 rounded-2xl border bg-[#071324]/95"
                  />

                  {!isFlipped ? (
                    /* Front Face: Odyssey Smoked Spatial Glass Monolith */
                    <div className="odyssey-spatial-glass relative flex h-full w-full flex-col justify-between rounded-2xl px-3 py-2.5">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1.5 left-1.5 h-2 w-2 rounded-tl-[3px] border-t-[1.5px] border-l-[1.5px] border-[#F3C979]/70"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1.5 right-1.5 h-2 w-2 rounded-tr-[3px] border-t-[1.5px] border-r-[1.5px] border-[#F3C979]/70"
                      />

                      {/* Discipline Header + Flip Button */}
                      <div className="flex shrink-0 items-center justify-between gap-1 text-[10.5px]">
                        <span className="inline-flex min-w-0 items-center gap-1.5">
                          <AmbientPhenomenonGlyph
                            spec={preview}
                            className="h-3.5 w-3.5 shrink-0"
                          />
                          <span
                            style={{ color: theme.accentHex }}
                            className="truncate font-mono font-semibold whitespace-nowrap"
                          >
                            {subj?.shortName}
                            {lesson.courseCode ? ` · ${lesson.courseCode}` : ''}
                          </span>
                        </span>

                        <div className="flex shrink-0 items-center gap-1">
                          {isCompleted && (
                            <Check
                              className="h-3.5 w-3.5 text-[#F3C979]"
                              aria-label="Completed"
                            />
                          )}
                          <button
                            type="button"
                            aria-label={`Flip ${lesson.title} card to read summary`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setFlippedCardIds((prev) => ({
                                ...prev,
                                [lesson.id]: !prev[lesson.id],
                              }));
                            }}
                            className="flex h-6 w-6 items-center justify-center rounded-md text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-[#F3C979]"
                          >
                            <RotateCw className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* Full Unclipped Lesson Title */}
                      <button
                        type="button"
                        onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          onOpenLesson(lesson.id, {
                            left: rect.left,
                            top: rect.top,
                            width: rect.width,
                            height: rect.height,
                          });
                        }}
                        className="flex flex-1 items-center py-1 text-left focus-visible:outline-none"
                      >
                        <h3 className={`font-display font-bold text-[#F8F4EC] ${titleClass}`}>
                          {lesson.title}
                        </h3>
                      </button>

                      {/* Footer Metadata & Direct Open Lesson Action */}
                      <div className="flex shrink-0 items-center justify-between gap-1.5 border-t border-white/10 pt-1.5">
                        <span className="truncate font-mono text-[9.5px] whitespace-nowrap text-[#B6C5D6] tabular-nums">
                          {lesson.durationMinutes} min · {totalSteps} steps
                        </span>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            aria-label={`View ${subj?.shortName} topic room`}
                            onClick={() => onOpenSubtopic(subjectId, subtopicId)}
                            className="rounded-md px-1.5 py-0.5 text-[10px] font-medium whitespace-nowrap text-[#94A3B8] transition-colors hover:bg-white/10 hover:text-white"
                          >
                            Topic
                          </button>
                          <button
                            type="button"
                            data-testid={`web-open-lesson-${lesson.id}`}
                            onClick={(e) => {
                              const cardEl = floatingCardRefs.current[lesson.id];
                              const rect = (cardEl ?? e.currentTarget).getBoundingClientRect();
                              onOpenLesson(lesson.id, {
                                left: rect.left,
                                top: rect.top,
                                width: rect.width,
                                height: rect.height,
                              });
                            }}
                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10.5px] font-semibold whitespace-nowrap transition-colors ${
                              role === 'primary'
                                ? 'bg-[#225D58] text-[#F8F4EC] hover:bg-[#2B726C]'
                                : 'bg-white/12 text-[#F3C979] hover:bg-white/20'
                            }`}
                          >
                            <span>Open</span>
                            <ArrowRight className="h-2.5 w-2.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Rear Face (180° rotated back): Curated Complete-Sentence Curiosity Summary */
                    <div
                      style={{ transform: 'rotateY(180deg)' }}
                      className="relative flex h-full w-full flex-col justify-between rounded-2xl border border-[#F3C979]/40 bg-[#091526]/96 px-3 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px]">
                        <span
                          style={{ color: theme.accentHex }}
                          className="truncate font-mono font-semibold whitespace-nowrap"
                        >
                          {subj?.name}
                        </span>
                        <button
                          type="button"
                          aria-label={`Flip ${lesson.title} card back to front`}
                          onClick={() =>
                            setFlippedCardIds((prev) => ({
                              ...prev,
                              [lesson.id]: false,
                            }))
                          }
                          className="flex h-6 w-6 items-center justify-center rounded-md text-[#F3C979] hover:bg-white/10"
                        >
                          <RotateCw className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex flex-1 items-center justify-center text-center">
                        <p className={`text-balance text-[#E2E8F0] ${rearTextClass}`}>
                          {renderScientificText(rearSummary, `web-rear-${lesson.id}`)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenLesson(lesson.id)}
                        className="w-full rounded-lg bg-[#225D58] py-1 text-center text-[10.5px] font-semibold whitespace-nowrap text-[#F8F4EC] hover:bg-[#2B726C]"
                      >
                        Open Lesson
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Zoom Controls (Right Edge Floating Controls when viewing 3D Web) */}
      {!showFloatingCards && (
        <div
          data-web-hud="true"
          className="pointer-events-auto absolute right-3 bottom-48 z-20 flex flex-col gap-1.5 sm:right-5 sm:bottom-52"
        >
          <button
            type="button"
            aria-label="Zoom into constellation"
            onClick={() => handleZoomStep(-160)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/14 bg-[#071224]/94 text-[#E2E8F0] transition-colors hover:border-[#2DD4BF]/60 hover:text-white"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Zoom out of constellation"
            onClick={() => handleZoomStep(160)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/14 bg-[#071224]/94 text-[#E2E8F0] transition-colors hover:border-[#2DD4BF]/60 hover:text-white"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Layer 3C: Bottom Academic Cross-Disciplinary Connection Inspector Dock */}
      <footer
        data-web-hud="true"
        data-testid="web-connection-inspector"
        className="relative z-30 mx-auto w-full max-w-4xl shrink-0 px-3 pb-2.5 pb-safe sm:px-6 sm:pb-4"
      >
        {activeBridge && (
          <div className="rounded-2xl border border-white/14 bg-[#071224]/96 p-3 shadow-[0_16px_40px_rgba(0,0,0,0.75)] sm:p-4">
            {/* Connected Partner Disciplines Filter Bar (When a Discipline is selected & not viewing 3D cards) */}
            {!showFloatingCards && selectedSubjectId && !selectedSubtopicId && (
              <div className="mb-2 flex items-center gap-1.5 overflow-x-auto border-b border-white/8 pb-2 no-scrollbar">
                <span className="shrink-0 text-[11px] font-medium whitespace-nowrap text-[#94A3B8]">
                  Partner bridges:
                </span>
                {graph.disciplineBundles
                  .filter(
                    (b) =>
                      b.subjectA === selectedSubjectId ||
                      b.subjectB === selectedSubjectId
                  )
                  .slice(0, 6)
                  .map((b) => {
                    const partnerId =
                      b.subjectA === selectedSubjectId ? b.subjectB : b.subjectA;
                    const partnerSubj = getSubjectById(partnerId);
                    if (!partnerSubj) return null;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        data-testid={`web-partner-${partnerId}`}
                        onClick={() =>
                          handleFocusBundle(
                            b.subjectA,
                            b.subjectB,
                            b.featuredBridgeId
                          )
                        }
                        className="shrink-0 rounded-lg border border-white/12 bg-white/5 px-2 py-0.5 font-mono text-[10.5px] font-semibold whitespace-nowrap text-[#E2E8F0] tabular-nums transition-colors hover:border-[#F3C979]/65 hover:text-[#FFF4D2]"
                      >
                        {partnerSubj.shortName} · {b.bridgeCount}
                      </button>
                    );
                  })}
              </div>
            )}

            {/* Top Row: Unboxed Discipline Pair Metadata + Bridge Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#B6C5D6] sm:text-xs">
                {showFloatingCards && (
                  <button
                    type="button"
                    data-testid="web-close-floating-cards"
                    onClick={() => setShowFloatingCards(false)}
                    className="mr-1 inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-white/6 px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-[#F3C979] transition-colors hover:bg-white/14"
                  >
                    <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                    <span>Web</span>
                  </button>
                )}
                <span
                  style={{
                    color: sourceSubject
                      ? SUBJECT_ROOM_THEMES[sourceSubject.id].accentHex
                      : '#38BDF8',
                  }}
                  className="font-semibold whitespace-nowrap"
                >
                  {sourceSubject?.name}
                </span>
                {sourceSubNode && !isCompactMobile && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate text-[#94A3B8]">{sourceSubNode.shortLabel}</span>
                  </>
                )}
                <span aria-hidden="true" className="text-[#F3C979]">
                  ↔
                </span>
                <span
                  style={{
                    color: targetSubject
                      ? SUBJECT_ROOM_THEMES[targetSubject.id].accentHex
                      : '#A78BFA',
                  }}
                  className="font-semibold whitespace-nowrap"
                >
                  {targetSubject?.name}
                </span>
                {targetSubNode && !isCompactMobile && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="truncate text-[#94A3B8]">{targetSubNode.shortLabel}</span>
                  </>
                )}
              </div>

              {/* Bridge Navigation / Shuffle Controls */}
              <div className="flex shrink-0 items-center gap-1">
                {contextualBridges.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous cross-disciplinary connection"
                      onClick={() => handleCycleBridge(-1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-[#CBD5E1] transition-colors hover:bg-white/12 hover:text-white"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="px-1 font-mono text-[11px] whitespace-nowrap text-[#94A3B8] tabular-nums">
                      {activeBridgeIndex + 1}/{contextualBridges.length}
                    </span>
                    <button
                      type="button"
                      data-testid="web-next-bridge"
                      aria-label="Next cross-disciplinary connection"
                      onClick={() => handleCycleBridge(1)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/5 text-[#CBD5E1] transition-colors hover:bg-white/12 hover:text-white"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Bridge Title & Shared Principle */}
            <div className="mt-1.5 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
              <h2 className="font-display text-sm font-bold text-balance text-[#F8F4EC] sm:text-base">
                {activeBridge.bridgeTitle}
              </h2>
              <p className="font-mono text-[11px] text-[#F3C979] sm:shrink-0 sm:text-xs">
                {activeBridge.sharedPrinciple}
              </p>
            </div>

            {/* Academic Explanation (Always visible when inspecting cards/topics; concise on overview) */}
            <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1] sm:text-[13px]">
              {activeBridge.explanation}
            </p>

            {/* Action Row: Toggle Floating 3D Cards OR Open Connected Lessons Directly */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2">
              <span className="hidden text-[11px] text-[#94A3B8] sm:inline">
                {showFloatingCards
                  ? 'Hover or flip the floating 3D cards above, or open any connected lesson.'
                  : 'Drag sky to orbit in 3D · Tap any discipline, bridge, or star to explore.'}
              </span>

              <div className="flex w-full items-center justify-end gap-2 sm:w-auto">
                {!showFloatingCards ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleCycleBridge(1)}
                      className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border border-white/14 bg-white/5 px-3 text-xs font-semibold whitespace-nowrap text-[#E2E8F0] transition-colors hover:bg-white/12"
                    >
                      <Shuffle className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
                      <span>Another Bridge</span>
                    </button>
                    <button
                      type="button"
                      data-testid="web-inspect-3d-cards"
                      onClick={() => setShowFloatingCards(true)}
                      className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#225D58] px-3.5 text-xs font-semibold whitespace-nowrap text-[#F8F4EC] shadow-sm transition-colors hover:bg-[#2A6F69]"
                    >
                      <Layers className="h-3.5 w-3.5 text-[#F3C979]" aria-hidden="true" />
                      <span>Inspect 3D Cards</span>
                    </button>
                  </>
                ) : (
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    {sourceLesson && (
                      <button
                        type="button"
                        onClick={() => onOpenLesson(sourceLesson.id)}
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-white/16 bg-white/8 px-3 text-xs font-semibold whitespace-nowrap text-[#F8F4EC] transition-colors hover:bg-white/16"
                      >
                        <span>Open {sourceSubject?.shortName} Lab</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
                      </button>
                    )}
                    {targetLesson && (
                      <button
                        type="button"
                        onClick={() => onOpenLesson(targetLesson.id)}
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl bg-[#225D58] px-3 text-xs font-semibold whitespace-nowrap text-[#F8F4EC] transition-colors hover:bg-[#2A6F69]"
                      >
                        <span>Open {targetSubject?.shortName} Lab</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#F3C979]" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
};
