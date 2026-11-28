import { useCallback, useEffect, useState } from 'react';
import { getSubjectById } from './data/subjects';
import { ALL_LESSONS, getLessonById } from './data/lessons';
import {
  completeLessonProgress,
  createInitialProgress,
  loadProgressFromStorage,
  recordLessonStepProgress,
  saveProgressToStorage,
} from './engine/progress';
import { useHashRoute } from './hooks/useHashRoute';
import { useTheme } from './hooks/useTheme';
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

  const nextRecommendedLesson =
    ALL_LESSONS.find((l) => !progress.lessons[l.id]?.completed) ?? ALL_LESSONS[0];

  const handleOpenSubject = useCallback(
    (subjectId: SubjectId) => navigate({ view: 'subject', subjectId }),
    [navigate]
  );

  const handleOpenLesson = useCallback(
    (lessonId: string) => navigate({ view: 'lesson', lessonId }),
    [navigate]
  );

  // Full-focus distraction-free lesson player when inside a lesson
  if (route.view === 'lesson') {
    const lesson = getLessonById(route.lessonId) ?? ALL_LESSONS[0];
    return (
      <>
        <LessonPlayer
          lesson={lesson}
          teacherMode={teacherMode}
          onExit={(subjectId) => navigate({ view: 'subject', subjectId })}
          onNavigateLesson={handleOpenLesson}
          onStepReached={handleStepReached}
          onLessonComplete={handleLessonComplete}
        />
        <OfflineIndicator />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#18181B] dark:bg-[#0E1117] dark:text-[#F3F4F6]">
      {/* Strict 3-Zone Top Bar Contract separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-[#E6E4DD] bg-[#FAF9F6]/95 backdrop-blur-sm dark:border-[#242B37] dark:bg-[#0E1117]/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:gap-8 sm:px-6">
          {/* Zone 1: Single text wordmark */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              setProgressModalOpen(false);
              navigate({ view: 'home' });
            }}
            className="font-display text-lg font-extrabold tracking-tight text-zinc-900 whitespace-nowrap shrink-0 dark:text-zinc-50"
          >
            Axiom
          </a>

          {/* Zone 2: 4 concise single-line nav links (box-model border-b-2 prevents iOS Safari underline-offset repaint glitches) */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-3.5 text-xs font-medium text-zinc-600 sm:gap-7 sm:text-sm dark:text-zinc-400"
          >
            <button
              type="button"
              aria-current={!progressModalOpen && route.view === 'home' ? 'page' : undefined}
              onClick={() => {
                setProgressModalOpen(false);
                navigate({ view: 'home' });
              }}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1.5 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100 ${
                !progressModalOpen && route.view === 'home'
                  ? 'border-zinc-900 font-semibold text-zinc-900 dark:border-zinc-50 dark:text-zinc-50'
                  : 'border-transparent'
              }`}
            >
              Explore
            </button>
            <button
              type="button"
              aria-current={!progressModalOpen && route.view === 'subject' ? 'page' : undefined}
              onClick={() => {
                setProgressModalOpen(false);
                navigate({
                  view: 'subject',
                  subjectId: route.view === 'subject' ? route.subjectId : 'math',
                });
              }}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1.5 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100 ${
                !progressModalOpen && route.view === 'subject'
                  ? 'border-zinc-900 font-semibold text-zinc-900 dark:border-zinc-50 dark:text-zinc-50'
                  : 'border-transparent'
              }`}
            >
              Curriculum
            </button>
            <button
              type="button"
              aria-current={!progressModalOpen && route.view === 'connections' ? 'page' : undefined}
              onClick={() => {
                setProgressModalOpen(false);
                navigate({ view: 'connections' });
              }}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1.5 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100 ${
                !progressModalOpen && route.view === 'connections'
                  ? 'border-zinc-900 font-semibold text-zinc-900 dark:border-zinc-50 dark:text-zinc-50'
                  : 'border-transparent'
              }`}
            >
              Connections
            </button>
            <button
              type="button"
              aria-expanded={progressModalOpen}
              onClick={() => setProgressModalOpen(true)}
              className={`whitespace-nowrap shrink-0 border-b-2 py-1.5 transition-colors hover:text-zinc-900 dark:hover:text-zinc-100 ${
                progressModalOpen
                  ? 'border-zinc-900 font-semibold text-zinc-900 dark:border-zinc-50 dark:text-zinc-50'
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
              onClick={() => handleOpenLesson(nextRecommendedLesson.id)}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 whitespace-nowrap shrink-0 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
            >
              Start Learning
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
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

      {/* Quiet minimal footer */}
      <footer className="mt-12 border-t border-[#E6E4DD] py-6 dark:border-[#242B37]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-zinc-500 sm:px-6 dark:text-zinc-400">
          <span>Axiom · Interactive STEM &amp; Big History Discovery</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setProgressModalOpen(true)}
              className="hover:text-zinc-900 hover:underline underline-offset-4 dark:hover:text-zinc-100"
            >
              Export / Import Progress
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'connections' })}
              className="hover:text-zinc-900 hover:underline underline-offset-4 dark:hover:text-zinc-100"
            >
              Knowledge Web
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
