import type {
  GroundZeroDiagramId,
  HowWeKnowPanel,
  Lesson,
  SubjectId,
  SubjectMeta,
} from '../types/curriculum';
import { GLOSSARY, type GlossaryEntry, parseGlossaryTokens } from './glossaryParser';
import { normalizeMathTypography } from '../data/scholarlyEnrichment';

export interface LessonConceptPillar {
  indexLabel: string;
  heading?: string;
  description: string;
}

export interface LessonIntroductionData {
  /** Two substantive, clear foundational paragraphs introducing the topic and its basics */
  paragraphs: [string, string];
  /** Core concepts the learner will build and test in this lesson */
  importantConcepts: LessonConceptPillar[];
  /** Clear explanations of the key terms actually used in this lesson */
  keyTerms: GlossaryEntry[];
  /** Optional Ground Zero diagram when folded from a Flagship/Explorer lesson */
  groundZeroDiagram?: {
    diagramId: GroundZeroDiagramId;
    caption: string;
  };
  /** Concise prerequisite context */
  prerequisiteSummary?: string;
}

export interface LessonSummaryConcept {
  heading: string;
  explanation: string;
}

export interface LessonSummaryData {
  centralResolution: string;
  detailedConcepts: LessonSummaryConcept[];
  coreFormulation?: {
    equation: string;
    caption: string;
  };
  formalFormulation?: {
    title: string;
    formula?: string;
    body: string;
    regimeOfValidity?: string;
  };
  workedTakeaway?: {
    title: string;
    takeaway: string;
  };
  keyTerms: GlossaryEntry[];
  howWeKnow?: HowWeKnowPanel;
}

export interface LessonBriefing {
  introduction: LessonIntroductionData;
  summary: LessonSummaryData;
}

/** Clean prefixes such as "Model Lesson: " or "Unfamiliar Case: " from subtitle prose */
function stripEditorialLead(text: string): string {
  return text
    .replace(
      /^(?:Model Lesson|Course Capstone|Unfamiliar Case|Daily-Life Observation|Capstone|Lab|Workshop|Explorer Mission)\s*[:·—–-]\s*/i,
      ''
    )
    .trim();
}

/** Ensure a prose sentence ends cleanly with terminal punctuation */
function ensureTerminalPunctuation(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  if (/[.!?…]$/.test(trimmed)) return trimmed;
  return `${trimmed}.`;
}

/** Lowercase alphanumeric stem for reliable sentence-level deduplication */
function normalizeFingerprint(text: string): string {
  return text
    .replace(/\{\{term:[^}|]+(?:\|([^}]+))?\}\}/g, '$1')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function overlapsSignificantly(a: string, b: string): boolean {
  const fa = normalizeFingerprint(a);
  const fb = normalizeFingerprint(b);
  if (!fa || !fb) return false;
  if (fa === fb) return true;
  if (fa.length >= 48 && fb.includes(fa)) return true;
  if (fb.length >= 48 && fa.includes(fb)) return true;

  const wordsA = new Set(fa.split(' ').filter((w) => w.length > 3));
  const wordsB = new Set(fb.split(' ').filter((w) => w.length > 3));
  if (wordsA.size === 0 || wordsB.size === 0) return false;
  let shared = 0;
  for (const w of wordsB) {
    if (wordsA.has(w)) shared++;
  }
  const union = wordsA.size + wordsB.size - shared;
  return union > 0 && shared / union > 0.62;
}

/** Strip inline glossary tokens to plain readable strings for matching/splitting */
function stripTermTokens(text: string): string {
  return text.replace(/\{\{term:([a-z0-9-]+)(?:\|([^}]+))?\}\}/g, (_, id: string, custom?: string) => {
    return custom ?? GLOSSARY[id]?.term ?? id;
  });
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countPhraseMatch(haystackLower: string, phrase: string): boolean {
  const clean = phrase.trim().toLowerCase();
  if (clean.length < 2) return false;
  // Short 2-3 char tokens like "pH", "AC", "DC", "O(n" need strict boundaries
  if (/^[a-z0-9]+$/i.test(clean)) {
    const re = new RegExp(`(?<![a-z0-9])${escapeRegex(clean)}(?![a-z0-9])`, 'i');
    return re.test(haystackLower);
  }
  return haystackLower.includes(clean);
}

/** Default fallback term IDs per subject, ordered from most foundational outward */
const SUBJECT_CORE_FALLBACKS: Record<SubjectId, string[]> = {
  math: ['variable', 'function', 'ratio', 'linear-equation', 'slope', 'mean-median-spread'],
  cs: ['algorithm', 'program-state', 'control-flow', 'data-structure', 'big-o-complexity', 'function-abstraction'],
  ce: ['bit', 'binary', 'logic-gate', 'boolean-logic', 'transistor-switch', 'truth-table'],
  ee: ['voltage', 'current', 'resistance', 'ohms-law', 'electric-power', 'kirchhoff-laws'],
  physics: ['velocity', 'acceleration', 'net-force', 'work-energy', 'momentum-impulse', 'reference-frame'],
  chemistry: ['atom-subatomic', 'valence-electron', 'covalent-bond', 'mole-stoichiometry', 'matter-classification', 'chemical-equilibrium'],
  biology: ['cell-architecture', 'cell-membrane-osmosis', 'photosynthesis-respiration', 'dna', 'homeostasis-feedback', 'natural-selection'],
  bighistory: ['deep-time', 'radiometric-dating', 'stellar-nucleosynthesis', 'plate-tectonics', 'collective-learning', 'goldilocks-conditions'],
};

/**
 * Extracts and ranks the 3–6 most relevant, PhD-accurate glossary terms actually used
 * in a lesson:
 *  1. Any explicit `{{term:id}}` embedded in the lesson text.
 *  2. Weighted lexical matching against title, subtitle, central question, objectives,
 *     formula reveals, step prompts, and seminar notes (with strong same-subject affinity).
 *  3. Guaranteed minimum of 3 relevant domain terms per lesson.
 */
export function extractLessonKeyTerms(lesson: Lesson, maxTerms = 6): GlossaryEntry[] {
  const explicitIds = new Set<string>();
  const highPriorityParts: string[] = [
    lesson.title,
    lesson.subtitle,
    lesson.centralQuestion ?? '',
    lesson.observableOutcome ?? '',
  ];
  const mediumPriorityParts: string[] = [
    ...lesson.learningObjectives,
    ...(lesson.prerequisites ?? []),
  ];
  const bodyParts: string[] = [];

  const scanForTokens = (raw?: string) => {
    if (!raw) return;
    for (const seg of parseGlossaryTokens(raw)) {
      if (seg.type === 'term' && GLOSSARY[seg.id]) {
        explicitIds.add(seg.id);
      }
    }
  };

  scanForTokens(lesson.title);
  scanForTokens(lesson.subtitle);
  scanForTokens(lesson.centralQuestion);
  scanForTokens(lesson.observableOutcome);
  for (const obj of lesson.learningObjectives) scanForTokens(obj);

  for (const step of lesson.steps) {
    scanForTokens(step.title);
    scanForTokens(step.prompt);
    scanForTokens(step.insightCallout);
    scanForTokens(step.groundZero?.realWorldAnchor);
    scanForTokens(step.groundZero?.basicPrinciple);
    scanForTokens(step.formulaReveal?.caption);
    scanForTokens(step.professorNote?.title);
    scanForTokens(step.professorNote?.body);

    highPriorityParts.push(step.title);
    if (step.formulaReveal) {
      mediumPriorityParts.push(step.formulaReveal.equation, step.formulaReveal.caption);
    }
    if (step.professorNote) {
      mediumPriorityParts.push(step.professorNote.title);
      bodyParts.push(step.professorNote.body, step.professorNote.dimensionalOrEngineeringNote ?? '');
    }
    if (step.groundZero) {
      mediumPriorityParts.push(step.groundZero.realWorldAnchor, step.groundZero.basicPrinciple);
    }
    bodyParts.push(step.prompt, step.insightCallout ?? '');
    if (step.workedExample) {
      bodyParts.push(step.workedExample.title, step.workedExample.takeaway);
    }
    if (step.quiz) {
      bodyParts.push(step.quiz.prompt);
    }
  }
  if (lesson.howWeKnow) {
    bodyParts.push(
      lesson.howWeKnow.dataLabel,
      lesson.howWeKnow.whatItEstablishes,
      lesson.howWeKnow.analogyLimit ?? ''
    );
  }

  const highText = stripTermTokens(highPriorityParts.join(' ')).toLowerCase();
  const mediumText = stripTermTokens(mediumPriorityParts.join(' ')).toLowerCase();
  const bodyText = stripTermTokens(bodyParts.join(' ')).toLowerCase();

  const scored: { entry: GlossaryEntry; score: number }[] = [];

  for (const entry of Object.values(GLOSSARY)) {
    let score = 0;

    if (explicitIds.has(entry.id)) {
      score += 120;
    }

    // Build candidate matching phrases from term headword + aliases
    const termRoot = entry.term.replace(/\s*\([^)]*\)/g, '').trim();
    const candidates = new Set<string>([
      termRoot,
      ...termRoot.split(/\s*[&/]\s*/).filter((p) => p.length >= 4),
      ...(entry.aliases ?? []),
    ]);

    let matchedHigh = 0;
    let matchedMedium = 0;
    let matchedBody = 0;

    for (const phrase of candidates) {
      if (countPhraseMatch(highText, phrase)) matchedHigh++;
      if (countPhraseMatch(mediumText, phrase)) matchedMedium++;
      if (countPhraseMatch(bodyText, phrase)) matchedBody++;
    }

    if (matchedHigh > 0) score += 42 + Math.min(20, (matchedHigh - 1) * 10);
    if (matchedMedium > 0) score += 26 + Math.min(12, (matchedMedium - 1) * 6);
    if (matchedBody > 0) score += 12 + Math.min(8, (matchedBody - 1) * 4);

    if (score > 0) {
      // Strong same-subject affinity keeps cross-subject noise out unless explicitly central
      if (entry.subjectId === lesson.subjectId) {
        score += 34;
      } else if (!explicitIds.has(entry.id)) {
        score -= matchedHigh > 0 ? 14 : 30;
      }
    }

    if (score >= 22) {
      scored.push({ entry, score });
    }
  }

  scored.sort((a, b) => b.score - a.score || a.entry.term.localeCompare(b.entry.term));

  const selected: GlossaryEntry[] = [];
  const seenIds = new Set<string>();

  for (const item of scored) {
    if (selected.length >= maxTerms) break;
    if (seenIds.has(item.entry.id)) continue;
    seenIds.add(item.entry.id);
    selected.push(item.entry);
  }

  // Ensure every single lesson always presents at least 3 accurate domain key terms
  if (selected.length < 3) {
    const fallbacks = SUBJECT_CORE_FALLBACKS[lesson.subjectId] ?? [];
    for (const id of fallbacks) {
      if (selected.length >= 3) break;
      const entry = GLOSSARY[id];
      if (entry && !seenIds.has(id)) {
        seenIds.add(id);
        selected.push(entry);
      }
    }
  }

  return selected;
}

/** Format a learning objective cleanly without mid-sentence truncation or mismatched headings */
function formatObjectiveAsConcept(objective: string, idx: number): LessonConceptPillar {
  const clean = normalizeMathTypography(objective.trim());
  const indexLabel = String(idx + 1).padStart(2, '0');

  // If objective already uses "Title: explanation" or "Title — explanation"
  const colonMatch = clean.match(/^([^:—–]{4,52})[:—–]\s+(.+)$/);
  if (colonMatch) {
    const h = colonMatch[1].trim();
    const d = ensureTerminalPunctuation(colonMatch[2].trim());
    if (!/\b(?:a|an|the|to|of|in|on|for|with|by|from|into|through|and|or)$/i.test(h)) {
      return {
        indexLabel,
        heading: h,
        description: d,
      };
    }
  }

  // Otherwise render as a clean, complete numbered concept statement with zero mismatch or repetition
  return {
    indexLabel,
    description: ensureTerminalPunctuation(clean),
  };
}

/**
 * Builds two clear, non-redundant, Ivy League-accurate introductory paragraphs explaining
 * the topic's context and foundational principles for any Odyssey lesson.
 */
function buildIntroductionParagraphs(
  lesson: Lesson,
  subject?: SubjectMeta
): [string, string] {
  const unit = subject?.units.find((u) => u.id === lesson.unitId);
  const gz = lesson.steps[0]?.groundZero;
  const formulaStep = lesson.steps.find((s) => Boolean(s.formulaReveal));
  const profStep = lesson.steps.find((s) => Boolean(s.professorNote));
  const cleanSubtitle = stripEditorialLead(lesson.subtitle);

  // ---- Paragraph 1: The Concrete Topic, Real-World Context & Guiding Question ----
  let para1 = '';
  if (gz?.realWorldAnchor) {
    const anchor = ensureTerminalPunctuation(gz.realWorldAnchor);
    if (cleanSubtitle && !overlapsSignificantly(anchor, cleanSubtitle)) {
      para1 = `${anchor} ${ensureTerminalPunctuation(cleanSubtitle)}`;
    } else {
      para1 = anchor;
    }
  } else {
    const p1Sentences: string[] = [];
    if (cleanSubtitle) {
      p1Sentences.push(ensureTerminalPunctuation(cleanSubtitle));
    }
    if (
      lesson.centralQuestion &&
      !overlapsSignificantly(lesson.centralQuestion, cleanSubtitle)
    ) {
      p1Sentences.push(
        `At the center of this investigation is a concrete question: ${ensureTerminalPunctuation(lesson.centralQuestion)}`
      );
    }
    if (
      p1Sentences.join(' ').length < 130 &&
      unit?.summary &&
      !overlapsSignificantly(p1Sentences.join(' '), unit.summary)
    ) {
      p1Sentences.push(ensureTerminalPunctuation(unit.summary));
    }
    para1 = p1Sentences.join(' ');
  }

  // ---- Paragraph 2: The Basics of the Topic & Foundational Mechanism ----
  const p2Sentences: string[] = [];

  if (gz?.basicPrinciple && !overlapsSignificantly(para1, gz.basicPrinciple)) {
    p2Sentences.push(ensureTerminalPunctuation(gz.basicPrinciple));
  } else {
    if (
      lesson.howWeKnow?.whatItEstablishes &&
      !overlapsSignificantly(para1, lesson.howWeKnow.whatItEstablishes)
    ) {
      p2Sentences.push(ensureTerminalPunctuation(lesson.howWeKnow.whatItEstablishes));
    }

    if (
      formulaStep?.formulaReveal?.caption &&
      formulaStep.formulaReveal.caption.trim().length >= 55 &&
      !overlapsSignificantly(para1, formulaStep.formulaReveal.caption) &&
      !overlapsSignificantly(p2Sentences.join(' '), formulaStep.formulaReveal.caption)
    ) {
      p2Sentences.push(ensureTerminalPunctuation(formulaStep.formulaReveal.caption));
    }

    if (
      lesson.observableOutcome &&
      !overlapsSignificantly(para1, lesson.observableOutcome) &&
      !overlapsSignificantly(p2Sentences.join(' '), lesson.observableOutcome)
    ) {
      const outcomeClean = lesson.observableOutcome.trim();
      const startsWithVerb = /^[A-Z][a-z]+\b/.test(outcomeClean);
      const framedOutcome = startsWithVerb
        ? `By working directly with the models and measurements in this lesson, you will build the tools to ${outcomeClean.charAt(0).toLowerCase()}${outcomeClean.slice(1)}`
        : outcomeClean;
      p2Sentences.push(ensureTerminalPunctuation(framedOutcome));
    }
  }

  // Enrich Paragraph 2 with concise formal context if still compact (< 140 chars)
  if (p2Sentences.join(' ').length < 140 && profStep?.professorNote?.body) {
    const firstSentence = profStep.professorNote.body.split(/(?<=[.!?])\s+/)[0] ?? '';
    if (
      firstSentence.length >= 45 &&
      !overlapsSignificantly(para1, firstSentence) &&
      !overlapsSignificantly(p2Sentences.join(' '), firstSentence)
    ) {
      p2Sentences.push(ensureTerminalPunctuation(firstSentence));
    }
  }

  // Final safety guarantee: both paragraphs are always distinct and substantive (>= 90 chars)
  if (para1.trim().length < 90) {
    const unitCtx = unit ? `Within ${unit.title}, ` : '';
    para1 = `${unitCtx}${ensureTerminalPunctuation(lesson.title)} ${para1}`.trim();
  }
  let para2 = p2Sentences.join(' ').trim();
  if (para2.length < 90) {
    const objSentence = lesson.learningObjectives.slice(0, 2).map(ensureTerminalPunctuation).join(' ');
    para2 = `${para2} ${objSentence}`.trim();
  }

  return [normalizeMathTypography(para1), normalizeMathTypography(para2)];
}

/**
 * Builds the detailed Lesson Summary synthesizing every core concept, equation,
 * PhD-level regime of validity, worked takeaway, and key term reference for the lesson.
 */
function buildLessonSummary(
  lesson: Lesson,
  keyTerms: GlossaryEntry[]
): LessonSummaryData {
  const formulaStep = lesson.steps.find((s) => Boolean(s.formulaReveal));
  const profSteps = lesson.steps.filter((s) => Boolean(s.professorNote));
  // Prefer the richest professorNote (typically the theory / formalize step)
  const primaryProfNote = profSteps.sort(
    (a, b) => (b.professorNote?.body.length ?? 0) - (a.professorNote?.body.length ?? 0)
  )[0]?.professorNote;
  const workedStep = lesson.steps.find((s) => Boolean(s.workedExample));
  const howWeKnow =
    lesson.howWeKnow ?? lesson.steps.find((s) => Boolean(s.howWeKnow))?.howWeKnow;

  // 1. Central Resolution
  const resolutionParts: string[] = [];
  if (lesson.observableOutcome) {
    resolutionParts.push(ensureTerminalPunctuation(lesson.observableOutcome));
  } else if (lesson.steps[0]?.groundZero?.basicPrinciple) {
    resolutionParts.push(ensureTerminalPunctuation(lesson.steps[0].groundZero.basicPrinciple));
  }
  if (
    formulaStep?.formulaReveal?.caption &&
    !overlapsSignificantly(resolutionParts.join(' '), formulaStep.formulaReveal.caption)
  ) {
    resolutionParts.push(ensureTerminalPunctuation(formulaStep.formulaReveal.caption));
  }
  if (resolutionParts.length === 0) {
    resolutionParts.push(ensureTerminalPunctuation(stripEditorialLead(lesson.subtitle)));
  }
  const centralResolution = normalizeMathTypography(resolutionParts.join(' '));

  // 2. Detailed Concept Breakdown (synthesizing step insights, worked takeaway & objectives)
  const detailedConcepts: LessonSummaryConcept[] = [];
  const seenFingerprints: string[] = [];

  const pushConcept = (heading: string, explanation: string) => {
    const cleanExp = normalizeMathTypography(ensureTerminalPunctuation(explanation));
    if (cleanExp.length < 24) return;
    if (seenFingerprints.some((fp) => overlapsSignificantly(fp, cleanExp))) return;
    seenFingerprints.push(cleanExp);
    detailedConcepts.push({
      heading: normalizeMathTypography(heading.trim()),
      explanation: cleanExp,
    });
  };

  for (const step of lesson.steps) {
    if (step.insightCallout) {
      pushConcept(step.title, step.insightCallout);
    }
  }

  if (workedStep?.workedExample) {
    pushConcept(
      `Worked Synthesis: ${workedStep.workedExample.title}`,
      workedStep.workedExample.takeaway
    );
  }

  // Ensure every learning objective not already covered is synthesized cleanly
  for (let i = 0; i < lesson.learningObjectives.length; i++) {
    if (detailedConcepts.length >= 5) break;
    const pillar = formatObjectiveAsConcept(lesson.learningObjectives[i], i);
    pushConcept(
      pillar.heading ?? `Core Learning Goal ${detailedConcepts.length + 1}`,
      pillar.description
    );
  }

  // Fallback enrichment if deduplication collapsed overlapping notes below 2 concepts
  if (detailedConcepts.length < 2 && formulaStep?.formulaReveal?.caption) {
    pushConcept('Core Quantitative Relationship', formulaStep.formulaReveal.caption);
  }
  if (detailedConcepts.length < 2 && primaryProfNote?.dimensionalOrEngineeringNote) {
    pushConcept('Boundaries & Regime of Validity', primaryProfNote.dimensionalOrEngineeringNote);
  }
  if (detailedConcepts.length < 2 && lesson.steps[0]?.groundZero?.basicPrinciple) {
    pushConcept('Core Underlying Principle', lesson.steps[0].groundZero.basicPrinciple);
  }

  return {
    centralResolution,
    detailedConcepts,
    coreFormulation: formulaStep?.formulaReveal
      ? {
          equation: normalizeMathTypography(formulaStep.formulaReveal.equation),
          caption: normalizeMathTypography(formulaStep.formulaReveal.caption),
        }
      : undefined,
    formalFormulation: primaryProfNote
      ? {
          title: normalizeMathTypography(primaryProfNote.title),
          formula: primaryProfNote.formula
            ? normalizeMathTypography(primaryProfNote.formula)
            : undefined,
          body: normalizeMathTypography(primaryProfNote.body),
          regimeOfValidity: primaryProfNote.dimensionalOrEngineeringNote
            ? normalizeMathTypography(primaryProfNote.dimensionalOrEngineeringNote)
            : undefined,
        }
      : undefined,
    workedTakeaway: workedStep?.workedExample
      ? {
          title: normalizeMathTypography(workedStep.workedExample.title),
          takeaway: normalizeMathTypography(workedStep.workedExample.takeaway),
        }
      : undefined,
    keyTerms,
    howWeKnow,
  };
}

/**
 * Produces the complete Introduction (2 foundational paragraphs, important concepts,
 * key term explanations) and Detailed Lesson Summary for any of Odyssey's 397 lessons.
 */
export function buildLessonBriefing(
  lesson: Lesson,
  subject?: SubjectMeta
): LessonBriefing {
  const keyTerms = extractLessonKeyTerms(lesson, 6);
  const paragraphs = buildIntroductionParagraphs(lesson, subject);

  const importantConcepts: LessonConceptPillar[] = lesson.learningObjectives
    .slice(0, 4)
    .map((obj, idx) => formatObjectiveAsConcept(obj, idx));

  // Ensure lessons with a single compact learningObjective (e.g., EE labs) still present 3 clear concept pillars
  if (importantConcepts.length < 3) {
    const formulaStep = lesson.steps.find((s) => Boolean(s.formulaReveal));
    const workedStep = lesson.steps.find((s) => Boolean(s.workedExample));
    const profStep = lesson.steps.find((s) => Boolean(s.professorNote));
    const candidates: { heading: string; description: string }[] = [];

    if (formulaStep?.formulaReveal?.caption) {
      candidates.push({
        heading: 'Core Relationship',
        description: ensureTerminalPunctuation(formulaStep.formulaReveal.caption),
      });
    }
    if (lesson.interactionSummary) {
      candidates.push({
        heading: 'Hands-On Investigation',
        description: ensureTerminalPunctuation(lesson.interactionSummary),
      });
    }
    if (workedStep?.workedExample) {
      candidates.push({
        heading: workedStep.workedExample.title,
        description: ensureTerminalPunctuation(workedStep.workedExample.takeaway),
      });
    }
    if (profStep?.professorNote?.title && profStep.professorNote.dimensionalOrEngineeringNote) {
      candidates.push({
        heading: profStep.professorNote.title,
        description: ensureTerminalPunctuation(profStep.professorNote.dimensionalOrEngineeringNote),
      });
    }

    for (const cand of candidates) {
      if (importantConcepts.length >= 3) break;
      if (
        importantConcepts.some((c) => overlapsSignificantly(c.description, cand.description))
      ) {
        continue;
      }
      importantConcepts.push({
        indexLabel: String(importantConcepts.length + 1).padStart(2, '0'),
        heading: normalizeMathTypography(cand.heading),
        description: normalizeMathTypography(cand.description),
      });
    }
  }

  const gz = lesson.steps[0]?.groundZero;
  const prerequisiteSummary =
    lesson.prerequisites && lesson.prerequisites.length > 0
      ? lesson.prerequisites.join(' · ')
      : undefined;

  return {
    introduction: {
      paragraphs,
      importantConcepts,
      keyTerms,
      groundZeroDiagram: gz
        ? {
            diagramId: gz.diagramId,
            caption: normalizeMathTypography(gz.diagramCaption),
          }
        : undefined,
      prerequisiteSummary,
    },
    summary: buildLessonSummary(lesson, keyTerms),
  };
}
