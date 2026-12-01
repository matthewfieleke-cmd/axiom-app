import type { Lesson } from '../../types/curriculum';
import { MODULE_1_LESSONS } from './module1Numbers';
import { MODULE_2_LESSONS } from './module2Fractions';
import { MODULE_3_LESSONS } from './module3Ratios';
import { MODULE_4_LESSONS } from './module4SignedPowers';
import { MODULE_5_LESSONS } from './module5Algebra';
import { MODULE_6_LESSONS } from './module6Geometry';
import { MODULE_7_LESSONS } from './module7DataProb';

export interface MathCourseModuleMeta {
  id: string;
  number: number;
  title: string;
  summary: string;
  keyMilestone: string;
  lessons: Lesson[];
}

export const MATH_COURSE_MODULES: MathCourseModuleMeta[] = [
  {
    id: 'math-m1',
    number: 1,
    title: 'Numbers and Arithmetic',
    summary:
      'Counting, zero, base-10 place value, comparison, estimation, rounding, the four operations, regrouping, order of operations, factors, multiples, and primes.',
    keyMilestone: 'Build any whole-number calculation from place-value structure rather than rote recipes.',
    lessons: MODULE_1_LESSONS,
  },
  {
    id: 'math-m2',
    number: 2,
    title: 'Fractions and Decimals',
    summary:
      'Fractions as numbers on a line, equal parts of a whole, equivalence, comparison, unlike-denominator addition, fraction multiplication and division, and decimal conversion.',
    keyMilestone: 'See why common units—not blind rules—govern every fraction and decimal operation.',
    lessons: MODULE_2_LESSONS,
  },
  {
    id: 'math-m3',
    number: 3,
    title: 'Ratios and Proportional Reasoning',
    summary:
      'Ratios, unit rates, scaling, percentages, percent change, proportions, unit conversions, and mapping 4.54 billion years of Earth history onto a 1-meter strip.',
    keyMilestone: 'Distinguish additive differences from multiplicative scaling in science and everyday life.',
    lessons: MODULE_3_LESSONS,
  },
  {
    id: 'math-m4',
    number: 4,
    title: 'Signed Numbers, Powers, and Roots',
    summary:
      'Negative numbers, absolute value, signed arithmetic, why negative × negative is positive, exponents, zero and negative powers, square roots, scientific notation, and orders of magnitude.',
    keyMilestone: 'Operate confidently across directions below zero and scales from atoms to galaxies.',
    lessons: MODULE_4_LESSONS,
  },
  {
    id: 'math-m5',
    number: 5,
    title: 'Algebra and Functions',
    summary:
      'Patterns, variables, equality as balance, equivalent expressions, the distributive property, equations, inequalities, coordinates, slope, and linked tables, graphs, and rules.',
    keyMilestone: 'Move fluidly between physical situations, algebraic equations, tables, and graphs.',
    lessons: MODULE_5_LESSONS,
  },
  {
    id: 'math-m6',
    number: 6,
    title: 'Geometry and Measurement',
    summary:
      'Units and precision, angles, polygons, symmetry, fixed-perimeter area optimization, composite area, circles and π, 3D volume and surface area, similarity, and the Pythagorean theorem.',
    keyMilestone: 'Derive geometric formulas from dissection, scaling, and symmetry rather than memorizing lists.',
    lessons: MODULE_6_LESSONS,
  },
  {
    id: 'math-m7',
    number: 7,
    title: 'Data and Probability',
    summary:
      'Reading graphs critically, distributions, mean vs. median sensitivity, spread and IQR, random sampling, sample spaces, experimental vs. predicted spinner probability, compound events, and expected value.',
    keyMilestone: 'Reason honestly under uncertainty and choose the right mathematical model on your own.',
    lessons: MODULE_7_LESSONS,
  },
];

export const MATH_COURSE_LESSONS: Lesson[] = MATH_COURSE_MODULES.flatMap(
  (mod) => mod.lessons
);

export const MATH_COURSE_BY_ID: Record<string, Lesson> = Object.fromEntries(
  MATH_COURSE_LESSONS.map((lesson) => [lesson.id, lesson])
);

export function getNextMathCourseLesson(
  completedLessonIds: Record<string, { completed?: boolean } | undefined>
): Lesson {
  return (
    MATH_COURSE_LESSONS.find((lesson) => !completedLessonIds[lesson.id]?.completed) ??
    MATH_COURSE_LESSONS[0]
  );
}
