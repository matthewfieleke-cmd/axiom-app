import type {
  CrossConnection,
  Lesson,
  LessonStep,
  QuizOption,
  WidgetConfig,
  WorkedExample,
} from '../../types/curriculum';

export interface PhysicsCourseSpec {
  id: string;
  unitId: string;
  courseCode: string; // e.g., "P1.1"
  title: string;
  subtitle: string;
  centralQuestion: string; // Driving question
  interactionSummary: string; // Learner action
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
    assumptionNote?: string;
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

export function buildPhysicsCourseLesson(spec: PhysicsCourseSpec): Lesson {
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
            caption: spec.whyItWorks.equationCaption ?? 'Core physical law',
          }
        : undefined,
      workedExample: spec.whyItWorks.workedExample,
      professorNote: {
        title: 'Physicist Lab Note',
        formula: spec.whyItWorks.equation,
        body: spec.whyItWorks.professorBody,
        dimensionalOrEngineeringNote: spec.whyItWorks.assumptionNote,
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
    subjectId: 'physics',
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
    standardsTag: spec.standardsTag ?? 'Physics-Lab',
    steps,
    connections: spec.connections ?? [
      {
        targetSubjectId: 'math',
        targetConcept: 'Graphs, Slopes & Rates',
        bridgeTitle: 'Physical Laws Are Written in Rates and Areas',
        explanation:
          'Every motion curve, force vector, and energy bar chart turns a math relationship—slope, area, or proportionality—into a testable prediction about nature.',
      },
    ],
  };
}
