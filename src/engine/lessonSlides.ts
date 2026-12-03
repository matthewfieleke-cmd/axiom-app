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
      includeFormulation: boolean;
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

/**
 * Splits items into rich, balanced slides using both item count and total text budget,
 * and rebalances trailing single-item orphans (e.g., 3+1 -> 2+2) so no slide feels empty.
 */
function chunkBalanced<T>(
  items: readonly T[],
  maxPerSlide: number,
  maxCharsPerSlide: number,
  getWeight: (item: T) => number
): T[][] {
  if (items.length === 0) return [];
  const chunks: T[][] = [];
  let current: T[] = [];
  let currentChars = 0;

  for (const item of items) {
    const w = getWeight(item);
    const wouldExceedCount = current.length >= maxPerSlide;
    const wouldExceedBudget = current.length > 0 && currentChars + w > maxCharsPerSlide;
    if (wouldExceedCount || wouldExceedBudget) {
      chunks.push(current);
      current = [item];
      currentChars = w;
    } else {
      current.push(item);
      currentChars += w;
    }
  }
  if (current.length > 0) {
    chunks.push(current);
  }

  // Rebalance any 1-item slide when a neighbor has >= 3 items (3+1 -> 2+2, 1+3 -> 2+2)
  for (let i = 0; i < chunks.length; i++) {
    if (chunks[i].length === 1 && i > 0 && chunks[i - 1].length >= 3) {
      chunks[i].unshift(chunks[i - 1].pop()!);
    } else if (
      chunks[i].length === 1 &&
      i + 1 < chunks.length &&
      chunks[i + 1].length >= 3
    ) {
      chunks[i].push(chunks[i + 1].shift()!);
    }
  }

  return chunks;
}

function hasInsightExtras(step: LessonStep): boolean {
  return Boolean(step.formulaReveal || step.insightCallout || step.bigHistoryBadge);
}

/**
 * Splits any Odyssey lesson into rich, well-balanced, zero-scroll slides:
 *   [Intro slides] -> [Step slides (Explore / Worked / Insight / Check)] -> [Summary slides]
 *
 * Slides are packed cleanly by text budget so phones (390x844+) and desktops fill the
 * reading frame with comfortable, large typography and zero sparse orphan slides.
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
  const totalConceptsLen = concepts.reduce(
    (sum, c) => sum + c.description.length + (c.heading?.length ?? 0),
    0
  );

  // Pair Core Foundations + concepts onto one rich slide whenever they fit comfortably
  if (concepts.length <= 3 && p2.length + totalConceptsLen <= 680) {
    slides.push({
      kind: 'intro-foundations',
      phase: 'intro',
      id: `${lesson.id}__intro-foundations`,
      label: 'Core Foundations',
      paragraph: p2,
      concepts,
    });
  } else {
    const inlineCount = p2.length <= 360 && concepts.length >= 3 ? 1 : 0;
    slides.push({
      kind: 'intro-foundations',
      phase: 'intro',
      id: `${lesson.id}__intro-foundations`,
      label: 'Core Foundations',
      paragraph: p2,
      concepts: concepts.slice(0, inlineCount),
    });

    const remainingConcepts = concepts.slice(inlineCount);
    const conceptChunks = chunkBalanced(
      remainingConcepts,
      3,
      540,
      (c) => c.description.length + (c.heading?.length ?? 0)
    );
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
  }

  // Pack 2-3 Key Terms per slide cleanly inside full-height cards (no 1-term sparse slides)
  const termChunks = chunkBalanced(
    introduction.keyTerms,
    3,
    820,
    (t) => t.term.length + t.definition.length + (t.analogy?.length ?? 0)
  );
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
      const needsContextSlide =
        !hasWidget && !hasWorked && !hasExtras && step.prompt.trim().length > 240;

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
  const hasFormulation = Boolean(
    summary.coreFormulation || summary.formalFormulation
  );
  const foldFormulationIntoBigIdea =
    hasFormulation && combinedBigLen <= 460;

  if (bigParas.length > 1 && combinedBigLen > 640) {
    bigParas.forEach((p, idx) => {
      slides.push({
        kind: 'summary-big-idea',
        phase: 'summary',
        id: `${lesson.id}__summary-big-${idx}`,
        label: 'The Big Idea',
        paragraphs: [p],
        showCompletionHeader: idx === 0,
        includeFormulation: false,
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
      includeFormulation: foldFormulationIntoBigIdea,
      pageIndex: 0,
      pageCount: 1,
    });
  }

  const principleChunks = chunkBalanced(
    summary.detailedConcepts,
    3,
    780,
    (c) => (c.heading?.length ?? 0) + c.explanation.length
  );
  let ordinal = 1;
  principleChunks.forEach((chunk, idx) => {
    slides.push({
      kind: 'summary-principles',
      phase: 'summary',
      id: `${lesson.id}__summary-principles-${idx}`,
      label: 'Underlying Principles',
      concepts: chunk,
      startOrdinal: ordinal,
      pageIndex: idx,
      pageCount: principleChunks.length,
    });
    ordinal += chunk.length;
  });

  if (hasFormulation && !foldFormulationIntoBigIdea) {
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
