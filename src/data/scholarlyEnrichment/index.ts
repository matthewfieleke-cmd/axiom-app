import type { Lesson, LessonStep, WorkedExample } from '../../types/curriculum';
import { MATH_SCHOLARLY_ENRICHMENT } from './mathEnrichment';
import { CS_SCHOLARLY_ENRICHMENT } from './csEnrichment';
import { CE_SCHOLARLY_ENRICHMENT } from './ceEnrichment';
import { EE_SCHOLARLY_ENRICHMENT } from './eeEnrichment';
import { PHYSICS_SCHOLARLY_ENRICHMENT } from './physicsEnrichment';
import { CHEMISTRY_SCHOLARLY_ENRICHMENT } from './chemistryEnrichment';
import type { ScholarlyEntry, ScholarlyRegistry } from './types';

export const ALL_SCHOLARLY_ENRICHMENTS: ScholarlyRegistry = {
  ...MATH_SCHOLARLY_ENRICHMENT,
  ...CS_SCHOLARLY_ENRICHMENT,
  ...CE_SCHOLARLY_ENRICHMENT,
  ...EE_SCHOLARLY_ENRICHMENT,
  ...PHYSICS_SCHOLARLY_ENRICHMENT,
  ...CHEMISTRY_SCHOLARLY_ENRICHMENT,
};

const SUPER_DIGITS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
  '−': '⁻',
  '(': '⁽',
  ')': '⁾',
  n: 'ⁿ',
  k: 'ᵏ',
  i: 'ⁱ',
  x: 'ˣ',
  N: 'ᴺ',
  K: 'ᴷ',
  A: 'ᴬ',
  W: 'ᵂ',
};

function toSuperscriptIfClean(exp: string): string | null {
  let out = '';
  for (const ch of exp) {
    const mapped = SUPER_DIGITS[ch];
    if (!mapped) return null;
    out += mapped;
  }
  return out;
}

/**
 * Normalizes bare ASCII mathematical notation (`2^N`, `10^(k−1)`, `e^(−t/τ)`, `->`)
 * outside backtick inline code spans so every lesson reads with publication-grade typography.
 */
export function normalizeMathTypography(text: string): string {
  if (!text) return text;
  // Preserve fenced code blocks ```...``` and inline code spans `...` untouched
  const parts = text.split(/(```[\s\S]*?```|`[^`]+`)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part; // inside fenced or inline code
      let s = part;
      // Normalize ASCII arrows ` -> ` to ` → `
      s = s.replace(/\s->\s/g, ' → ');
      // Normalize e^(...) to clean exp(...)
      s = s.replace(/\be\^\(([^)]+)\)/g, 'exp($1)');
      // Normalize 2^AddressBits -> 2ᴬ
      s = s.replace(/2\^AddressBits/g, '2ᴬ');
      // Normalize parenthesized simple exponents like 10^(k−1), 2^(N−1)
      s = s.replace(/([A-Za-z0-9])\^\(([^)]+)\)/g, (full, base: string, inner: string) => {
        const sup = toSuperscriptIfClean(inner);
        return sup ? `${base}${sup}` : full;
      });
      // Normalize single/multi-char exponents like 2^N, 10^k, 2^K, 2^A, 10^-6
      s = s.replace(/([A-Za-z0-9])\^([−\-+]?[A-Za-z0-9]+)/g, (full, base: string, exp: string) => {
        const sup = toSuperscriptIfClean(exp);
        return sup ? `${base}${sup}` : full;
      });
      return s;
    })
    .join('');
}

function normalizeWorkedExample(we: WorkedExample): WorkedExample {
  return {
    title: normalizeMathTypography(we.title),
    problem: normalizeMathTypography(we.problem),
    steps: we.steps.map((st) => ({
      expression: normalizeMathTypography(st.expression),
      explanation: normalizeMathTypography(st.explanation),
    })),
    takeaway: normalizeMathTypography(we.takeaway),
  };
}

function normalizeStepText(step: LessonStep): LessonStep {
  return {
    ...step,
    title: normalizeMathTypography(step.title),
    prompt: normalizeMathTypography(step.prompt),
    groundZero: step.groundZero
      ? {
          ...step.groundZero,
          realWorldAnchor: normalizeMathTypography(step.groundZero.realWorldAnchor),
          basicPrinciple: normalizeMathTypography(step.groundZero.basicPrinciple),
          diagramCaption: normalizeMathTypography(step.groundZero.diagramCaption),
        }
      : undefined,
    insightCallout: step.insightCallout ? normalizeMathTypography(step.insightCallout) : undefined,
    formulaReveal: step.formulaReveal
      ? {
          equation: normalizeMathTypography(step.formulaReveal.equation),
          caption: normalizeMathTypography(step.formulaReveal.caption),
        }
      : undefined,
    workedExample: step.workedExample ? normalizeWorkedExample(step.workedExample) : undefined,
    quiz: step.quiz
      ? {
          ...step.quiz,
          prompt: normalizeMathTypography(step.quiz.prompt),
          options: step.quiz.options.map((opt) => ({
            ...opt,
            label: normalizeMathTypography(opt.label),
            sublabel: opt.sublabel ? normalizeMathTypography(opt.sublabel) : undefined,
            feedback: normalizeMathTypography(opt.feedback),
          })),
        }
      : undefined,
    mathInput: step.mathInput
      ? {
          ...step.mathInput,
          prompt: normalizeMathTypography(step.mathInput.prompt),
          hint: normalizeMathTypography(step.mathInput.hint),
          successFeedback: normalizeMathTypography(step.mathInput.successFeedback),
          fallbackFeedback: normalizeMathTypography(step.mathInput.fallbackFeedback),
        }
      : undefined,
    professorNote: step.professorNote
      ? {
          ...step.professorNote,
          title: normalizeMathTypography(step.professorNote.title),
          formula: step.professorNote.formula
            ? normalizeMathTypography(step.professorNote.formula)
            : undefined,
          body: normalizeMathTypography(step.professorNote.body),
          dimensionalOrEngineeringNote: step.professorNote.dimensionalOrEngineeringNote
            ? normalizeMathTypography(step.professorNote.dimensionalOrEngineeringNote)
            : undefined,
        }
      : undefined,
  };
}

function pickPrimaryTheoryStepIndex(steps: LessonStep[]): number {
  const idxWhy = steps.findIndex(
    (s) => s.phase === 'Why It Works' || s.phase === 'Formalize & Connect' || s.phase === 'The "Aha!" Reveal'
  );
  if (idxWhy !== -1) return idxWhy;
  const idxProf = steps.findIndex((s) => Boolean(s.professorNote));
  if (idxProf !== -1) return idxProf;
  return Math.max(0, steps.length - 2);
}

function applyEntryToLesson(lesson: Lesson, entry: ScholarlyEntry): Lesson {
  const targetIdx = pickPrimaryTheoryStepIndex(lesson.steps);
  const steps = lesson.steps.map((rawStep, idx) => {
    const step = normalizeStepText(rawStep);
    if (idx !== targetIdx) return step;

    const existingFormula = step.formulaReveal ?? entry.formulaReveal;
    const existingWorkedExample =
      step.workedExample && step.workedExample.steps.length >= 2
        ? step.workedExample
        : entry.workedExample ?? step.workedExample;
    const prevNote = step.professorNote;

    // Preserve concise domain context from the original note when distinct, then layer PhD seminar depth.
    const prevBody = prevNote?.body?.trim() ?? '';
    const mergedBody =
      prevBody && !entry.seminarInsight.includes(prevBody.slice(0, 40)) && prevBody.length < 220
        ? `${entry.seminarInsight} ${prevBody}`
        : entry.seminarInsight;

    // Guarantee professorNote.formula never duplicates formulaReveal.equation
    const formalFormula =
      entry.formalEquation.trim() !== existingFormula?.equation?.trim()
        ? entry.formalEquation
        : undefined;

    const mergedValidity =
      prevNote?.dimensionalOrEngineeringNote &&
      prevNote.dimensionalOrEngineeringNote.trim().length > 25 &&
      !entry.validityNote.includes(prevNote.dimensionalOrEngineeringNote.slice(0, 30))
        ? `${entry.validityNote} ${prevNote.dimensionalOrEngineeringNote}`
        : entry.validityNote;

    return normalizeStepText({
      ...step,
      formulaReveal: existingFormula,
      workedExample: existingWorkedExample,
      professorNote: {
        title: entry.seminarTitle,
        formula: formalFormula,
        body: mergedBody,
        dimensionalOrEngineeringNote: mergedValidity,
      },
    });
  });

  return {
    ...lesson,
    title: normalizeMathTypography(lesson.title),
    subtitle: normalizeMathTypography(lesson.subtitle),
    steps,
  };
}

/**
 * Enriches all Odyssey lessons with bespoke PhD-level formalizations, validity regimes,
 * missing worked examples / formula reveals, and clean mathematical typography.
 */
export function applyScholarlyEnrichment(lessons: Lesson[]): Lesson[] {
  return lessons.map((lesson) => {
    const entry = ALL_SCHOLARLY_ENRICHMENTS[lesson.id];
    if (entry) {
      return applyEntryToLesson(lesson, entry);
    }
    return {
      ...lesson,
      title: normalizeMathTypography(lesson.title),
      subtitle: normalizeMathTypography(lesson.subtitle),
      steps: lesson.steps.map(normalizeStepText),
    };
  });
}
