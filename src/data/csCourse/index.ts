import type { Lesson, LessonProgressRecord } from '../../types/curriculum';
import { CS_MODULE_1_LESSONS } from './module1Algorithmic';
import { CS_MODULE_2_LESSONS } from './module2Programs';
import { CS_MODULE_3_LESSONS } from './module3DataStructures';
import { CS_MODULE_4_LESSONS } from './module4Algorithms';
import { CS_MODULE_5_LESSONS } from './module5TestingSystems';

export interface CsCourseModule {
  id: string;
  number: number;
  title: string;
  shortTitle: string;
  summary: string;
  lessons: Lesson[];
}

export const CS_COURSE_MODULES: CsCourseModule[] = [
  {
    id: 'cs-m1',
    number: 1,
    title: 'Thinking Algorithmically & Literal Machines',
    shortTitle: 'Algorithmic',
    summary:
      'Break tasks into unambiguous steps, trace state by hand, find counterexamples, program a literal-minded robot, and weave edge-case testing in from day one.',
    lessons: CS_MODULE_1_LESSONS,
  },
  {
    id: 'cs-m2',
    number: 2,
    title: 'Representing Information & Writing Python',
    shortTitle: 'Python',
    summary:
      'Encode numbers, text, and Boolean logic in bits; master variables, branching, loops, functions, and scope by pausing live Python programs to predict the next step.',
    lessons: CS_MODULE_2_LESSONS,
  },
  {
    id: 'cs-m3',
    number: 3,
    title: 'Choosing How to Organize Data',
    shortTitle: 'Data',
    summary:
      'Learn lists, sets, dictionaries, stacks, queues, trees, and graphs through concrete problems — an Undo button, a fair request queue, folder trees, and shortest network routes.',
    lessons: CS_MODULE_3_LESSONS,
  },
  {
    id: 'cs-m4',
    number: 4,
    title: 'Designing & Comparing Algorithms',
    shortTitle: 'Algorithms',
    summary:
      'Discover binary search on 31 Big History cards (Model Lesson CS4.2), compare sorting and recursion costs as inputs grow, and connect observations to time and space complexity.',
    lessons: CS_MODULE_4_LESSONS,
  },
  {
    id: 'cs-m5',
    number: 5,
    title: 'Testing, Debugging & Real-World Systems',
    shortTitle: 'Systems',
    summary:
      'Design systematic test suites, debug by bisection, parse CSV logs, trace client-to-storage requests, and build & battle-test the Odyssey Field Station Capstone (CS5.9).',
    lessons: CS_MODULE_5_LESSONS,
  },
];

export const CS_COURSE_LESSONS: Lesson[] = CS_COURSE_MODULES.flatMap((m) => m.lessons);

export const CS_COURSE_BY_ID: Record<string, Lesson> = Object.fromEntries(
  CS_COURSE_LESSONS.map((lesson) => [lesson.id, lesson])
);

export function getNextCsCourseLesson(
  completedMap: Record<string, LessonProgressRecord | undefined>
): Lesson {
  return (
    CS_COURSE_LESSONS.find((l) => !completedMap[l.id]?.completed) ??
    CS_COURSE_LESSONS[0]
  );
}
