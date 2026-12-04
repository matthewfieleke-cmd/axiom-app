import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { getSubjectById } from './data/subjects';
import { ALL_LESSONS, getLessonById } from './data/lessons';
import {
  findSubtopicForLesson,
  getSubjectSubtopics,
  getSubtopicById,
} from './data/subjectCatalog';
import {
  completeLessonProgress,
  loadProgressFromStorage,
  recordLessonStepProgress,
  saveProgressToStorage,
} from './engine/progress';
import type { RectBox } from './engine/birdFlightMath';
import type { PerchRingSpot } from './engine/odieCuriosity';
import {
  loadFlightSoundMuted,
  playOdieChirp,
  saveFlightSoundMuted,
  unlockFlightAudio,
} from './engine/flightAudio';
import { routeToHash, useHashRoute, type AppRoute } from './hooks/useHashRoute';
import { useTheme } from './hooks/useTheme';
import { HomeView } from './components/HomeView';
import { SubtopicGridView } from './components/SubtopicGridView';
import { SubtopicLessonsView } from './components/SubtopicLessonsView';
import { LessonPlayer } from './components/LessonPlayer';
import {
  BirdFlightOverlay,
  type ActiveFlightRequest,
} from './components/BirdFlightOverlay';
import { OfflineIndicator } from './components/PWAInstallButton';
import type { SubjectId, UserProgress } from './types/curriculum';

interface PendingFlightState {
  request: ActiveFlightRequest;
  pendingRoute: AppRoute;
  launchingSubjectId?: SubjectId;
  launchingSubtopicId?: string;
}

function measureActivePerchRect(fallbackSide: 'center' | 'right'): RectBox {
  const el = document.querySelector<HTMLElement>('[data-odyssey-perch="active"]');
  if (el) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    }
  }
  const vw = typeof window !== 'undefined' ? window.innerWidth : 430;
  return fallbackSide === 'center'
    ? { left: vw * 0.5 - 64, top: 10, width: 38, height: 38 }
    : { left: vw - 52, top: 10, width: 38, height: 38 };
}

function readActivePerchSpot(): PerchRingSpot {
  const el = document.querySelector<HTMLElement>('[data-odyssey-perch="active"]');
  return el?.dataset.perchSpot === 'lower' ? 'lower' : 'upper';
}

export default function App() {
  useTheme(); // Enforces warm parchment light mode
  const { route, navigate } = useHashRoute();
  const [progress, setProgress] = useState<UserProgress>(() =>
    loadProgressFromStorage()
  );
  const [soundMuted, setSoundMuted] = useState<boolean>(() =>
    loadFlightSoundMuted()
  );

  // Bird-flight POV navigation controller
  const stageRef = useRef<HTMLDivElement | null>(null);
  const flightCounterRef = useRef(0);
  const expectedHashRef = useRef<string | null>(null);
  const [flightState, setFlightState] = useState<PendingFlightState | null>(null);
  const flightStateRef = useRef<PendingFlightState | null>(null);
  flightStateRef.current = flightState;
  const [perchEmpty, setPerchEmpty] = useState(false);

  const resetStageStyles = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    el.style.visibility = '';
    el.style.transform = '';
    el.style.transformOrigin = '';
    el.style.opacity = '';
    el.style.willChange = '';
  }, []);

  useEffect(() => {
    saveProgressToStorage(progress);
  }, [progress]);

  const handleToggleSound = useCallback(() => {
    setSoundMuted((prev) => {
      const next = !prev;
      saveFlightSoundMuted(next);
      return next;
    });
  }, []);

  // Safely abort any active flight if browser Back/Forward changes hash externally
  useEffect(() => {
    const onHashChange = () => {
      const currentHash = window.location.hash;
      if (expectedHashRef.current && currentHash === expectedHashRef.current) {
        expectedHashRef.current = null;
        return;
      }
      flightStateRef.current = null;
      resetStageStyles();
      setFlightState(null);
      setPerchEmpty(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [resetStageStyles]);

  // Synchronize document.title with active Odyssey screen
  useEffect(() => {
    if (route.view === 'lesson') {
      const lesson = getLessonById(route.lessonId) ?? ALL_LESSONS[0];
      document.title = `${lesson.title} — Odyssey`;
    } else if (route.view === 'subtopic') {
      const sub = getSubtopicById(route.subjectId, route.subtopicId);
      const subject = getSubjectById(route.subjectId);
      document.title = sub && subject
        ? `${sub.shortLabel} · ${subject.name} — Odyssey`
        : 'Odyssey';
    } else if (route.view === 'subject') {
      const subject = getSubjectById(route.subjectId);
      document.title = subject ? `${subject.name} — Odyssey` : 'Odyssey';
    } else {
      document.title = 'Odyssey';
    }
  }, [route]);

  const handleStepReached = useCallback((lessonId: string, stepIndex: number) => {
    setProgress((prev) => recordLessonStepProgress(prev, lessonId, stepIndex));
  }, []);

  const handleLessonComplete = useCallback(
    (
      lessonId: string,
      firstTryCorrect: number,
      totalQuestions: number,
      totalSteps: number
    ) => {
      setProgress((prev) =>
        completeLessonProgress(
          prev,
          lessonId,
          firstTryCorrect,
          totalQuestions,
          totalSteps
        )
      );
    },
    []
  );

  // Direct navigation (used for reduced-motion fallback & in-lesson next-lesson jumps)
  const navigateDirect = useCallback(
    (next: AppRoute) => {
      expectedHashRef.current = null;
      resetStageStyles();
      setFlightState(null);
      setPerchEmpty(false);
      navigate(next);
    },
    [navigate, resetStageStyles]
  );

  // Quick ~1.08s graceful direct swoop (no warp tunnel) for Back, Return Home, and Lesson entry/exit
  const navigateWithSwoop = useCallback(
    (next: AppRoute) => {
      if (flightStateRef.current) return;

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        navigateDirect(next);
        return;
      }

      if (!soundMuted) {
        unlockFlightAudio();
      }

      const fromSide = route.view === 'home' ? 'center' : 'right';
      const fallbackDestSide = next.view === 'home' ? 'center' : 'right';
      const fromPerch = measureActivePerchRect(fromSide);
      const fromSpot = readActivePerchSpot();
      const id = ++flightCounterRef.current;

      setPerchEmpty(true);
      setFlightState({
        request: {
          id,
          mode: 'swoop',
          fromPerch,
          fromSpot,
          targetCard: fromPerch,
          fallbackDestSide,
          soundMuted,
        },
        pendingRoute: next,
      });
    },
    [navigateDirect, route.view, soundMuted]
  );

  // Trigger Odie's serene 5.8s Home Screen scouting loop over the subject cards & back onto the sage ring
  const handleScoutHome = useCallback(() => {
    if (flightStateRef.current) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      if (!soundMuted) {
        unlockFlightAudio();
        playOdieChirp(false);
      }
      return;
    }

    if (!soundMuted) {
      unlockFlightAudio();
    }

    const fromPerch = measureActivePerchRect('center');
    const fromSpot = readActivePerchSpot();
    const id = ++flightCounterRef.current;

    setPerchEmpty(true);
    setFlightState({
      request: {
        id,
        mode: 'scout',
        fromPerch,
        fromSpot,
        targetCard: fromPerch,
        fallbackDestSide: 'center',
        soundMuted,
      },
      pendingRoute: { view: 'home' },
    });
  }, [soundMuted]);

  // Trigger 5.4-second first-person POV portal morph flight into a Subject (Home -> Subtopics)
  const handleOpenSubject = useCallback(
    (subjectId: SubjectId, cardRect?: RectBox) => {
      if (flightState) return; // Guard against rapid double taps mid-flight

      if (!soundMuted) {
        unlockFlightAudio();
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const fromPerch = measureActivePerchRect('center');
      const fromSpot = readActivePerchSpot();
      const targetCard: RectBox = cardRect ?? {
        left: vw * 0.5 - 90,
        top: vh * 0.5 - 70,
        width: 180,
        height: 140,
      };
      const id = ++flightCounterRef.current;

      setPerchEmpty(true);
      setFlightState({
        request: {
          id,
          mode: 'portal',
          fromPerch,
          fromSpot,
          targetCard,
          fallbackDestSide: 'right',
          soundMuted,
        },
        pendingRoute: { view: 'subject', subjectId },
        launchingSubjectId: subjectId,
      });
    },
    [flightState, soundMuted]
  );

  // Trigger 5.4-second first-person POV portal morph flight into a Subtopic (Subtopics -> Lessons)
  const handleOpenSubtopic = useCallback(
    (subjectId: SubjectId, subtopicId: string, cardRect?: RectBox) => {
      if (flightState) return;

      if (!soundMuted) {
        unlockFlightAudio();
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const fromPerch = measureActivePerchRect('right');
      const fromSpot = readActivePerchSpot();
      const targetCard: RectBox = cardRect ?? {
        left: vw * 0.5 - 90,
        top: vh * 0.5 - 70,
        width: 180,
        height: 140,
      };
      const id = ++flightCounterRef.current;

      setPerchEmpty(true);
      setFlightState({
        request: {
          id,
          mode: 'portal',
          fromPerch,
          fromSpot,
          targetCard,
          fallbackDestSide: 'right',
          soundMuted,
        },
        pendingRoute: { view: 'subtopic', subjectId, subtopicId },
        launchingSubtopicId: subtopicId,
      });
    },
    [flightState, soundMuted]
  );

  const handleCommitFlightRoute = useCallback(
    (flightId: number) => {
      const curr = flightStateRef.current;
      if (!curr || curr.request.id !== flightId) return;
      expectedHashRef.current = routeToHash(curr.pendingRoute);
      setPerchEmpty(true);
      navigate(curr.pendingRoute);
    },
    [navigate]
  );

  const handlePerchHandover = useCallback((flightId: number) => {
    const curr = flightStateRef.current;
    if (!curr || curr.request.id !== flightId) return;
    setPerchEmpty(false);
  }, []);

  const handleFlightComplete = useCallback((flightId: number) => {
    setFlightState((curr) => {
      if (!curr || curr.request.id !== flightId) return curr;
      return null;
    });
    setPerchEmpty(false);
  }, []);

  const measureDestPerch = useCallback((): RectBox | null => {
    const el = document.querySelector<HTMLElement>('[data-odyssey-perch="active"]');
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return null;
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  }, []);

  const handleOpenLesson = useCallback(
    (lessonId: string) => navigateWithSwoop({ view: 'lesson', lessonId }),
    [navigateWithSwoop]
  );

  const handleNavigateNextLesson = useCallback(
    (lessonId: string) => navigateDirect({ view: 'lesson', lessonId }),
    [navigateDirect]
  );

  const handleExitLesson = useCallback(
    (lessonId: string, subjectId: SubjectId) => {
      const loc = findSubtopicForLesson(lessonId);
      if (loc) {
        navigateWithSwoop({
          view: 'subtopic',
          subjectId: loc.subjectId,
          subtopicId: loc.subtopic.id,
        });
      } else {
        navigateWithSwoop({ view: 'subject', subjectId });
      }
    },
    [navigateWithSwoop]
  );

  const handleGoHome = useCallback(
    () => navigateWithSwoop({ view: 'home' }),
    [navigateWithSwoop]
  );

  const overlay = (
    <BirdFlightOverlay
      flight={flightState?.request ?? null}
      stageRef={stageRef}
      onCommitRoute={handleCommitFlightRoute}
      onPerchHandover={handlePerchHandover}
      onComplete={handleFlightComplete}
      measureDestPerch={measureDestPerch}
    />
  );

  let screen: ReactNode;
  if (route.view === 'lesson') {
    const lesson = getLessonById(route.lessonId) ?? ALL_LESSONS[0];
    screen = (
      <LessonPlayer
        lesson={lesson}
        savedProgress={progress.lessons[lesson.id]}
        teacherMode={false}
        onExit={(subjectId) => handleExitLesson(lesson.id, subjectId)}
        onGoHome={handleGoHome}
        perchEmpty={perchEmpty}
        onNavigateLesson={handleNavigateNextLesson}
        onStepReached={handleStepReached}
        onLessonComplete={handleLessonComplete}
      />
    );
  } else if (route.view === 'subtopic') {
    const subject = getSubjectById(route.subjectId) ?? getSubjectById('math')!;
    const subtopic =
      getSubtopicById(subject.id, route.subtopicId) ??
      getSubjectSubtopics(subject.id)[0];

    screen = (
      <SubtopicLessonsView
        subject={subject}
        subtopic={subtopic}
        progress={progress}
        onBackToSubject={() =>
          navigateWithSwoop({ view: 'subject', subjectId: subject.id })
        }
        onGoHome={handleGoHome}
        onOpenLesson={handleOpenLesson}
        perchEmpty={perchEmpty}
        soundMuted={soundMuted}
        onToggleSound={handleToggleSound}
      />
    );
  } else if (route.view === 'subject') {
    const subject = getSubjectById(route.subjectId) ?? getSubjectById('math')!;
    screen = (
      <SubtopicGridView
        subject={subject}
        progress={progress}
        onBack={handleGoHome}
        onGoHome={handleGoHome}
        onOpenSubtopic={(subtopicId, cardRect) =>
          handleOpenSubtopic(subject.id, subtopicId, cardRect)
        }
        perchEmpty={perchEmpty}
        launchingSubtopicId={flightState?.launchingSubtopicId ?? null}
        soundMuted={soundMuted}
        onToggleSound={handleToggleSound}
      />
    );
  } else {
    screen = (
      <HomeView
        progress={progress}
        onOpenSubject={handleOpenSubject}
        onScoutFlight={handleScoutHome}
        perchEmpty={perchEmpty}
        launchingSubjectId={flightState?.launchingSubjectId ?? null}
        soundMuted={soundMuted}
        onToggleSound={handleToggleSound}
      />
    );
  }

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#F4ECE0]">
      <div
        ref={stageRef}
        data-testid="odyssey-camera-stage"
        className="h-dvh w-full overflow-hidden"
      >
        {screen}
      </div>
      {overlay}
      <OfflineIndicator />
    </div>
  );
}
