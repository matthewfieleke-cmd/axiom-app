import type { LessonProgressRecord, SubjectId, UserProgress } from '../types/curriculum';

export const PROGRESS_STORAGE_KEY = 'axiom_user_progress_v1';

export function createInitialProgress(): UserProgress {
  return {
    version: 1,
    streakDays: 0,
    lastActiveDate: null,
    lessons: {},
    xp: 0,
  };
}

export function getLocalDateStamp(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function daysBetween(dateA: string, dateB: string): number {
  const a = new Date(`${dateA}T00:00:00Z`).getTime();
  const b = new Date(`${dateB}T00:00:00Z`).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function updateStreakForDate(
  progress: UserProgress,
  todayStamp: string
): { streakDays: number; lastActiveDate: string } {
  if (!progress.lastActiveDate) {
    return { streakDays: 1, lastActiveDate: todayStamp };
  }
  const diff = daysBetween(progress.lastActiveDate, todayStamp);
  if (diff <= 0) {
    return {
      streakDays: Math.max(1, progress.streakDays),
      lastActiveDate: progress.lastActiveDate,
    };
  }
  if (diff === 1) {
    return {
      streakDays: progress.streakDays + 1,
      lastActiveDate: todayStamp,
    };
  }
  return { streakDays: 1, lastActiveDate: todayStamp };
}

export function recordLessonStepProgress(
  progress: UserProgress,
  lessonId: string,
  stepIndex: number,
  todayStamp = getLocalDateStamp()
): UserProgress {
  const existing = progress.lessons[lessonId] ?? {
    completed: false,
    highestStepIndex: 0,
    firstTryCorrect: 0,
    totalQuestions: 0,
  };
  const streak = updateStreakForDate(progress, todayStamp);

  return {
    ...progress,
    streakDays: streak.streakDays,
    lastActiveDate: streak.lastActiveDate,
    lessons: {
      ...progress.lessons,
      [lessonId]: {
        ...existing,
        highestStepIndex: Math.max(existing.highestStepIndex, stepIndex),
      },
    },
  };
}

export function completeLessonProgress(
  progress: UserProgress,
  lessonId: string,
  firstTryCorrect: number,
  totalQuestions: number,
  totalSteps: number,
  todayStamp = getLocalDateStamp()
): UserProgress {
  const existing = progress.lessons[lessonId];
  const wasAlreadyCompleted = Boolean(existing?.completed);
  const streak = updateStreakForDate(progress, todayStamp);
  const xpGain = wasAlreadyCompleted ? 25 : 100 + firstTryCorrect * 15;

  return {
    ...progress,
    streakDays: streak.streakDays,
    lastActiveDate: streak.lastActiveDate,
    xp: progress.xp + xpGain,
    lessons: {
      ...progress.lessons,
      [lessonId]: {
        completed: true,
        completedAt: new Date().toISOString(),
        highestStepIndex: Math.max(existing?.highestStepIndex ?? 0, totalSteps - 1),
        firstTryCorrect: Math.max(existing?.firstTryCorrect ?? 0, firstTryCorrect),
        totalQuestions,
      },
    },
  };
}

export function computeSubjectMastery(
  progress: UserProgress,
  flagshipLessonId: string,
  totalSteps: number
): number {
  const rec = progress.lessons[flagshipLessonId];
  if (!rec) return 0;
  if (rec.completed) return 100;
  if (totalSteps <= 1) return 0;
  return Math.min(90, Math.round((rec.highestStepIndex / (totalSteps - 1)) * 85));
}

export function countCompletedFlagships(
  progress: UserProgress,
  lessonIds: string[]
): number {
  return lessonIds.filter((id) => progress.lessons[id]?.completed).length;
}

export function serializeProgress(progress: UserProgress): string {
  return JSON.stringify(progress, null, 2);
}

export function parseImportedProgress(
  rawJson: string
): { ok: true; data: UserProgress } | { ok: false; error: string } {
  if (!rawJson.trim()) {
    return { ok: false, error: 'Please paste or select a JSON backup file before importing.' };
  }
  try {
    const parsed = JSON.parse(rawJson) as Partial<UserProgress>;
    if (typeof parsed !== 'object' || parsed === null) {
      return { ok: false, error: 'Invalid backup format: expected a JSON object.' };
    }
    if (typeof parsed.lessons !== 'object' || parsed.lessons === null || Array.isArray(parsed.lessons)) {
      return { ok: false, error: 'Invalid backup format: missing lessons progress map.' };
    }

    const sanitizedLessons: Record<string, LessonProgressRecord> = {};
    for (const [id, rec] of Object.entries(parsed.lessons)) {
      if (typeof rec === 'object' && rec !== null) {
        sanitizedLessons[id] = {
          completed: Boolean(rec.completed),
          completedAt: typeof rec.completedAt === 'string' ? rec.completedAt : undefined,
          highestStepIndex: typeof rec.highestStepIndex === 'number' && rec.highestStepIndex >= 0 ? rec.highestStepIndex : 0,
          firstTryCorrect: typeof rec.firstTryCorrect === 'number' && rec.firstTryCorrect >= 0 ? rec.firstTryCorrect : 0,
          totalQuestions: typeof rec.totalQuestions === 'number' && rec.totalQuestions >= 0 ? rec.totalQuestions : 0,
        };
      }
    }

    const data: UserProgress = {
      version: 1,
      streakDays: typeof parsed.streakDays === 'number' && parsed.streakDays >= 0 ? Math.floor(parsed.streakDays) : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
      xp: typeof parsed.xp === 'number' && parsed.xp >= 0 ? Math.floor(parsed.xp) : 0,
      lessons: sanitizedLessons,
    };

    return { ok: true, data };
  } catch {
    return { ok: false, error: 'Could not parse JSON. Ensure the file is a valid Axiom progress export.' };
  }
}

export function loadProgressFromStorage(): UserProgress {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const res = parseImportedProgress(raw);
    return res.ok ? res.data : createInitialProgress();
  } catch {
    return createInitialProgress();
  }
}

export function saveProgressToStorage(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function isValidSubjectId(value: string): value is SubjectId {
  return ['math', 'cs', 'ce', 'ee', 'physics', 'chemistry', 'biology', 'bighistory'].includes(value);
}
