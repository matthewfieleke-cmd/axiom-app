import type {
  CrossConnection,
  HowWeKnowPanel,
  Lesson,
  LessonStep,
  QuizOption,
  WidgetConfig,
  WorkedExample,
} from '../../types/curriculum';

export interface BigHistoryLessonSpec {
  id: string;
  unitId: string;
  courseCode: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  difficulty: 'Foundational' | 'Intermediate' | 'Honors';
  standardsTag: string;
  centralQuestion: string;
  interactionSummary: string;
  observableOutcome: string;
  prerequisiteIds: string[];
  prerequisites: string[];
  learningObjectives: string[];
  badgeLabel?: string;
  /** Step 1: Investigate Before Explaining */
  investigateTitle: string;
  investigatePrompt: string;
  investigateWidget: WidgetConfig;
  investigateCallout: string;
  /** Step 2: Distinguish & Formalize */
  explainTitle: string;
  explainPrompt: string;
  formulaEquation: string;
  formulaCaption: string;
  workedExample: WorkedExample;
  professorNoteTitle: string;
  professorNoteFormula: string;
  professorNoteBody: string;
  professorNoteValidity: string;
  /** Step 3: Diagnostic Transfer Check */
  quizTitle: string;
  quizPrompt: string;
  quizQuestion: string;
  quizOptions: QuizOption[];
  /** Scholarly Scrutiny Panel */
  howWeKnow: HowWeKnowPanel;
  connections: CrossConnection[];
}

export function buildBigHistoryLesson(spec: BigHistoryLessonSpec): Lesson {
  const steps: LessonStep[] = [
    {
      id: `${spec.id}-s1`,
      phase: 'Investigate First',
      title: spec.investigateTitle,
      prompt: spec.investigatePrompt,
      insightCallout: spec.investigateCallout,
      widget: spec.investigateWidget,
    },
    {
      id: `${spec.id}-s2`,
      phase: 'Evidence & Scale',
      title: spec.explainTitle,
      prompt: spec.explainPrompt,
      formulaReveal: {
        equation: spec.formulaEquation,
        caption: spec.formulaCaption,
      },
      workedExample: spec.workedExample,
      professorNote: {
        title: spec.professorNoteTitle,
        formula: spec.professorNoteFormula,
        body: spec.professorNoteBody,
        dimensionalOrEngineeringNote: spec.professorNoteValidity,
      },
      howWeKnow: spec.howWeKnow,
    },
    {
      id: `${spec.id}-s3`,
      phase: 'Your Turn',
      title: spec.quizTitle,
      prompt: spec.quizPrompt,
      quiz: {
        prompt: spec.quizQuestion,
        allowRetry: true,
        options: spec.quizOptions,
      },
    },
  ];

  return {
    id: spec.id,
    subjectId: 'bighistory',
    unitId: spec.unitId,
    track: 'course',
    courseCode: spec.courseCode,
    badgeLabel: spec.badgeLabel,
    centralQuestion: spec.centralQuestion,
    interactionSummary: spec.interactionSummary,
    observableOutcome: spec.observableOutcome,
    prerequisiteIds: spec.prerequisiteIds,
    title: spec.title,
    subtitle: spec.subtitle,
    durationMinutes: spec.durationMinutes,
    difficulty: spec.difficulty,
    learningObjectives: spec.learningObjectives,
    prerequisites: spec.prerequisites,
    standardsTag: spec.standardsTag,
    steps,
    connections: spec.connections,
    howWeKnow: spec.howWeKnow,
  };
}
