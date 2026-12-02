import { useCallback, useEffect, useMemo, useState } from 'react';
import { getSubjectById } from './data/subjects';
import { ALL_LESSONS, getLessonById } from './data/lessons';
import {
  completeLessonProgress,
  createInitialProgress,
  getResumeLessonState,
  loadProgressFromStorage,
  recordLessonStepProgress,
  saveProgressToStorage,
} from './engine/progress';
import { useHashRoute } from './hooks/useHashRoute';
import { useTheme } from './hooks/useTheme';
import { OdysseyWordmark } from './components/OdysseyBrand';
import { HomeView } from './components/HomeView';
import { SubjectDetailView } from './components/SubjectDetailView';
import { LessonPlayer } from './components/LessonPlayer';
import { ConnectionsView } from './components/ConnectionsView';
import { ProgressModal } from './components/ProgressModal';
import { OfflineIndicator } from './components/PWAInstallButton';
import type { SubjectId, UserProgress } from './types/curriculum';

export default function App() {
  const { route, navigate } = useHashRoute();
  const { theme, toggleTheme } = useTheme();
  const [progress, setProgress] = useState<UserProgress>(() => loadProgressFromStorage());
  const [teacherMode, setTeacherMode] = useState<boolean>(false);
  const [progressModalOpen, setProgressModalOpen] = useState<boolean>(false);

  useEffect(() => {
    saveProgressToStorage(progress);
  }, [progress]);

  const resumeState = useMemo(
    () => getResumeLessonState(progress, ALL_LESSONS),
    [progress]
  );

  // Keep browser document.title synchronized with the active Odyssey view
  useEffect(() => {
    if (route.view === 'lesson') {
      const lesson = getLessonById(route.lessonId) ?? ALL_LESSONS[0];
      document.title = `${lesson.title} — Odyssey`;
    } else if (route.view === 'subject') {
      const sub = getSubjectById(route.subjectId);
      document.title = sub ? `${sub.name} — Odyssey` : 'Odyssey — STEM & Big History Field Atlas';
    } else if (route.view === 'connections') {
      document.title = 'Connections — Odyssey';
    } else {
      document.title = 'Odyssey — STEM & Big History Field Atlas';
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
        completeLessonProgress(prev, lessonId, firstTryCorrect, totalQuestions, totalSteps)
      );
    },
    []
  );

  const handleOpenSubject = useCallback(
    (subjectId: SubjectId) => navigate({ view: 'subject', subjectId }),
    [navigate]
  );

  const handleOpenLesson = useCallback(
    (lessonId: string) => navigate({ view: 'lesson', lessonId }),
    [navigate]
  );

  // Distraction-free lesson player when inside an interactive lesson
  if (route.view === 'lesson') {
    const lesson = getLessonById(route.lessonId) ?? ALL_LESSONS[0];
    return (
      <>
        <LessonPlayer
          lesson={lesson}
          savedProgress={progress.lessons[lesson.id]}
          teacherMode={teacherMode}
          theme={theme}
          onToggleTheme={toggleTheme}
          onExit={(subjectId) => navigate({ view: 'subject', subjectId })}
          onNavigateLesson={handleOpenLesson}
          onStepReached={handleStepReached}
          onLessonComplete={handleLessonComplete}
        />
        <OfflineIndicator />
      </>
    );
  }

  const activeSubjectIdForLessonsTab: SubjectId =
    route.view === 'subject'
      ? route.subjectId
      : resumeState.lesson.subjectId;

  const isReturningLearner = resumeState.kind !== 'new';

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F2E9] text-[#10253A] dark:bg-[#0B1623] dark:text-[#F3EFE6]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-[#10253A] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Strict 3-Zone Odyssey Navigation Header */}
      <header className="sticky top-0 z-30 border-b border-[#DDD5C5] bg-[#F6F2E9]/95 backdrop-blur-sm dark:border-[#243A52] dark:bg-[#0B1623]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:gap-8 sm:px-6">
          {/* Zone 1: Odyssey Wordmark with curved-path O & waypoint */}
          <a
            href="#/"
            aria-label="Odyssey home"
            onClick={(e) => {
              e.preventDefault();
              setProgressModalOpen(false);
              navigate({ view: 'home' });
            }}
            className="whitespace-nowrap shrink-0 py-0.5"
          >
            <OdysseyWordmark className="text-xl sm:text-[1.35rem]" />
          </a>

          {/* Zone 2: 4 familiar single-line nav links with box-model border-b-2 */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-3 text-xs font-medium text-[#42586E] sm:gap-7 sm:text-sm dark:text-[#A5B8CB]"
          >
            <button
              type="button"
              aria-current={!progressModalOpen && route.view === 'home' ? 'page' : undefined}
              onClick={() => {
                setProgressModalOpen(false);
                navigate({ view: 'home' });
              }}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1.5 transition-colors hover:text-[#10253A] dark:hover:text-[#F3EFE6] ${
                !progressModalOpen && route.view === 'home'
                  ? 'border-[#C47A14] font-semibold text-[#10253A] dark:border-[#F59E0B] dark:text-[#F3EFE6]'
                  : 'border-transparent'
              }`}
            >
              Subjects
            </button>
            <button
              type="button"
              aria-current={!progressModalOpen && route.view === 'subject' ? 'page' : undefined}
              onClick={() => {
                setProgressModalOpen(false);
                navigate({
                  view: 'subject',
                  subjectId: activeSubjectIdForLessonsTab,
                });
              }}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1.5 transition-colors hover:text-[#10253A] dark:hover:text-[#F3EFE6] ${
                !progressModalOpen && route.view === 'subject'
                  ? 'border-[#C47A14] font-semibold text-[#10253A] dark:border-[#F59E0B] dark:text-[#F3EFE6]'
                  : 'border-transparent'
              }`}
            >
              Lessons
            </button>
            <button
              type="button"
              aria-current={!progressModalOpen && route.view === 'connections' ? 'page' : undefined}
              onClick={() => {
                setProgressModalOpen(false);
                navigate({ view: 'connections' });
              }}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1.5 transition-colors hover:text-[#10253A] dark:hover:text-[#F3EFE6] ${
                !progressModalOpen && route.view === 'connections'
                  ? 'border-[#C47A14] font-semibold text-[#10253A] dark:border-[#F59E0B] dark:text-[#F3EFE6]'
                  : 'border-transparent'
              }`}
            >
              Connections
            </button>
            <button
              type="button"
              aria-expanded={progressModalOpen}
              onClick={() => setProgressModalOpen(true)}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1.5 transition-colors hover:text-[#10253A] dark:hover:text-[#F3EFE6] ${
                progressModalOpen
                  ? 'border-[#C47A14] font-semibold text-[#10253A] dark:border-[#F59E0B] dark:text-[#F3EFE6]'
                  : 'border-transparent'
              }`}
            >
              Progress
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="hidden shrink-0 sm:block">
            <button
              type="button"
              data-testid="header-primary-cta"
              onClick={() => handleOpenLesson(resumeState.lesson.id)}
              className="rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#115E59] whitespace-nowrap shrink-0 dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
            >
              {isReturningLearner ? 'Continue learning' : 'Start learning'}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {route.view === 'home' && (
          <HomeView
            progress={progress}
            teacherMode={teacherMode}
            onToggleTeacherMode={() => setTeacherMode((t) => !t)}
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenSubject={handleOpenSubject}
            onOpenLesson={handleOpenLesson}
            onOpenConnections={() => navigate({ view: 'connections' })}
          />
        )}

        {route.view === 'subject' && (
          <SubjectDetailView
            subject={getSubjectById(route.subjectId) ?? getSubjectById('math')!}
            progress={progress}
            teacherMode={teacherMode}
            onToggleTeacherMode={() => setTeacherMode((t) => !t)}
            onBack={() => navigate({ view: 'home' })}
            onOpenLesson={handleOpenLesson}
          />
        )}

        {route.view === 'connections' && (
          <ConnectionsView onOpenLesson={handleOpenLesson} />
        )}
      </main>

      {/* Quiet minimal Odyssey footer */}
      <footer className="mt-12 border-t border-[#DDD5C5] py-6 dark:border-[#243A52]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-[#42586E] sm:px-6 dark:text-[#A5B8CB]">
          <span>Odyssey · Scientific Field Atlas for STEM &amp; Big History</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setProgressModalOpen(true)}
              className="hover:text-[#10253A] hover:underline underline-offset-4 dark:hover:text-[#F3EFE6]"
            >
              Progress &amp; Backup
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'connections' })}
              className="hover:text-[#10253A] hover:underline underline-offset-4 dark:hover:text-[#F3EFE6]"
            >
              Connections
            </button>
          </div>
        </div>
      </footer>

      <ProgressModal
        isOpen={progressModalOpen}
        progress={progress}
        onClose={() => setProgressModalOpen(false)}
        onImportProgress={(next) => setProgress(next)}
        onResetProgress={() => setProgress(createInitialProgress())}
      />
      <OfflineIndicator />
    </div>
  );
}
