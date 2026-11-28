export type SubjectId =
  | 'math'
  | 'cs'
  | 'ce'
  | 'ee'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'bighistory';

export type StepPhase =
  | 'Curiosity Hook'
  | 'Predict First'
  | 'Interactive Exploration'
  | 'Formalize & Connect'
  | 'Mastery Challenge';

export type WidgetType =
  | 'coordinate-graph'
  | 'algorithm-trace'
  | 'logic-gate'
  | 'circuit-sandbox'
  | 'physics-sim'
  | 'chemistry-lab'
  | 'bio-system'
  | 'cosmic-timeline';

export interface CoordinateGraphConfig {
  type: 'coordinate-graph';
  curve: 'quadratic' | 'cubic' | 'sine';
  initialX: number;
  initialH: number;
  showSecant: boolean;
  showTangent: boolean;
  showArea?: boolean;
  promptHint?: string;
  targetX?: number;
  targetHMax?: number;
}

export interface AlgorithmTraceConfig {
  type: 'algorithm-trace';
  array: number[];
  target: number;
  compareLinear?: boolean;
  allowTargetChange?: boolean;
  promptHint?: string;
}

export interface LogicGateConfig {
  type: 'logic-gate';
  mode: 'single-gates' | 'half-adder';
  initialA: 0 | 1;
  initialB: 0 | 1;
  highlightGate?: 'AND' | 'OR' | 'XOR';
  showTruthTable: boolean;
  promptHint?: string;
}

export interface CircuitSandboxConfig {
  type: 'circuit-sandbox';
  mode: 'ohms-law' | 'voltage-divider';
  initialVoltage: number;
  initialR1: number;
  initialR2?: number;
  showDriftComparison?: boolean;
  promptHint?: string;
}

export interface PhysicsSimConfig {
  type: 'physics-sim';
  initialVelocity: number; // km/s
  altitudeKm: number;
  showVectors: boolean;
  promptHint?: string;
}

export interface ChemistryLabConfig {
  type: 'chemistry-lab';
  initialLeftSymbol: string;
  initialRightSymbol: string;
  allowSelection: boolean;
  promptHint?: string;
}

export interface BioSystemConfig {
  type: 'bio-system';
  initialDna: string; // 9 or 12 bases
  allowMutation: boolean;
  highlightMutantIndex?: number;
  promptHint?: string;
}

export interface CosmicTimelineConfig {
  type: 'cosmic-timeline';
  initialThresholdIndex: number;
  highlightElements?: boolean;
  promptHint?: string;
}

export type WidgetConfig =
  | CoordinateGraphConfig
  | AlgorithmTraceConfig
  | LogicGateConfig
  | CircuitSandboxConfig
  | PhysicsSimConfig
  | ChemistryLabConfig
  | BioSystemConfig
  | CosmicTimelineConfig;

export interface QuizOption {
  id: string;
  label: string;
  sublabel?: string;
  isCorrect: boolean;
  feedback: string; // Diagnostic feedback explaining the specific misconception or confirming insight
}

export interface QuizQuestion {
  prompt: string;
  options: QuizOption[];
  allowRetry: boolean;
}

export interface ProfessorNote {
  title: string;
  formula?: string;
  body: string;
  dimensionalOrEngineeringNote?: string;
}

export interface LessonStep {
  id: string;
  phase: StepPhase;
  title: string;
  prompt: string;
  insightCallout?: string;
  formulaReveal?: {
    equation: string;
    caption: string;
  };
  widget?: WidgetConfig;
  quiz?: QuizQuestion;
  professorNote?: ProfessorNote;
}

export interface CrossConnection {
  targetSubjectId: SubjectId;
  targetConcept: string;
  bridgeTitle: string;
  explanation: string;
  targetLessonId?: string;
}

export interface Lesson {
  id: string;
  subjectId: SubjectId;
  unitId: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  difficulty: 'Foundational' | 'Intermediate' | 'Honors';
  learningObjectives: string[];
  prerequisites: string[];
  standardsTag: string;
  steps: LessonStep[];
  connections: CrossConnection[];
}

export interface CurriculumUnit {
  id: string;
  number: number;
  title: string;
  summary: string;
  prerequisites: string[];
  learningObjectives: string[];
  flagshipLessonId?: string;
  lessonCount: number;
  estimatedHours: number;
}

export interface SubjectMeta {
  id: SubjectId;
  name: string;
  shortName: string;
  accentHex: string;
  accentDarkHex: string;
  tagline: string;
  description: string;
  flagshipLessonId: string;
  units: CurriculumUnit[];
}

export interface LessonProgressRecord {
  completed: boolean;
  completedAt?: string;
  highestStepIndex: number;
  firstTryCorrect: number;
  totalQuestions: number;
}

export interface UserProgress {
  version: number;
  streakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  lessons: Record<string, LessonProgressRecord>;
  xp: number;
}
