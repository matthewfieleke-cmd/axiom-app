import type { Lesson, SubjectId } from '../../types/curriculum';
import { mathDerivativeLesson } from './mathDerivative';
import { csBinarySearchLesson } from './csBinarySearch';
import { ceHalfAdderLesson } from './ceHalfAdder';
import { eeOhmsLawLesson } from './eeOhmsLaw';
import { physicsOrbitLesson } from './physicsOrbit';
import { chemBondingLesson } from './chemBonding';
import { bioCodeOfLifeLesson } from './bioCodeOfLife';
import { bigHistoryStarsLesson } from './bigHistoryStars';

export const ALL_LESSONS: Lesson[] = [
  mathDerivativeLesson,
  csBinarySearchLesson,
  ceHalfAdderLesson,
  eeOhmsLawLesson,
  physicsOrbitLesson,
  chemBondingLesson,
  bioCodeOfLifeLesson,
  bigHistoryStarsLesson,
];

export const LESSONS_BY_ID: Record<string, Lesson> = Object.fromEntries(
  ALL_LESSONS.map((lesson) => [lesson.id, lesson])
);

export function getLessonById(id: string): Lesson | undefined {
  return LESSONS_BY_ID[id];
}

export function getLessonBySubjectId(subjectId: SubjectId): Lesson | undefined {
  return ALL_LESSONS.find((l) => l.subjectId === subjectId);
}
