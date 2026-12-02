export type SubjectId =
  | 'math'
  | 'cs'
  | 'ce'
  | 'ee'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'bighistory';

export type GroundZeroDiagramId =
  | SubjectId
  | 'exp-paper-fold'
  | 'exp-caesar-cipher'
  | 'exp-vault-lock'
  | 'exp-led-resistor'
  | 'exp-mars-lander'
  | 'exp-ice-floats'
  | 'exp-ice-age-creature'
  | 'exp-cosmic-calendar';

export type StepPhase =
  | 'Ground Zero'
  | 'Curiosity Hook'
  | 'Predict First'
  | 'Interactive Exploration'
  | 'Formalize & Connect'
  | 'Mastery Challenge'
  | 'The Intuition Trap'
  | 'Playable Mission Toy'
  | 'The "Aha!" Reveal'
  | 'Mini-Boss Challenge'
  | 'Try First'
  | 'Build & Discover'
  | 'Why It Works'
  | 'Your Turn'
  | 'Apply It';

export interface GroundZeroData {
  realWorldAnchor: string;
  basicPrinciple: string;
  diagramId: GroundZeroDiagramId;
  diagramCaption: string;
}

export type WidgetType =
  | 'coordinate-graph'
  | 'algorithm-trace'
  | 'logic-gate'
  | 'circuit-sandbox'
  | 'physics-sim'
  | 'chemistry-lab'
  | 'bio-system'
  | 'cosmic-timeline'
  | 'paper-fold'
  | 'caesar-cipher'
  | 'vault-lock'
  | 'led-resistor'
  | 'mars-lander'
  | 'ice-lattice'
  | 'creature-evo'
  | 'cosmic-calendar'
  | 'math-number-line'
  | 'math-fraction-strip'
  | 'math-place-value'
  | 'math-ratio-tape'
  | 'math-balance-scale'
  | 'math-linear-lab'
  | 'math-geometry-lab'
  | 'math-data-lab'
  | 'math-spinner-lab'
  | 'cs-robot-grid'
  | 'cs-code-stepper'
  | 'cs-binary-logic'
  | 'cs-data-structure'
  | 'cs-graph-tree'
  | 'cs-bighistory-search'
  | 'cs-algorithm-lab'
  | 'cs-request-trace'
  | 'cs-field-station'
  | 'ce-signal-bench'
  | 'ce-bits-gate-lab'
  | 'ce-compute-probe'
  | 'ce-adder-overflow'
  | 'ce-memory-clock'
  | 'ce-cpu-stepper'
  | 'ce-field-station-hw';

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

export interface PaperFoldConfig {
  type: 'paper-fold';
  initialFolds: number;
  paperThicknessMm?: number;
  promptHint?: string;
}

export interface CaesarCipherConfig {
  type: 'caesar-cipher';
  ciphertext: string;
  targetShift: number;
  expectedPlaintext: string;
  promptHint?: string;
}

export interface VaultLockConfig {
  type: 'vault-lock';
  initialA: 0 | 1;
  initialB: 0 | 1;
  initialC: 0 | 1;
  promptHint?: string;
}

export interface LedResistorConfig {
  type: 'led-resistor';
  supplyVoltage: number;
  ledForwardVoltage: number;
  initialResistance: number;
  promptHint?: string;
}

export interface MarsLanderConfig {
  type: 'mars-lander';
  initialThrust: number;
  initialBurnAltitude: number;
  promptHint?: string;
}

export interface IceLatticeConfig {
  type: 'ice-lattice';
  initialTempC: number;
  promptHint?: string;
}

export interface CreatureEvoConfig {
  type: 'creature-evo';
  initialFur: number;
  initialSize: number;
  initialCamo: number;
  promptHint?: string;
}

export interface CosmicCalendarConfig {
  type: 'cosmic-calendar';
  initialDayOfYear: number;
  promptHint?: string;
}

export interface MathNumberLineConfig {
  type: 'math-number-line';
  mode: 'estimate' | 'jump' | 'round' | 'absolute' | 'earth-strip' | 'inequality';
  min: number;
  max: number;
  step: number;
  initialValue: number;
  secondaryValue?: number; // e.g., jump delta, target benchmark, or second marker
  targetValue?: number;
  tolerance?: number;
  unitLabel?: string;
  roundTo?: number;
  inequalityOp?: '>' | '>=' | '<' | '<=';
  markers?: { value: number; label: string }[];
  promptHint?: string;
}

export interface MathFractionStripConfig {
  type: 'math-fraction-strip';
  mode: 'add-unlike' | 'equivalence' | 'compare' | 'multiply' | 'divide';
  firstNum: number;
  firstDen: number;
  secondNum?: number;
  secondDen?: number;
  initialSubdivision: number;
  unitLabel?: string;
  referenceWhole?: number; // e.g. 1 meter gap
  allowNumeratorEdit?: boolean;
  promptHint?: string;
}

export interface MathPlaceValueConfig {
  type: 'math-place-value';
  mode: 'base10' | 'decimals' | 'factors' | 'operations' | 'exponents';
  initialNumber: number;
  secondaryNumber?: number;
  targetNumber?: number;
  promptHint?: string;
}

export interface MathRatioTapeConfig {
  type: 'math-ratio-tape';
  mode: 'ratio' | 'percent-grid' | 'percent-change' | 'unit-rate' | 'unit-convert';
  leftLabel: string;
  rightLabel: string;
  baseLeft: number;
  baseRight: number;
  initialScale: number;
  unitLeft?: string;
  unitRight?: string;
  promptHint?: string;
}

export interface MathBalanceScaleConfig {
  type: 'math-balance-scale';
  mode: 'equation' | 'distributive' | 'expression';
  a: number; // ax + b = c  OR  a(b + c)
  b: number;
  c: number;
  variableSymbol?: string;
  promptHint?: string;
}

export interface MathLinearLabConfig {
  type: 'math-linear-lab';
  mode: 'slope-intercept' | 'pattern-table' | 'coordinates' | 'system-compare';
  initialM: number;
  initialB: number;
  compareM?: number;
  compareB?: number;
  xLabel?: string;
  yLabel?: string;
  promptHint?: string;
}

export interface MathGeometryLabConfig {
  type: 'math-geometry-lab';
  mode: 'fixed-perimeter' | 'angles' | 'pythagorean' | 'scale-area' | 'volume' | 'symmetry';
  perimeter?: number;
  initialWidth?: number;
  initialAngle?: number;
  initialA?: number;
  initialB?: number;
  initialScale?: number;
  initialHeight?: number;
  promptHint?: string;
}

export interface MathDataLabConfig {
  type: 'math-data-lab';
  mode: 'mean-median' | 'spread' | 'sample-size' | 'graph-read';
  initialValues: number[];
  movableIndex?: number;
  minValue: number;
  maxValue: number;
  unitLabel?: string;
  promptHint?: string;
}

export interface MathSpinnerLabConfig {
  type: 'math-spinner-lab';
  mode: 'spinner' | 'compound' | 'sample-space';
  initialWinSectors: number;
  initialTotalSectors: number;
  targetProbability?: number;
  promptHint?: string;
}

export interface CsRobotGridConfig {
  type: 'cs-robot-grid';
  mode: 'program' | 'counterexample' | 'conditional' | 'loop';
  width: number;
  height: number;
  start: { x: number; y: number; dir: 'N' | 'E' | 'S' | 'W' };
  goal: { x: number; y: number };
  walls: { x: number; y: number }[];
  initialProgram: ('FORWARD' | 'TURN_LEFT' | 'TURN_RIGHT' | 'IF_WALL_TURN_RIGHT' | 'REPEAT_2_FORWARD')[];
  allowWallToggle?: boolean;
  promptHint?: string;
}

export interface CsCodeStepperConfig {
  type: 'cs-code-stepper';
  mode: 'trace-predict' | 'python-editor';
  code: string;
  pauseBeforeStep?: number; // 0-indexed step in trace to pause & ask prediction
  predictQuestion?: string;
  predictOptions?: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
  /** For python-editor mode: automated tests run against the learner's Python code */
  editorHint?: string;
  expectedOutputContains?: string[];
  functionTest?: {
    fnName: string;
    cases: { label: string; args: unknown[]; expected: unknown }[];
  };
  promptHint?: string;
}

export interface CsBinaryLogicConfig {
  type: 'cs-binary-logic';
  mode: 'bits' | 'ascii' | 'boolean';
  initialNumber?: number;
  targetNumber?: number;
  initialText?: string;
  booleanOp?: 'AND' | 'OR' | 'NOT_A' | 'A_AND_NOT_B' | 'XOR';
  promptHint?: string;
}

export interface CsDataStructureConfig {
  type: 'cs-data-structure';
  mode: 'list' | 'set' | 'dict' | 'stack-undo' | 'queue-requests';
  initialItems?: string[];
  promptHint?: string;
}

export interface CsGraphTreeConfig {
  type: 'cs-graph-tree';
  mode: 'tree-folders' | 'graph-bfs';
  startNode?: string;
  goalNode?: string;
  promptHint?: string;
}

export interface CsBigHistorySearchConfig {
  type: 'cs-bighistory-search';
  initialPhase: 'discover' | 'code-sync' | 'shuffle-break';
  targetYear: number;
  promptHint?: string;
}

export interface CsAlgorithmLabConfig {
  type: 'cs-algorithm-lab';
  mode: 'search-compare' | 'sort-compare' | 'complexity-scale' | 'space-tradeoff';
  initialArray?: number[];
  initialN?: number;
  promptHint?: string;
}

export interface CsRequestTraceConfig {
  type: 'cs-request-trace';
  initialStation: string;
  initialStart: number;
  initialEnd: number;
  promptHint?: string;
}

export interface CsFieldStationConfig {
  type: 'cs-field-station';
  initialTab?: 'code-runner' | 'adversarial-tester';
  promptHint?: string;
}

export interface CeSignalBenchConfig {
  type: 'ce-signal-bench';
  mode: 'ohms-meter' | 'divider-sensor' | 'digital-threshold' | 'mosfet-switch';
  initialVoltage?: number;
  initialR1?: number;
  initialR2?: number;
  initialGateV?: number;
  switchTopology?: 'single-nmos' | 'inverter' | 'nand-series' | 'nor-parallel';
  goalDescription?: string;
  promptHint?: string;
}

export interface CeBitsGateLabConfig {
  type: 'ce-bits-gate-lab';
  mode: 'bit-width' | 'mystery-gate' | 'nand-builder';
  bitWidth?: 4 | 8;
  initialValue?: number;
  mysteryGate?: 'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR';
  goalDescription?: string;
  promptHint?: string;
}

export interface CeComputeProbeConfig {
  type: 'ce-compute-probe';
  mode: 'mux-2to1' | 'decoder-2to4' | 'full-adder' | 'alu-4bit';
  initialA?: number;
  initialB?: number;
  initialSel?: number;
  initialOp?: 'ADD' | 'SUB' | 'AND' | 'OR' | 'XOR' | 'SLT';
  goalDescription?: string;
  promptHint?: string;
}

export interface CeAdderOverflowConfig {
  type: 'ce-adder-overflow';
  initialTab?: 'two-bit-adder' | 'counter-design';
  initialA?: number; // 0..3
  initialB?: number; // 0..3
  targetMaxCount?: number; // default 20
  promptHint?: string;
}

export interface CeMemoryClockConfig {
  type: 'ce-memory-clock';
  mode: 'd-flipflop' | 'register-4bit' | 'counter-rollover' | 'ram-8x8';
  initialBits?: number;
  bitWidth?: 4 | 5;
  goalDescription?: string;
  promptHint?: string;
}

export interface CeCpuStepperConfig {
  type: 'ce-cpu-stepper';
  programId: 'single-add' | 'load-add-store' | 'branch-zero' | 'countdown-loop';
  goalDescription?: string;
  promptHint?: string;
}

export interface CeFieldStationHwConfig {
  type: 'ce-field-station-hw';
  initialTab?: 'assemble-trace' | 'memory-tradeoff';
  initialThresholdC?: number;
  memorySlots?: number;
  promptHint?: string;
}

export interface PhysicsMotionGraphConfig {
  type: 'physics-motion-graph';
  mode: 'units-uncertainty' | 'reference-frames' | 'motion-graphs' | 'free-fall';
  initialV0?: number;
  initialAccel?: number;
  initialFrameSpeed?: number;
  allowAirDragToggle?: boolean;
  promptHint?: string;
}

export interface PhysicsCartReversalConfig {
  type: 'physics-cart-reversal';
  initialTab?: 'reversal-lab' | 'early-release';
  massKg?: number;
  initialVelocityMs?: number;
  leftForceN?: number;
  defaultReleaseTimeS?: number;
  promptHint?: string;
}

export interface PhysicsForceLabConfig {
  type: 'physics-force-lab';
  mode: 'fbd-net-force' | 'third-law' | 'friction-block' | 'circular-torque';
  initialMassKg?: number;
  initialRightForceN?: number;
  initialLeftForceN?: number;
  initialFrictionMu?: number;
  promptHint?: string;
}

export interface PhysicsEnergyMomentumConfig {
  type: 'physics-energy-momentum';
  mode: 'energy-system' | 'work-power' | 'impulse-collision';
  initialHeightM?: number;
  initialMass1Kg?: number;
  initialVel1Ms?: number;
  initialMass2Kg?: number;
  initialVel2Ms?: number;
  promptHint?: string;
}

export interface PhysicsThermalFluidConfig {
  type: 'physics-thermal-fluid';
  mode: 'density-buoyancy' | 'fluid-pressure' | 'thermal-mixing' | 'phase-change';
  initialDensity?: number;
  initialDepthM?: number;
  initialTempC?: number;
  promptHint?: string;
}

export interface PhysicsWaveOpticsConfig {
  type: 'physics-wave-optics';
  mode: 'spring-shm' | 'traveling-sound' | 'interference' | 'reflection-refraction';
  initialFrequencyHz?: number;
  initialWavelengthM?: number;
  initialAngleDeg?: number;
  promptHint?: string;
}

export interface PhysicsEmAtomsConfig {
  type: 'physics-em-atoms';
  mode: 'coulomb-field' | 'circuits-sp' | 'magnetic-induction' | 'star-spectra';
  initialCharge?: number;
  initialVoltage?: number;
  mysteryStar?: 'vega-h' | 'sol-na' | 'helium-giant' | 'iron-core';
  promptHint?: string;
}

export interface PhysicsBuoyancyCapstoneConfig {
  type: 'physics-buoyancy-capstone';
  initialTab?: 'design-test' | 'dual-hull';
  hullLengthM?: number;
  hullHeightM?: number;
  hullShellMassKg?: number;
  minFreeboardM?: number;
  initialWidthM?: number;
  initialPayloadKg?: number;
  promptHint?: string;
}

// ── Self-Paced Chemistry Course Widgets ──────────────────────────────────
export interface ChemMatterSeparationConfig {
  type: 'chem-matter-separation';
  mode: 'triplet-phases' | 'mixture-separation' | 'density-mystery';
  initialSubstance?: 'water' | 'iron-salt-sand' | 'copper-cube' | 'ethanol';
  initialTempC?: number;
  promptHint?: string;
}

export interface ChemAtomPeriodicConfig {
  type: 'chem-atom-periodic';
  mode: 'atom-builder' | 'isotope-ion' | 'valence-trends';
  initialProtons?: number;
  initialNeutrons?: number;
  initialElectrons?: number;
  targetElement?: string;
  promptHint?: string;
}

export interface ChemBondingMysteryConfig {
  type: 'chem-bonding-mystery';
  mode: 'bond-types' | 'vsepr-polarity' | 'unknown-substance-lab';
  initialPreset?: 'nacl' | 'h2o' | 'co2' | 'ch4' | 'nh3' | 'cu';
  mysterySampleId?: 'sample-x' | 'sample-y' | 'sample-z' | 'sample-w';
  promptHint?: string;
}

export interface ChemStoichBalanceConfig {
  type: 'chem-stoich-balance';
  mode: 'particle-repair' | 'equation-balancer' | 'limiting-reactant';
  reactionId?: 'water-synthesis' | 'ammonia-synthesis' | 'methane-combustion';
  initialLeftA?: number;
  initialLeftB?: number;
  promptHint?: string;
}

export interface ChemGasSolutionConfig {
  type: 'chem-gas-solution';
  mode: 'gas-pressure' | 'dissolving-solubility' | 'molarity-dilution';
  initialTempK?: number;
  initialVolumeL?: number;
  initialMoles?: number;
  soluteType?: 'nacl' | 'sucrose' | 'kno3';
  promptHint?: string;
}

export interface ChemKineticsPhRedoxConfig {
  type: 'chem-kinetics-ph-redox';
  mode: 'energy-catalyst' | 'acid-base-ph' | 'redox-transfer';
  initialReaction?: 'exo' | 'endo';
  initialPh?: number;
  promptHint?: string;
}

export interface ChemCrystalEquilibriumConfig {
  type: 'chem-crystal-equilibrium';
  initialTab?: 'dynamic-exchange' | 'add-water';
  promptHint?: string;
}

export interface ChemLakeCalibrationConfig {
  type: 'chem-lake-calibration';
  initialTab?: 'nacl-calibration' | 'different-salt';
  promptHint?: string;
}

export interface EeMeterProbeConfig {
  type: 'ee-meter-probe';
  mode: 'quantities-power' | 'reference-node' | 'meter-placement';
  initialVoltageV?: number;
  initialResistanceOhm?: number;
  promptHint?: string;
}

export interface EeDcCircuitConfig {
  type: 'ee-dc-circuit';
  mode: 'series-parallel' | 'kcl-kvl' | 'thevenin-source' | 'fault-diagnosis';
  initialVs?: number;
  initialR1?: number;
  initialR2?: number;
  faultType?: 'open-r2' | 'short-r2' | 'high-rsource';
  promptHint?: string;
}

export interface EeDividerLoadConfig {
  type: 'ee-divider-load';
  initialTab?: 'investigate-drop' | 'design-challenge';
  promptHint?: string;
}

export interface EeRcRlTransientConfig {
  type: 'ee-rc-rl-transient';
  mode: 'rc-step' | 'rl-step' | 'energy-kickback';
  initialR?: number;
  initialC_uF?: number;
  initialL_mH?: number;
  promptHint?: string;
}

export interface EeAcFilterConfig {
  type: 'ee-ac-filter';
  mode: 'sine-phase' | 'dual-domain-filter' | 'rlc-resonance';
  filterType?: 'low-pass' | 'high-pass';
  initialR_kOhm?: number;
  initialC_uF?: number;
  initialFreqHz?: number;
  promptHint?: string;
}

export interface EeDevicesEnergyConfig {
  type: 'ee-devices-energy';
  mode: 'diode-rectifier' | 'transistor-switch-amp' | 'opamp-feedback' | 'transformer-motor';
  initialVin?: number;
  promptHint?: string;
}

export interface EeMeasurementAdcConfig {
  type: 'ee-measurement-adc';
  mode: 'sensor-conditioning' | 'sampling-aliasing' | 'adc-quantization' | 'system-tradeoffs';
  initialBits?: number;
  initialSampleHz?: number;
  promptHint?: string;
}

export interface EeLakeReadoutCapstoneConfig {
  type: 'ee-lake-readout-capstone';
  initialTab?: 'workbench' | 'defense';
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
  | CosmicTimelineConfig
  | PaperFoldConfig
  | CaesarCipherConfig
  | VaultLockConfig
  | LedResistorConfig
  | MarsLanderConfig
  | IceLatticeConfig
  | CreatureEvoConfig
  | CosmicCalendarConfig
  | MathNumberLineConfig
  | MathFractionStripConfig
  | MathPlaceValueConfig
  | MathRatioTapeConfig
  | MathBalanceScaleConfig
  | MathLinearLabConfig
  | MathGeometryLabConfig
  | MathDataLabConfig
  | MathSpinnerLabConfig
  | CsRobotGridConfig
  | CsCodeStepperConfig
  | CsBinaryLogicConfig
  | CsDataStructureConfig
  | CsGraphTreeConfig
  | CsBigHistorySearchConfig
  | CsAlgorithmLabConfig
  | CsRequestTraceConfig
  | CsFieldStationConfig
  | CeSignalBenchConfig
  | CeBitsGateLabConfig
  | CeComputeProbeConfig
  | CeAdderOverflowConfig
  | CeMemoryClockConfig
  | CeCpuStepperConfig
  | CeFieldStationHwConfig
  | PhysicsMotionGraphConfig
  | PhysicsCartReversalConfig
  | PhysicsForceLabConfig
  | PhysicsEnergyMomentumConfig
  | PhysicsThermalFluidConfig
  | PhysicsWaveOpticsConfig
  | PhysicsEmAtomsConfig
  | PhysicsBuoyancyCapstoneConfig
  | ChemMatterSeparationConfig
  | ChemAtomPeriodicConfig
  | ChemBondingMysteryConfig
  | ChemStoichBalanceConfig
  | ChemGasSolutionConfig
  | ChemKineticsPhRedoxConfig
  | ChemCrystalEquilibriumConfig
  | ChemLakeCalibrationConfig
  | EeMeterProbeConfig
  | EeDcCircuitConfig
  | EeDividerLoadConfig
  | EeRcRlTransientConfig
  | EeAcFilterConfig
  | EeDevicesEnergyConfig
  | EeMeasurementAdcConfig
  | EeLakeReadoutCapstoneConfig;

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

export interface MathInputMisconception {
  /** Equivalent value or expression that indicates this specific mistake */
  match: string;
  feedback: string;
}

export interface MathInputQuestion {
  prompt: string;
  placeholder?: string;
  unitSuffix?: string;
  /** Primary canonical answer (used for display after solving & equivalence checking) */
  acceptedAnswers: string[];
  /** Whether algebraic equivalence (e.g. 2x+6 === 2(x+3)) should be tested */
  mode?: 'numeric' | 'algebraic' | 'ratio';
  tolerance?: number;
  /** Specific wrong-answer diagnostics */
  misconceptions?: MathInputMisconception[];
  /** Progressive hint the learner can reveal before or after trying */
  hint: string;
  /** Default encouraging observation when an unexpected wrong answer is entered */
  fallbackFeedback: string;
  /** Confirmation explanation shown when solved */
  successFeedback: string;
  /** Optional quick-tap symbol keys for mobile ease */
  keypad?: string[];
}

export interface WorkedExampleStep {
  expression: string;
  explanation: string;
}

export interface WorkedExample {
  title: string;
  problem: string;
  steps: WorkedExampleStep[];
  takeaway: string;
}

export interface ProfessorNote {
  title: string;
  formula?: string;
  body: string;
  dimensionalOrEngineeringNote?: string;
}

export interface BigHistoryBadge {
  title: string;
  targetSubjectId: SubjectId;
  summary: string;
}

export interface LessonStep {
  id: string;
  phase: StepPhase;
  title: string;
  prompt: string;
  groundZero?: GroundZeroData;
  insightCallout?: string;
  bigHistoryBadge?: BigHistoryBadge;
  formulaReveal?: {
    equation: string;
    caption: string;
  };
  workedExample?: WorkedExample;
  widget?: WidgetConfig;
  quiz?: QuizQuestion;
  mathInput?: MathInputQuestion;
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
  track?: 'flagship' | 'explorer' | 'course';
  badgeLabel?: string;
  courseCode?: string; // e.g., "M2.6"
  centralQuestion?: string;
  interactionSummary?: string;
  observableOutcome?: string;
  prerequisiteIds?: string[]; // Lesson IDs inside the connected course graph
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
  explorerLessonId?: string;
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
  explorerLessonId: string;
  units: CurriculumUnit[];
}

export interface LessonProgressRecord {
  completed: boolean;
  completedAt?: string;
  highestStepIndex: number;
  currentStepIndex?: number;
  lastVisitedAt?: string;
  firstTryCorrect: number;
  totalQuestions: number;
}

export interface UserProgress {
  version: number;
  streakDays: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  lastLessonId?: string | null;
  lessons: Record<string, LessonProgressRecord>;
  xp: number;
}
