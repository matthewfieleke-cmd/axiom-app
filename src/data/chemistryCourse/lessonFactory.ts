import type {
  CrossConnection,
  Lesson,
  LessonStep,
  QuizOption,
  WidgetConfig,
  WorkedExample,
} from '../../types/curriculum';

export interface ChemistryCourseSpec {
  id: string;
  unitId: string;
  courseCode: string; // e.g., "C1.1"
  title: string;
  subtitle: string;
  centralQuestion: string; // Driving chemical mystery / question
  interactionSummary: string; // Learner lab action across 3 views
  observableOutcome: string; // Success criterion
  prerequisiteIds: string[];
  difficulty: 'Foundational' | 'Intermediate' | 'Honors';
  durationMinutes?: number;
  standardsTag?: string;
  badgeLabel?: string;
  tryFirst: {
    title: string;
    prompt: string;
    widget: WidgetConfig;
    insightCallout?: string;
  };
  buildDiscover: {
    title: string;
    prompt: string;
    widget: WidgetConfig;
    quizPrompt: string;
    options: QuizOption[];
  };
  whyItWorks: {
    title: string;
    prompt: string;
    equation?: string;
    equationCaption?: string;
    workedExample: WorkedExample;
    professorBody: string;
    threeViewNote?: string;
  };
  yourTurn: {
    title: string;
    prompt: string;
    widget?: WidgetConfig;
    quizPrompt: string;
    options: QuizOption[];
  };
  connections?: CrossConnection[];
}

export function buildChemistryCourseLesson(spec: ChemistryCourseSpec): Lesson {
  const steps: LessonStep[] = [
    {
      id: `${spec.id}-try`,
      phase: 'Try First',
      title: spec.tryFirst.title,
      prompt: spec.tryFirst.prompt,
      widget: spec.tryFirst.widget,
      insightCallout: spec.tryFirst.insightCallout,
    },
    {
      id: `${spec.id}-build`,
      phase: 'Build & Discover',
      title: spec.buildDiscover.title,
      prompt: spec.buildDiscover.prompt,
      widget: spec.buildDiscover.widget,
      quiz: {
        prompt: spec.buildDiscover.quizPrompt,
        options: spec.buildDiscover.options,
        allowRetry: true,
      },
    },
    {
      id: `${spec.id}-why`,
      phase: 'Why It Works',
      title: spec.whyItWorks.title,
      prompt: spec.whyItWorks.prompt,
      formulaReveal: spec.whyItWorks.equation
        ? {
            equation: spec.whyItWorks.equation,
            caption: spec.whyItWorks.equationCaption ?? 'Three-view chemical relationship',
          }
        : undefined,
      workedExample: spec.whyItWorks.workedExample,
      professorNote: {
        title: 'Chemist’s Three-View Bridge',
        formula: spec.whyItWorks.equation,
        body: spec.whyItWorks.professorBody,
        dimensionalOrEngineeringNote: spec.whyItWorks.threeViewNote,
      },
    },
    {
      id: `${spec.id}-turn`,
      phase: 'Your Turn',
      title: spec.yourTurn.title,
      prompt: spec.yourTurn.prompt,
      widget: spec.yourTurn.widget,
      quiz: {
        prompt: spec.yourTurn.quizPrompt,
        options: spec.yourTurn.options,
        allowRetry: true,
      },
    },
  ];

  return {
    id: spec.id,
    subjectId: 'chemistry',
    unitId: spec.unitId,
    track: 'course',
    badgeLabel: spec.badgeLabel ?? spec.courseCode,
    courseCode: spec.courseCode,
    centralQuestion: spec.centralQuestion,
    interactionSummary: spec.interactionSummary,
    observableOutcome: spec.observableOutcome,
    prerequisiteIds: spec.prerequisiteIds,
    title: spec.title,
    subtitle: spec.subtitle,
    durationMinutes: spec.durationMinutes ?? 9,
    difficulty: spec.difficulty,
    learningObjectives: [spec.centralQuestion, spec.observableOutcome],
    prerequisites: spec.prerequisiteIds,
    standardsTag: spec.standardsTag ?? 'Chemistry-Lab',
    steps,
    connections: spec.connections ?? [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Thermal Energy & Electrical Forces',
        bridgeTitle: 'Chemical Behavior Flows from Particle Motion and Charge',
        explanation:
          'Every boiling point, crystal lattice, and conductivity reading emerges from how electric charges attract and how fast thermal energy makes particles collide.',
      },
    ],
  };
}
