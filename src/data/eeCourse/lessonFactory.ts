import type {
  CrossConnection,
  Lesson,
  LessonStep,
  QuizOption,
  WidgetConfig,
  WorkedExample,
} from '../../types/curriculum';

export interface EeCourseSpec {
  id: string;
  courseCode: string; // e.g., "E1.1"
  unitId: string; // e.g., "ee-m1"
  title: string;
  subtitle: string;
  badgeLabel?: string;
  durationMinutes: number;
  difficulty: 'Foundational' | 'Intermediate' | 'Honors';
  standardsTag: string;
  prerequisiteIds: string[];
  prerequisites: string[];
  centralQuestion: string;
  interactionSummary: string;
  observableOutcome: string;
  tryFirst: {
    title: string;
    prompt: string;
    widget: WidgetConfig;
    insightCallout?: string;
  };
  buildDiscover: {
    title: string;
    prompt: string;
    widget?: WidgetConfig;
    quizPrompt: string;
    options: QuizOption[];
  };
  whyItWorks: {
    title: string;
    prompt: string;
    equation?: string;
    equationCaption?: string;
    workedExample?: WorkedExample;
    professorBody: string;
    engineeringNote?: string;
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

export function buildEeCourseLesson(spec: EeCourseSpec): Lesson {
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
            caption: spec.whyItWorks.equationCaption ?? 'Circuit & signal relationship',
          }
        : undefined,
      workedExample: spec.whyItWorks.workedExample,
      professorNote: {
        title: 'Engineer’s Model & Bench Check',
        formula: spec.whyItWorks.equation,
        body: spec.whyItWorks.professorBody,
        dimensionalOrEngineeringNote: spec.whyItWorks.engineeringNote,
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
    subjectId: 'ee',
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
    durationMinutes: spec.durationMinutes,
    difficulty: spec.difficulty,
    learningObjectives: [spec.observableOutcome],
    prerequisites: spec.prerequisites,
    standardsTag: spec.standardsTag,
    steps,
    connections: spec.connections ?? [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Electromagnetism & Conservation of Energy',
        bridgeTitle: 'Energy Conservation Governs Every Circuit Node & Loop',
        explanation:
          'Voltage is potential energy per coulomb and current is charge per second—so circuit laws are direct bookkeeping of physical energy and charge conservation.',
        targetLessonId: 'phys-c-6-4',
      },
    ],
  };
}
