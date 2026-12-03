import { useCallback, useEffect, useState } from 'react';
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
import { useHashRoute } from './hooks/useHashRoute';
import { useTheme } from './hooks/useTheme';
import { HomeView } from './components/HomeView';
import { SubtopicGridView } from './components/SubtopicGridView';
import { SubtopicLessonsView } from './components/SubtopicLessonsView';
import { LessonPlayer } from './components/LessonPlayer';
import { OfflineIndicator } from './components/PWAInstallButton';
import type { SubjectId, UserProgress } from './types/curriculum';

export default function App() {
  useTheme(); // Enforces warm parchment light mode
  const { route, navigate } = useHashRoute();
  const [progress, setProgress] = useState<UserProgress>(() =>
    loadProgressFromStorage()
  );

  useEffect(() => {
    saveProgressToStorage(progress);
  }, [progress]);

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

  const handleOpenSubject = useCallback(
    (subjectId: SubjectId) => navigate({ view: 'subject', subjectId }),
    [navigate]
  );

  const handleOpenSubtopic = useCallback(
    (subjectId: SubjectId, subtopicId: string) =>
      navigate({ view: 'subtopic', subjectId, subtopicId }),
    [navigate]
  );

  const handleOpenLesson = useCallback(
    (lessonId: string) => navigate({ view: 'lesson', lessonId }),
    [navigate]
  );

  const handleExitLesson = useCallback(
    (lessonId: string, subjectId: SubjectId) => {
      const loc = findSubtopicForLesson(lessonId);
      if (loc) {
        navigate({
          view: 'subtopic',
          subjectId: loc.subjectId,
          subtopicId: loc.subtopic.id,
        });
      } else {
        navigate({ view: 'subject', subjectId });
      }
    },
    [navigate]
  );

  if (route.view === 'lesson') {
    const lesson = getLessonById(route.lessonId) ?? ALL_LESSONS[0];
    return (
      <>
        <LessonPlayer
          lesson={lesson}
          savedProgress={progress.lessons[lesson.id]}
          teacherMode={false}
          onExit={(subjectId) => handleExitLesson(lesson.id, subjectId)}
          onNavigateLesson={handleOpenLesson}
          onStepReached={handleStepReached}
          onLessonComplete={handleLessonComplete}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (route.view === 'subtopic') {
    const subject = getSubjectById(route.subjectId) ?? getSubjectById('math')!;
    const subtopic =
      getSubtopicById(subject.id, route.subtopicId) ??
      getSubjectSubtopics(subject.id)[0];

    return (
      <>
        <SubtopicLessonsView
          subject={subject}
          subtopic={subtopic}
          progress={progress}
          onBackToSubject={() => handleOpenSubject(subject.id)}
          onGoHome={() => navigate({ view: 'home' })}
          onOpenLesson={handleOpenLesson}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (route.view === 'subject') {
    const subject = getSubjectById(route.subjectId) ?? getSubjectById('math')!;
    return (
      <>
        <SubtopicGridView
          subject={subject}
          progress={progress}
          onBack={() => navigate({ view: 'home' })}
          onGoHome={() => navigate({ view: 'home' })}
          onOpenSubtopic={(subtopicId) =>
            handleOpenSubtopic(subject.id, subtopicId)
          }
        />
        <OfflineIndicator />
      </>
    );
  }

  return (
    <>
      <HomeView progress={progress} onOpenSubject={handleOpenSubject} />
      <OfflineIndicator />
    </>
  );
}
