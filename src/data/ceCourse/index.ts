import type { Lesson } from '../../types/curriculum';
import { CE_MODULE_1_LESSONS } from './module1ElectricitySignals';
import { CE_MODULE_2_LESSONS } from './module2BitsLogic';
import { CE_MODULE_3_LESSONS } from './module3ComputeCircuits';
import { CE_MODULE_4_LESSONS } from './module4MemoryClocks';
import { CE_MODULE_5_LESSONS } from './module5ProcessorProgram';
import { CE_MODULE_6_LESSONS } from './module6EmbeddedTradeoffs';

export interface CeCourseModuleMeta {
  id: string;
  number: number;
  shortLabel: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

export const CE_COURSE_MODULES: CeCourseModuleMeta[] = [
  {
    id: 'ce-m1',
    number: 1,
    shortLabel: 'M1 Signals',
    title: 'Electricity, Signals & the Transistor Switch',
    summary:
      'Build intuition for voltage, current, resistance, dividers, digital noise margins, and MOSFET switches implementing NOT, NAND, and NOR.',
    lessons: CE_MODULE_1_LESSONS,
  },
  {
    id: 'ce-m2',
    number: 2,
    shortLabel: 'M2 Bits',
    title: 'Bits, Representations & Logic Gates',
    summary:
      'Represent unsigned and signed two’s complement numbers in binary and hex, probe unknown black-box gates, and build any gate from universal NANDs.',
    lessons: CE_MODULE_2_LESSONS,
  },
  {
    id: 'ce-m3',
    number: 3,
    shortLabel: 'M3 Compute',
    title: 'Circuits That Compute',
    summary:
      'Wire multiplexers, decoders, half/full adders, and a 4-bit ALU — anchored by Model Lesson CE3.5 ("Where did the 4 go?") on overflow and counter sizing.',
    lessons: CE_MODULE_3_LESSONS,
  },
  {
    id: 'ce-m4',
    number: 4,
    shortLabel: 'M4 Memory',
    title: 'Circuits That Remember',
    summary:
      'Add feedback and clocks to build edge-triggered D flip-flops, Load-Enable registers, synchronous counters, addressed 8×8 RAM, and finite state machines.',
    lessons: CE_MODULE_4_LESSONS,
  },
  {
    id: 'ce-m5',
    number: 5,
    shortLabel: 'M5 CPU',
    title: 'A Processor Running a Program',
    summary:
      'Assemble a complete 8-bit CPU (PC, IR, R0..R3, ALU, RAM), micro-step FETCH→DECODE→EXECUTE, trace branches and loops, and map Python straight to machine code.',
    lessons: CE_MODULE_5_LESSONS,
  },
  {
    id: 'ce-m6',
    number: 6,
    shortLabel: 'M6 Embedded',
    title: 'Embedded Systems & Engineering Tradeoffs',
    summary:
      'Digitize analog sensors with ADCs, pace timers and ring buffers, deploy threshold interrupts, probe faults, and build the Odyssey Field Station hardware capstone.',
    lessons: CE_MODULE_6_LESSONS,
  },
];

export const CE_COURSE_LESSONS: Lesson[] = CE_COURSE_MODULES.flatMap((m) => m.lessons);

export const CE_COURSE_BY_ID: Record<string, Lesson> = Object.fromEntries(
  CE_COURSE_LESSONS.map((lesson) => [lesson.id, lesson])
);

export function getNextCeCourseLesson(currentLessonId: string): Lesson | undefined {
  const idx = CE_COURSE_LESSONS.findIndex((l) => l.id === currentLessonId);
  if (idx === -1 || idx + 1 >= CE_COURSE_LESSONS.length) return undefined;
  return CE_COURSE_LESSONS[idx + 1];
}
