import type { Lesson, SubjectId } from '../../types/curriculum';
import { mathDerivativeLesson } from './mathDerivative';
import { csBinarySearchLesson } from './csBinarySearch';
import { ceHalfAdderLesson } from './ceHalfAdder';
import { eeOhmsLawLesson } from './eeOhmsLaw';
import { physicsOrbitLesson } from './physicsOrbit';
import { chemBondingLesson } from './chemBonding';
import { bioCodeOfLifeLesson } from './bioCodeOfLife';
import { bigHistoryStarsLesson } from './bigHistoryStars';

import { expMathPaperFoldLesson } from './explorer/expMathPaperFold';
import { expCsCaesarCipherLesson } from './explorer/expCsCaesarCipher';
import { expCeVaultLockLesson } from './explorer/expCeVaultLock';
import { expEeLedCircuitLesson } from './explorer/expEeLedCircuit';
import { expPhysicsMarsLanderLesson } from './explorer/expPhysicsMarsLander';
import { expChemIceFloatsLesson } from './explorer/expChemIceFloats';
import { expBioIceAgeCreatureLesson } from './explorer/expBioIceAgeCreature';
import { expBigHistoryCosmicCalendarLesson } from './explorer/expBigHistoryCosmicCalendar';
import { MATH_COURSE_LESSONS as RAW_MATH_COURSE_LESSONS } from '../mathCourse';
import { CS_COURSE_LESSONS as RAW_CS_COURSE_LESSONS } from '../csCourse';
import { CE_COURSE_LESSONS as RAW_CE_COURSE_LESSONS } from '../ceCourse';
import { PHYSICS_COURSE_LESSONS as RAW_PHYSICS_COURSE_LESSONS } from '../physicsCourse';
import { CHEMISTRY_COURSE_LESSONS as RAW_CHEMISTRY_COURSE_LESSONS } from '../chemistryCourse';
import { EE_COURSE_LESSONS as RAW_EE_COURSE_LESSONS } from '../eeCourse';
import { BIGHISTORY_COURSE_LESSONS as RAW_BIGHISTORY_COURSE_LESSONS } from '../bigHistoryCourse';
import { BIOLOGY_COURSE_LESSONS as RAW_BIOLOGY_COURSE_LESSONS } from '../biologyCourse';
import { applyScholarlyEnrichment } from '../scholarlyEnrichment';

export const MATH_COURSE_LESSONS: Lesson[] = applyScholarlyEnrichment(RAW_MATH_COURSE_LESSONS);
export const CS_COURSE_LESSONS: Lesson[] = applyScholarlyEnrichment(RAW_CS_COURSE_LESSONS);
export const CE_COURSE_LESSONS: Lesson[] = applyScholarlyEnrichment(RAW_CE_COURSE_LESSONS);
export const PHYSICS_COURSE_LESSONS: Lesson[] = applyScholarlyEnrichment(RAW_PHYSICS_COURSE_LESSONS);
export const CHEMISTRY_COURSE_LESSONS: Lesson[] = applyScholarlyEnrichment(RAW_CHEMISTRY_COURSE_LESSONS);
export const EE_COURSE_LESSONS: Lesson[] = applyScholarlyEnrichment(RAW_EE_COURSE_LESSONS);
export const BIGHISTORY_COURSE_LESSONS: Lesson[] = applyScholarlyEnrichment(RAW_BIGHISTORY_COURSE_LESSONS);
export const BIOLOGY_COURSE_LESSONS: Lesson[] = applyScholarlyEnrichment(RAW_BIOLOGY_COURSE_LESSONS);

export const FLAGSHIP_LESSONS: Lesson[] = applyScholarlyEnrichment([
  mathDerivativeLesson,
  csBinarySearchLesson,
  ceHalfAdderLesson,
  eeOhmsLawLesson,
  physicsOrbitLesson,
  chemBondingLesson,
  bioCodeOfLifeLesson,
  bigHistoryStarsLesson,
]);

export const EXPLORER_LESSONS: Lesson[] = applyScholarlyEnrichment([
  expMathPaperFoldLesson,
  expCsCaesarCipherLesson,
  expCeVaultLockLesson,
  expEeLedCircuitLesson,
  expPhysicsMarsLanderLesson,
  expChemIceFloatsLesson,
  expBioIceAgeCreatureLesson,
  expBigHistoryCosmicCalendarLesson,
]);

export const CORE_DISCOVERY_LESSONS: Lesson[] = [
  ...FLAGSHIP_LESSONS,
  ...EXPLORER_LESSONS,
];

export const ALL_LESSONS: Lesson[] = [
  ...FLAGSHIP_LESSONS,
  ...EXPLORER_LESSONS,
  ...MATH_COURSE_LESSONS,
  ...CS_COURSE_LESSONS,
  ...CE_COURSE_LESSONS,
  ...PHYSICS_COURSE_LESSONS,
  ...CHEMISTRY_COURSE_LESSONS,
  ...EE_COURSE_LESSONS,
  ...BIGHISTORY_COURSE_LESSONS,
  ...BIOLOGY_COURSE_LESSONS,
];

export const LESSONS_BY_ID: Record<string, Lesson> = Object.fromEntries(
  ALL_LESSONS.map((lesson) => [lesson.id, lesson])
);

export function getLessonById(id: string): Lesson | undefined {
  return LESSONS_BY_ID[id];
}

export function getLessonBySubjectId(subjectId: SubjectId): Lesson | undefined {
  return FLAGSHIP_LESSONS.find((l) => l.subjectId === subjectId);
}

export function getExplorerLessonBySubjectId(subjectId: SubjectId): Lesson | undefined {
  return EXPLORER_LESSONS.find((l) => l.subjectId === subjectId);
}
