import type { Lesson } from '../../types/curriculum';
import { EE_MODULE_1_LESSONS } from './module1QuantitiesMeters';
import { EE_MODULE_2_LESSONS } from './module2DcCircuitsLoading';
import { EE_MODULE_3_LESSONS } from './module3TimeCircuits';
import { EE_MODULE_4_LESSONS } from './module4AcSignalsFilters';
import { EE_MODULE_5_LESSONS } from './module5DevicesEnergy';
import { EE_MODULE_6_LESSONS } from './module6MeasurementCapstone';

export interface EeCourseModule {
  id: string;
  number: number;
  shortLabel: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

export const EE_COURSE_MODULES: EeCourseModule[] = [
  {
    id: 'ee-m1',
    number: 1,
    shortLabel: 'M1 Quantities',
    title: 'Electrical Quantities & Measurement',
    summary:
      'Build physical intuition for charge, current, voltage between two points, resistance, power, energy, SI prefixes, reference nodes, and safe voltmeter/ammeter placement.',
    lessons: EE_MODULE_1_LESSONS,
  },
  {
    id: 'ee-m2',
    number: 2,
    shortLabel: 'M2 DC & Loading',
    title: 'DC Circuits, Loading & Diagnosis',
    summary:
      'Master Ohm’s law, series and parallel networks, KCL, KVL, voltage dividers, Model Lesson E2.6 (why a 3 V divider falls to 2 V under load), Thevenin equivalents, and fault diagnosis.',
    lessons: EE_MODULE_2_LESSONS,
  },
  {
    id: 'ee-m3',
    number: 3,
    shortLabel: 'M3 Time Circuits',
    title: 'Circuits That Change Over Time',
    summary:
      'Investigate capacitors, inductors, stored electric and magnetic energy, RC and RL time constants, predicting trace shapes before calculating, inductive kickback, and switching transients.',
    lessons: EE_MODULE_3_LESSONS,
  },
  {
    id: 'ee-m4',
    number: 4,
    shortLabel: 'M4 AC & Filters',
    title: 'AC, Signals & Dual-Domain Filters',
    summary:
      'Measure amplitude, frequency, RMS power, phase shift, reactance, and impedance. Explore the exact same RC filter with both a sudden voltage step and sine waves across frequencies, plus RLC resonance.',
    lessons: EE_MODULE_4_LESSONS,
  },
  {
    id: 'ee-m5',
    number: 5,
    shortLabel: 'M5 Devices',
    title: 'Devices & Energy Conversion',
    summary:
      'Use diodes, rectifiers, transistors as switches and amplifiers, op-amp buffers and feedback (solving E2.6 loading cleanly), transformers, and DC motors/generators with back-EMF.',
    lessons: EE_MODULE_5_LESSONS,
  },
  {
    id: 'ee-m6',
    number: 6,
    shortLabel: 'M6 Lake Capstone',
    title: 'Measurement Systems & Lake Station Capstone',
    summary:
      'Design complete sensor-to-digital chains covering transduction, analog conditioning, noise rejection, Nyquist sampling, ADC quantization, multi-constraint tradeoffs, and the Odyssey Lake Station Readout Capstone (E6.8).',
    lessons: EE_MODULE_6_LESSONS,
  },
];

export const EE_COURSE_LESSONS: Lesson[] = EE_COURSE_MODULES.flatMap((m) => m.lessons);

export const EE_COURSE_BY_ID: Record<string, Lesson> = Object.fromEntries(
  EE_COURSE_LESSONS.map((lesson) => [lesson.id, lesson])
);
