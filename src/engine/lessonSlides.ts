import type {
  GroundZeroDiagramId,
  Lesson,
  LessonProgressRecord,
  LessonStep,
  WorkedExampleStep,
} from '../types/curriculum';
import type { GlossaryEntry } from './glossaryParser';
import type {
  LessonBriefing,
  LessonConceptPillar,
  LessonSummaryConcept,
} from './lessonBriefing';

export type LessonSlide =
  | {
      kind: 'intro-overview';
      phase: 'intro';
      id: string;
      label: string;
      paragraph: string;
    }
  | {
      kind: 'intro-diagram';
      phase: 'intro';
      id: string;
      label: string;
      diagramId: GroundZeroDiagramId;
      caption: string;
    }
  | {
      kind: 'intro-foundations';
      phase: 'intro';
      id: string;
      label: string;
      paragraph: string;
      concepts: LessonConceptPillar[];
    }
  | {
      kind: 'intro-concepts';
      phase: 'intro';
      id: string;
      label: string;
      concepts: LessonConceptPillar[];
      pageIndex: number;
      pageCount: number;
    }
  | {
      kind: 'intro-terms';
      phase: 'intro';
      id: string;
      label: string;
      terms: GlossaryEntry[];
      pageIndex: number;
      pageCount: number;
    }
  | {
      kind: 'step-explore';
      phase: 'step';
      id: string;
      stepIndex: number;
      stepId: string;
      label: string;
    }
  | {
      kind: 'step-context';
      phase: 'step';
      id: string;
      stepIndex: number;
      stepId: string;
      label: string;
    }
  | {
      kind: 'step-insight';
      phase: 'step';
      id: string;
      stepIndex: number;
      stepId: string;
      label: string;
    }
  | {
      kind: 'step-worked';
      phase: 'step';
      id: string;
      stepIndex: number;
      stepId: string;
      label: string;
      workedSteps: WorkedExampleStep[];
      startOrdinal: number;
      showProblem: boolean;
      showTakeaway: boolean;
      pageIndex: number;
      pageCount: number;
    }
  | {
      kind: 'step-check';
      phase: 'step';
      id: string;
      stepIndex: number;
      stepId: string;
      label: string;
      showStepPrompt: boolean;
    }
  | {
      kind: 'step-concept';
      phase: 'step';
      id: string;
      stepIndex: number;
      stepId: string;
      label: string;
    }
  | {
      kind: 'summary-big-idea';
      phase: 'summary';
      id: string;
      label: string;
      paragraphs: string[];
      showCompletionHeader: boolean;
      pageIndex: number;
      pageCount: number;
    }
  | {
      kind: 'summary-principles';
      phase: 'summary';
      id: string;
      label: string;
      concepts: LessonSummaryConcept[];
      startOrdinal: number;
      pageIndex: number;
      pageCount: number;
    }
  | {
      kind: 'summary-symbols';
      phase: 'summary';
      id: string;
      label: string;
    }
  | {
      kind: 'summary-curiosity';
      phase: 'summary';
      id: string;
      label: string;
    };

function chunkArray<T>(items: readonly T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }
  return chunks;
}

function hasInsightExtras(step: LessonStep): boolean {
  return Boolean(step.formulaReveal || step.insightCallout || step.bigHistoryBadge);
}

/**
 * Splits any Odyssey lesson into short, focused, zero-scroll slides:
 *   [Intro slides] -> [Step slides (Explore / Worked / Insight / Check)] -> [Summary slides]
 *
 * Every slide is bounded in text and card density so mobile phones (390x844)
 * and desktop screens render each slide cleanly inside 100dvh with zero scrolling.
 */
export function buildLessonSlides(
  lesson: Lesson,
  briefing: LessonBriefing
): LessonSlide[] {
  const slides: LessonSlide[] = [];
  const { introduction, summary } = briefing;

  // 1. INTRODUCTION SLIDES
  slides.push({
    kind: 'intro-overview',
    phase: 'intro',
    id: `${lesson.id}__intro-overview`,
    label: 'Introduction',
    paragraph: introduction.paragraphs[0] ?? lesson.subtitle,
  });

  if (introduction.groundZeroDiagram) {
    slides.push({
      kind: 'intro-diagram',
      phase: 'intro',
      id: `${lesson.id}__intro-diagram`,
      label: 'Visual Orientation',
      diagramId: introduction.groundZeroDiagram.diagramId,
      caption: introduction.groundZeroDiagram.caption,
    });
  }

  const p2 = introduction.paragraphs[1] ?? '';
  const concepts = introduction.importantConcepts;
  if (p2.length > 260 || concepts.length > 2) {
    const inlineCount = p2.length > 380 ? 0 : 1;
    slides.push({
      kind: 'intro-foundations',
      phase: 'intro',
      id: `${lesson.id}__intro-foundations`,
      label: 'Core Foundations',
      paragraph: p2,
      concepts: concepts.slice(0, inlineCount),
    });
    const remainingConcepts = concepts.slice(inlineCount);
    const remainingLen = remainingConcepts.reduce(
      (sum, c) => sum + c.description.length + (c.heading?.length ?? 0),
      0
    );
    const conceptChunks =
      remainingConcepts.length === 3 && remainingLen <= 460
        ? [remainingConcepts]
        : chunkArray(remainingConcepts, 2);
    conceptChunks.forEach((chunk, idx) => {
      slides.push({
        kind: 'intro-concepts',
        phase: 'intro',
        id: `${lesson.id}__intro-concepts-${idx}`,
        label: 'Important Concepts',
        concepts: chunk,
        pageIndex: idx,
        pageCount: conceptChunks.length,
      });
    });
  } else {
    slides.push({
      kind: 'intro-foundations',
      phase: 'intro',
      id: `${lesson.id}__intro-foundations`,
      label: 'Core Foundations',
      paragraph: p2,
      concepts,
    });
  }

  const termChunks = chunkArray(introduction.keyTerms, 2);
  termChunks.forEach((chunk, idx) => {
    slides.push({
      kind: 'intro-terms',
      phase: 'intro',
      id: `${lesson.id}__intro-terms-${idx}`,
      label: 'Key Terms',
      terms: chunk,
      pageIndex: idx,
      pageCount: termChunks.length,
    });
  });

  // 2. INTERACTIVE STEP SLIDES
  const hasLeadingGroundZero = Boolean(lesson.steps[0]?.groundZero);
  const startStepIndex = hasLeadingGroundZero ? 1 : 0;

  for (let i = startStepIndex; i < lesson.steps.length; i++) {
    const step = lesson.steps[i];
    const hasWidget = Boolean(step.widget);
    const hasCheck = Boolean(step.quiz || step.mathInput);
    const hasWorked = Boolean(step.workedExample);
    const hasExtras = hasInsightExtras(step);

    if (hasWidget) {
      slides.push({
        kind: 'step-explore',
        phase: 'step',
        id: `${step.id}__explore`,
        stepIndex: i,
        stepId: step.id,
        label: step.phase,
      });
    }

    if (hasExtras && (hasWidget || hasCheck || hasWorked)) {
      slides.push({
        kind: 'step-insight',
        phase: 'step',
        id: `${step.id}__insight`,
        stepIndex: i,
        stepId: step.id,
        label: step.formulaReveal ? 'Core Relationship' : 'Key Insight',
      });
    }

    if (hasWorked && step.workedExample) {
      const workedChunks = chunkArray(step.workedExample.steps, 2);
      workedChunks.forEach((chunk, idx) => {
        slides.push({
          kind: 'step-worked',
          phase: 'step',
          id: `${step.id}__worked-${idx}`,
          stepIndex: i,
          stepId: step.id,
          label: 'Worked Example',
          workedSteps: chunk,
          startOrdinal: idx * 2 + 1,
          showProblem: idx === 0,
          showTakeaway: idx === workedChunks.length - 1,
          pageIndex: idx,
          pageCount: workedChunks.length,
        });
      });
    }

    if (hasCheck) {
      // If there's no widget/worked/extras before this check and the narrative prompt is long,
      // give the narrative its own calm reading slide so the quiz choices never crowd mobile.
      const needsContextSlide =
        !hasWidget && !hasWorked && !hasExtras && step.prompt.trim().length > 220;

      if (needsContextSlide) {
        slides.push({
          kind: 'step-context',
          phase: 'step',
          id: `${step.id}__context`,
          stepIndex: i,
          stepId: step.id,
          label: step.phase,
        });
      }

      slides.push({
        kind: 'step-check',
        phase: 'step',
        id: `${step.id}__check`,
        stepIndex: i,
        stepId: step.id,
        label: 'Check',
        showStepPrompt: !hasWidget && !hasWorked && !hasExtras && !needsContextSlide,
      });
    }

    if (!hasWidget && !hasWorked && !hasCheck) {
      slides.push({
        kind: 'step-concept',
        phase: 'step',
        id: `${step.id}__concept`,
        stepIndex: i,
        stepId: step.id,
        label: step.phase,
      });
    }
  }

  // 3. SUMMARY SLIDES
  const bigParas = summary.bigIdeaParagraphs;
  const combinedBigLen = bigParas.reduce((sum, p) => sum + p.length, 0);
  if (bigParas.length > 1 && combinedBigLen > 580) {
    bigParas.forEach((p, idx) => {
      slides.push({
        kind: 'summary-big-idea',
        phase: 'summary',
        id: `${lesson.id}__summary-big-${idx}`,
        label: 'The Big Idea',
        paragraphs: [p],
        showCompletionHeader: idx === 0,
        pageIndex: idx,
        pageCount: bigParas.length,
      });
    });
  } else {
    slides.push({
      kind: 'summary-big-idea',
      phase: 'summary',
      id: `${lesson.id}__summary-big-0`,
      label: 'The Big Idea',
      paragraphs: bigParas,
      showCompletionHeader: true,
      pageIndex: 0,
      pageCount: 1,
    });
  }

  const principleChunks = chunkArray(summary.detailedConcepts, 2);
  principleChunks.forEach((chunk, idx) => {
    slides.push({
      kind: 'summary-principles',
      phase: 'summary',
      id: `${lesson.id}__summary-principles-${idx}`,
      label: 'Underlying Principles',
      concepts: chunk,
      startOrdinal: idx * 2 + 1,
      pageIndex: idx,
      pageCount: principleChunks.length,
    });
  });

  if (summary.coreFormulation || summary.formalFormulation) {
    slides.push({
      kind: 'summary-symbols',
      phase: 'summary',
      id: `${lesson.id}__summary-symbols`,
      label: 'Words & Symbols',
    });
  }

  slides.push({
    kind: 'summary-curiosity',
    phase: 'summary',
    id: `${lesson.id}__summary-curiosity`,
    label: 'Where Curiosity Leads',
  });

  return slides;
}

export function getInitialSlideIndex(
  slides: LessonSlide[],
  saved?: LessonProgressRecord
): number {
  if (!saved || saved.completed) return 0;
  const savedStep = saved.currentStepIndex ?? saved.highestStepIndex ?? 0;
  if (savedStep <= 0) return 0;

  const firstForStep = slides.findIndex(
    (s) => s.phase === 'step' && s.stepIndex === savedStep
  );
  if (firstForStep !== -1) return firstForStep;

  const firstSummary = slides.findIndex((s) => s.phase === 'summary');
  return firstSummary > 0 ? firstSummary - 1 : 0;
}

export function getStepIndexForSlide(
  slide: LessonSlide,
  totalLessonSteps: number
): number {
  if (slide.phase === 'intro') return 0;
  if (slide.phase === 'step') return slide.stepIndex;
  return Math.max(0, totalLessonSteps - 1);
}
