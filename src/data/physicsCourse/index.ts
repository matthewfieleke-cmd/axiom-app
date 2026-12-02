import type { Lesson } from '../../types/curriculum';
import { MODULE_1_MEASUREMENT_MOTION } from './module1MeasurementMotion';
import { MODULE_2_FORCES_INTERACTIONS } from './module2ForcesInteractions';
import { MODULE_3_ENERGY_MOMENTUM } from './module3EnergyMomentum';
import { MODULE_4_FLUIDS_THERMAL } from './module4FluidsThermal';
import { MODULE_5_OSCILLATIONS_WAVES_LIGHT } from './module5OscillationsWavesLight';
import { MODULE_6_EM_ATOMS_CAPSTONE } from './module6EmAtomsCapstone';

export interface PhysicsCourseModule {
  id: string;
  number: number;
  title: string;
  shortLabel: string;
  summary: string;
  lessons: Lesson[];
}

export const PHYSICS_COURSE_MODULES: PhysicsCourseModule[] = [
  {
    id: 'phys-m1',
    number: 1,
    title: 'Measurement & Motion',
    shortLabel: 'M1 Motion',
    summary:
      'Master SI units, estimation, uncertainty intervals, reference frames, position/velocity/acceleration graphs, area-under-v(t), and free fall with air drag.',
    lessons: MODULE_1_MEASUREMENT_MOTION,
  },
  {
    id: 'phys-m2',
    number: 2,
    title: 'Forces & Interactions',
    shortLabel: 'M2 Forces',
    summary:
      'Investigate Newton’s three laws, free-body diagrams, reversing-cart dynamics (Model Lesson P2.4), weight vs. normal force, friction, circular motion, and torque.',
    lessons: MODULE_2_FORCES_INTERACTIONS,
  },
  {
    id: 'phys-m3',
    number: 3,
    title: 'Energy & Momentum',
    shortLabel: 'M3 Energy',
    summary:
      'Choose clean system boundaries, link mechanical work to v² kinetic energy, apply gravitational conservation and power, and solve impulse, recoil, and collisions.',
    lessons: MODULE_3_ENERGY_MOMENTUM,
  },
  {
    id: 'phys-m4',
    number: 4,
    title: 'Fluids & Thermal Physics',
    shortLabel: 'M4 Fluids',
    summary:
      'Explore density, hydrostatic pressure P = P₀ + ρgh, Archimedes’ principle, hull draft and freeboard, temperature vs. thermal energy, mixing, and phase-change plateaus.',
    lessons: MODULE_4_FLUIDS_THERMAL,
  },
  {
    id: 'phys-m5',
    number: 5,
    title: 'Oscillations, Waves & Light',
    shortLabel: 'M5 Waves',
    summary:
      'Connect Hooke’s Law springs and SHM rhythm to traveling waves v = fλ, sound and Doppler shifts, interference cancellation, reflection, Snell’s Law, and the EM spectrum.',
    lessons: MODULE_5_OSCILLATIONS_WAVES_LIGHT,
  },
  {
    id: 'phys-m6',
    number: 6,
    title: 'Electricity, Magnetism, Atoms & Capstone',
    shortLabel: 'M6 E&M/Atoms',
    summary:
      'Build from Coulomb’s Law, electric fields, circuits, magnetism, and induction to decoding starlight spectra (P6.7) and engineering a floating Field Station (Capstone P6.8).',
    lessons: MODULE_6_EM_ATOMS_CAPSTONE,
  },
];

export const PHYSICS_COURSE_LESSONS: Lesson[] = PHYSICS_COURSE_MODULES.flatMap(
  (mod) => mod.lessons
);

export const PHYSICS_COURSE_BY_ID: Record<string, Lesson> = Object.fromEntries(
  PHYSICS_COURSE_LESSONS.map((lesson) => [lesson.id, lesson])
);

export function getNextPhysicsCourseLesson(
  completedIds: Set<string>
): Lesson {
  return (
    PHYSICS_COURSE_LESSONS.find((lesson) => !completedIds.has(lesson.id)) ??
    PHYSICS_COURSE_LESSONS[0]
  );
}
