import type { Lesson, SubjectId } from '../types/curriculum';
import { getLessonById } from './lessons';
import { MATH_COURSE_MODULES } from './mathCourse';
import { CS_COURSE_MODULES } from './csCourse';
import { CE_COURSE_MODULES } from './ceCourse';
import { EE_COURSE_MODULES } from './eeCourse';
import { PHYSICS_COURSE_MODULES } from './physicsCourse';
import { CHEMISTRY_COURSE_MODULES } from './chemistryCourse';
import { BIOLOGY_COURSE_MODULES } from './biologyCourse';
import { BIGHISTORY_COURSE_MODULES } from './bigHistoryCourse';

export interface SubtopicMeta {
  id: string;
  subjectId: SubjectId;
  number: number;
  shortLabel: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

export interface PaginationResult<T> {
  items: T[];
  page: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  hasPrev: boolean;
  hasNext: boolean;
}

function hydrateLesson(lesson: Lesson): Lesson {
  return getLessonById(lesson.id) ?? lesson;
}

function hydrateById(lessonId: string): Lesson | null {
  return getLessonById(lessonId) ?? null;
}

interface RawModuleLike {
  id: string;
  number: number;
  shortLabel?: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

function mapModules(
  subjectId: SubjectId,
  rawModules: RawModuleLike[],
  insertions: Record<string, string[]> = {},
  extraSubtopic?: {
    id: string;
    shortLabel: string;
    title: string;
    summary: string;
    lessonIds: string[];
  }
): SubtopicMeta[] {
  const result: SubtopicMeta[] = rawModules.map((mod) => {
    const baseLessons = mod.lessons.map(hydrateLesson);
    const extraIds = insertions[mod.id] ?? [];
    const seen = new Set(baseLessons.map((l) => l.id));
    const extras: Lesson[] = [];
    for (const id of extraIds) {
      if (!seen.has(id)) {
        const found = hydrateById(id);
        if (found) {
          extras.push(found);
          seen.add(id);
        }
      }
    }
    return {
      id: mod.id,
      subjectId,
      number: mod.number,
      shortLabel: mod.shortLabel ?? mod.title,
      title: mod.title,
      summary: mod.summary,
      lessons: [...baseLessons, ...extras],
    };
  });

  if (extraSubtopic) {
    const extraLessons = extraSubtopic.lessonIds
      .map(hydrateById)
      .filter((l): l is Lesson => Boolean(l));
    if (extraLessons.length > 0) {
      result.push({
        id: extraSubtopic.id,
        subjectId,
        number: result.length + 1,
        shortLabel: extraSubtopic.shortLabel,
        title: extraSubtopic.title,
        summary: extraSubtopic.summary,
        lessons: extraLessons,
      });
    }
  }

  return result;
}

/**
 * Every subject is cleanly organized into an even 6 or 8 subtopics
 * (fitting a symmetric 2x3 or 2x4 no-scroll grid) covering all 397 lessons.
 */
export const SUBJECT_SUBTOPICS: Record<SubjectId, SubtopicMeta[]> = {
  math: mapModules(
    'math',
    MATH_COURSE_MODULES,
    {},
    {
      id: 'math-m8-discovery',
      shortLabel: 'Calculus & Missions',
      title: 'Visual Calculus & Discovery Labs',
      summary: 'Zoom into curved lines to discover derivatives and fold paper exponentially to reach the Moon.',
      lessonIds: ['math-derivative', 'exp-math-paper-fold'],
    }
  ),
  cs: mapModules(
    'cs',
    CS_COURSE_MODULES,
    {},
    {
      id: 'cs-m6-discovery',
      shortLabel: 'Search & Ciphers',
      title: 'Algorithmic Labs & Missions',
      summary: 'Trace logarithmic binary search and crack shifted alphabets in focused standalone labs.',
      lessonIds: ['cs-binary-search', 'exp-cs-caesar-cipher'],
    }
  ),
  ce: mapModules('ce', CE_COURSE_MODULES, {
    'ce-m2': ['exp-ce-vault-lock'],
    'ce-m3': ['ce-half-adder'],
  }),
  ee: mapModules('ee', EE_COURSE_MODULES, {
    'ee-m1': ['ee-ohms-law'],
    'ee-m5': ['exp-ee-led-circuit'],
  }),
  physics: mapModules('physics', PHYSICS_COURSE_MODULES, {
    'phys-m2': ['physics-orbit', 'exp-physics-mars-lander'],
  }),
  chemistry: mapModules('chemistry', CHEMISTRY_COURSE_MODULES, {
    'chem-m1': ['exp-chem-ice-floats'],
    'chem-m3': ['chem-bonding'],
  }),
  biology: mapModules('biology', BIOLOGY_COURSE_MODULES, {
    'bio-u4': ['bio-code-of-life'],
    'bio-u7': ['exp-bio-ice-age-creature'],
  }),
  bighistory: mapModules('bighistory', BIGHISTORY_COURSE_MODULES, {
    'bh-u1': ['exp-bighistory-cosmic-calendar'],
    'bh-u2': ['bighistory-stars'],
  }),
};

export function getSubjectSubtopics(subjectId: SubjectId): SubtopicMeta[] {
  return SUBJECT_SUBTOPICS[subjectId] ?? [];
}

export function getSubtopicById(
  subjectId: SubjectId,
  subtopicId: string
): SubtopicMeta | undefined {
  return getSubjectSubtopics(subjectId).find((s) => s.id === subtopicId);
}

export function getSubjectAllLessons(subjectId: SubjectId): Lesson[] {
  return getSubjectSubtopics(subjectId).flatMap((sub) => sub.lessons);
}

export function findSubtopicForLesson(
  lessonId: string
): { subjectId: SubjectId; subtopic: SubtopicMeta } | null {
  for (const subjectId of Object.keys(SUBJECT_SUBTOPICS) as SubjectId[]) {
    for (const subtopic of SUBJECT_SUBTOPICS[subjectId]) {
      if (subtopic.lessons.some((l) => l.id === lessonId)) {
        return { subjectId, subtopic };
      }
    }
  }
  return null;
}

export function paginateItems<T>(
  items: readonly T[],
  requestedPage: number,
  pageSize: number
): PaginationResult<T> {
  const safeSize = Math.max(1, Math.floor(pageSize));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const page = Math.max(0, Math.min(totalPages - 1, Math.floor(requestedPage)));
  const startIndex = page * safeSize;
  const endIndex = Math.min(totalItems, startIndex + safeSize);

  return {
    items: items.slice(startIndex, endIndex),
    page,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
    hasPrev: page > 0,
    hasNext: page < totalPages - 1,
  };
}
