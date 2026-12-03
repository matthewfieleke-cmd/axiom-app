import type { Lesson } from '../../types/curriculum';
import { MODULE_1_CELLS_MEMBRANES } from './module1CellsMembranes';
import { MODULE_2_METABOLISM_CARBON } from './module2MetabolismCarbon';
import { MODULE_3_PLANT_PLUMBING_GROWTH } from './module3PlantPlumbingGrowth';
import { MODULE_4_DNA_INHERITANCE } from './module4DnaInheritance';
import { MODULE_5_GROWTH_DEVELOPMENT } from './module5GrowthDevelopment';
import { MODULE_6_PHYSIOLOGY_FEEDBACK } from './module6PhysiologyFeedback';
import { MODULE_7_EVOLUTION_ANCESTRY } from './module7EvolutionAncestry';
import { MODULE_8_ECOLOGY_CAPSTONE } from './module8EcologyCapstone';

export interface BiologyCourseModule {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  puzzleQuestion: string;
  summary: string;
  description: string;
  lessons: Lesson[];
}

export const BIOLOGY_COURSE_MODULES: BiologyCourseModule[] = [
  {
    id: 'bio-u1',
    number: 1,
    title: 'Cells & Membranes',
    subtitle: 'Boundaries, Osmosis & Microscopy',
    puzzleQuestion: 'What do a bacterium, yeast, maple leaf, and robin share—and why doesn’t a pond cell burst?',
    summary:
      'Inspect cells across four kingdoms, measure replicate osmosis trials, calculate surface-to-volume limits, and connect living 400× leaf micrographs to everyday crisp produce.',
    description:
      'Inspect cells across four kingdoms, measure replicate osmosis trials, calculate surface-to-volume limits, and connect living 400× leaf micrographs to everyday crisp produce.',
    lessons: MODULE_1_CELLS_MEMBRANES,
  },
  {
    id: 'bio-u2',
    number: 2,
    title: 'Metabolism & Carbon',
    subtitle: 'Enzymes, Wood Carbon & Respiration',
    puzzleQuestion: 'Where did the carbon in a wooden spoon come from—and how can a seedling grow in total darkness?',
    summary:
      'Trace carbon atoms from air CO₂ into solid maple wood via ¹³C isotopes, solve the dark-sprouting bean dry-mass paradox, investigate white Ghost Pipe, and measure yeast fermentation.',
    description:
      'Trace carbon atoms from air CO₂ into solid maple wood via ¹³C isotopes, solve the dark-sprouting bean dry-mass paradox, investigate white Ghost Pipe, and measure yeast fermentation.',
    lessons: MODULE_2_METABOLISM_CARBON,
  },
  {
    id: 'bio-u3',
    number: 3,
    title: 'Plant Plumbing & Growth',
    subtitle: 'Stomata, Xylem & Radial Cambium',
    puzzleQuestion: 'How does water climb a 30-meter maple without a heart—and how does a tree swallow a metal fence?',
    summary:
      'Explore leaf gas-exchange trade-offs, test transpiration pull in potometers, read annual cambium rings, investigate nocturnal desert cacti, and decode fence-swallowing street trees.',
    description:
      'Explore leaf gas-exchange trade-offs, test transpiration pull in potometers, read annual cambium rings, investigate nocturnal desert cacti, and decode fence-swallowing street trees.',
    lessons: MODULE_3_PLANT_PLUMBING_GROWTH,
  },
  {
    id: 'bio-u4',
    number: 4,
    title: 'DNA & Inheritance',
    subtitle: 'Cell Division, Gene Switches & Variation',
    puzzleQuestion: 'If a maple leaf and root share identical DNA, why do they look nothing alike—and why do clones bloom two colors?',
    summary:
      'Contrast mitosis and meiosis, inspect gene-regulatory switches, connect Mendelian crosses to smooth polygenic curves, and solve clonal hydrangea plasticity with common-garden tests.',
    description:
      'Contrast mitosis and meiosis, inspect gene-regulatory switches, connect Mendelian crosses to smooth polygenic curves, and solve clonal hydrangea plasticity with common-garden tests.',
    lessons: MODULE_4_DNA_INHERITANCE,
  },
  {
    id: 'bio-u5',
    number: 5,
    title: 'Growth & Development',
    subtitle: 'Morphogens, Auxin & Light Switches',
    puzzleQuestion: 'How does a plant bend toward a window without eyes—and why does a dark-sprouted bean stretch pale and tall?',
    summary:
      'Map embryonic morphogen gradients, recreate Darwin’s phototropism tip controls, analyze seasonal dormancy clocks, test wind-sculpted oak clones, and read dark vs. sunlit bean sprouts.',
    description:
      'Map embryonic morphogen gradients, recreate Darwin’s phototropism tip controls, analyze seasonal dormancy clocks, test wind-sculpted oak clones, and read dark vs. sunlit bean sprouts.',
    lessons: MODULE_5_GROWTH_DEVELOPMENT,
  },
  {
    id: 'bio-u6',
    number: 6,
    title: 'Physiology & Feedback',
    subtitle: 'Homeostasis, Hormones & Neurons',
    puzzleQuestion: 'How does a robin stay 40 °C in winter snow—and why does a healthy hummingbird cool to 15 °C overnight?',
    summary:
      'Trace negative feedback loops, inspect replicate blood-glucose curves, compare millisecond neurons with hormones, separate hummingbird torpor from hypothermia, and test everyday reflexes.',
    description:
      'Trace negative feedback loops, inspect replicate blood-glucose curves, compare millisecond neurons with hormones, separate hummingbird torpor from hypothermia, and test everyday reflexes.',
    lessons: MODULE_6_PHYSIOLOGY_FEEDBACK,
  },
  {
    id: 'bio-u7',
    number: 7,
    title: 'Evolution & Ancestry',
    subtitle: 'Homology, Selection & Genetic Drift',
    puzzleQuestion: 'Why do my hand, a bat’s wing, and a whale’s flipper share the same bones—and how fast can microbes evolve?',
    summary:
      'Compare tetrapod limb homology, simulate finch beak heritability and drift across generations, watch antibiotic resistance unfold, solve blind cavefish genetics, and track peppered moth reversals.',
    description:
      'Compare tetrapod limb homology, simulate finch beak heritability and drift across generations, watch antibiotic resistance unfold, solve blind cavefish genetics, and track peppered moth reversals.',
    lessons: MODULE_7_EVOLUTION_ANCESTRY,
  },
  {
    id: 'bio-u8',
    number: 8,
    title: 'Ecology & Field Notebook',
    subtitle: 'Decomposers, Food Webs & 3-Scale Capstone',
    puzzleQuestion: 'Where do last autumn’s leaves go—and why are five robins gathered on one damp patch of lawn?',
    summary:
      'Follow white-rot fungi cycling fallen wood, test competing explanations for backyard robin aggregations, analyze keystone sea star removals, and finish with your 3-Scale Organism Field Notebook.',
    description:
      'Follow white-rot fungi cycling fallen wood, test competing explanations for backyard robin aggregations, analyze keystone sea star removals, and finish with your 3-Scale Organism Field Notebook.',
    lessons: MODULE_8_ECOLOGY_CAPSTONE,
  },
];

export const BIOLOGY_COURSE_LESSONS: Lesson[] = BIOLOGY_COURSE_MODULES.flatMap(
  (module) => module.lessons
);

export const BIOLOGY_COURSE_BY_ID: Record<string, Lesson> = Object.fromEntries(
  BIOLOGY_COURSE_LESSONS.map((lesson) => [lesson.id, lesson])
);
