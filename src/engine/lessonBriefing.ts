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
  heading?: string;
  explanation: string;
}

export interface LessonCuriositySpark {
  /** Editorial kicker describing the frontier or edge case */
  kicker: string;
  /** Engaging open question or surprising thought experiment to carry forward */
  question: string;
  /** Plain-English explanation of why this frontier is fascinating */
  explorationNote: string;
  /** Concrete everyday or cross-scale lens for noticing this principle in the world */
  realWorldLens: string;
}

export interface LessonSummaryData {
  /** Crisp single-sentence anchor summarizing the core insight */
  centralResolution: string;
  /** Two warm, readable plain-English paragraphs explaining the underlying principle in words */
  bigIdeaParagraphs: [string, string];
  /** 2–4 clean, readable underlying principles (zero robotic boilerplate labels) */
  detailedConcepts: LessonSummaryConcept[];
  /** Core relationship paired with a clear plain-English verbal explanation */
  coreFormulation?: {
    equation: string;
    caption: string;
    inPlainWords: string;
  };
  /** PhD-level formalization + explicit Assumptions & Regime of Validity */
  formalFormulation?: {
    title: string;
    formula?: string;
    body: string;
    regimeOfValidity?: string;
  };
  /** Worked example practical synthesis */
  workedTakeaway?: {
    title: string;
    takeaway: string;
  };
  /** Curated key terms reference */
  keyTerms: GlossaryEntry[];
  /** Evidence, limits & primary sources when present */
  howWeKnow?: HowWeKnowPanel;
  /** Tailored curiosity-sparking open question & real-world lens */
  curiositySpark: LessonCuriositySpark;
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

/** Clean leading boilerplate prefixes from step titles or worked-example titles */
function stripStepActionPrefix(title: string): string {
  return title
    .replace(
      /^(?:Worked\s+Example|Worked\s+Synthesis|Investigate\s+First|Predict\s+First|Evidence\s*&\s*Scale|Your\s+Turn|Formalize\s*&\s*Test|Hands-On\s+Lab|Lab\s+\d+|Step\s+\d+|Answer)\s*[:·—–-]\s*/i,
      ''
    )
    .trim();
}

/** Detect step titles that are pure UI commands rather than conceptual headings */
function isCommandStepTitle(title: string): boolean {
  return /^(?:Predict\s+Before|Try\s+(?:It|First|This)|Test\s+Your|Check\s+Your|Answer$|Build\s+&\s+Discover|Explore\s+the\s+Controls|Run\s+the\s+)/i.test(
    title.trim()
  );
}

/** Detect syllabus-rubric imperative sentences ("Compute...", "Write...", "Explain using...") */
const RUBRIC_IMPERATIVE_REGEX =
  /^(?:Explain|Compute|Write|Calculate|Identify|Describe|Encode|Predict|Compare|Distinguish|Use|Trace|Interpret|Construct|Access|Confirm|Apply|Evaluate|Determine|Build|Measure|Solve|Analyze|Verify|Demonstrate|Model|Classify|Show|Sketch|Derive|State|Recognize|Select|Choose|Test|Convert|Map|Design|Diagnose|Balance|Estimate|Read|Find|List|Check|Practice|Inspect)\b/;

function isRubricImperative(text: string): boolean {
  return RUBRIC_IMPERATIVE_REGEX.test(text.trim());
}

/** Convert an imperative syllabus outcome into natural reader-centered prose when needed */
function humanizeOutcomeForReader(outcome: string): string {
  const clean = outcome.trim().replace(/[.!?]+$/, '');
  if (!clean) return '';
  if (!isRubricImperative(clean)) {
    return ensureTerminalPunctuation(clean);
  }
  const lowered = clean.charAt(0).toLowerCase() + clean.slice(1);
  return `With this principle in hand, you can ${lowered}.`;
}

/** Ensure a prose sentence ends cleanly with terminal punctuation */
function ensureTerminalPunctuation(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  if (/[.!?…]$/.test(trimmed)) return trimmed;
  return `${trimmed}.`;
}

/** Split prose into clean sentences without breaking decimal numbers or abbreviations */
function splitSentences(text: string): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  return cleaned
    .split(/(?<=[.!?])\s+(?=[A-Z0-9“"‘'(ΔΣΦλμρπ])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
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
  if (/^[a-z0-9]+$/i.test(clean)) {
    const re = new RegExp(`(?<![a-z0-9])${escapeRegex(clean)}(?![a-z0-9])`, 'i');
    return re.test(haystackLower);
  }
  return haystackLower.includes(clean);
}

/** Strip generic meta-labels like "Validity check:" or "Model assumption:" from validity notes */
const GENERIC_VALIDITY_LABELS = new Set([
  'validity check',
  'model assumption',
  'model assumptions',
  'model boundaries',
  'model boundary',
  'regime check',
  'exceptions & scope',
  'numerical caution',
  'physical reality',
  'engineering note',
  'engineering caveat',
  'engineering reality',
  'cosmological note',
  'evolutionary caveat',
  'hardware caveat',
  'security assumption',
  'efficiency note',
  'dimensional check',
  'units & dimensional check',
  'scope & limits',
  'scope note',
  'practical note',
  'practical caveat',
  'statistical caution',
  'biological caveat',
  'chemical caveat',
]);

function parseValidityNote(note?: string): { label?: string; body: string } {
  if (!note) return { body: '' };
  const clean = normalizeMathTypography(note.trim());
  const match = clean.match(/^([^:]{3,52}):\s+(.+)$/);
  if (!match) return { body: clean };
  const rawLabel = match[1].trim();
  const rest = match[2].trim();
  const isGenericMeta =
    GENERIC_VALIDITY_LABELS.has(rawLabel.toLowerCase()) ||
    /\b(?:check|note|caveat|caution|reality|assumption|assumptions|boundary|boundaries|scope|limit|limits|rule|tip|pitfall|trap|warning|reminder|precision|accuracy)$/i.test(
      rawLabel
    );
  if (isGenericMeta) {
    return { body: rest };
  }
  return { label: rawLabel, body: rest };
}

/** Pick the most readable, jargon-light explanatory sentence from a professorNote body */
function extractReadableProseSentence(body?: string, excludeAgainst = ''): string | null {
  if (!body) return null;
  const sentences = splitSentences(body);
  let best: { text: string; score: number } | null = null;
  for (const s of sentences) {
    if (s.length < 55 || s.length > 260) continue;
    if (excludeAgainst && overlapsSignificantly(excludeAgainst, s)) continue;
    // Penalize heavy inline equations / backtick math so Summary stays warm and words-first
    const symbolCount = (s.match(/[=`∂∫Σ∏∀∃∈⊆⟨⟩|]/g) ?? []).length;
    const score = 100 - symbolCount * 14 - Math.abs(145 - s.length) * 0.2;
    if (!best || score > best.score) {
      best = { text: s, score };
    }
  }
  return best && best.score >= 30 ? best.text : null;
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

/** Subject-grounded real-world observation prompts when a lesson has no Ground Zero anchor */
const SUBJECT_OBSERVATION_LENSES: Record<SubjectId, string> = {
  math: 'Next time you see a graph, a headline statistic, or a rate of change in the news, ask what quantity is actually varying and which hidden assumption keeps the relationship proportional.',
  cs: 'Next time an app loads instantly or stalls under heavy data, picture the data structure and step-by-step algorithm working beneath the screen.',
  ce: 'Every tap on your screen ultimately reduces to voltage switches flipping billions of times a second—notice how simple physical rules stack into reliable digital logic.',
  ee: 'Whenever a charger warms up, a dimmer fades smoothly, or a sensor measures the physical world, follow how voltage, current, and stored energy are being shaped.',
  physics: 'Watch everyday motion—a braking car, a boiling kettle, a beam of sunlight through glass—and ask which invisible forces or conserved quantities are quietly running the show.',
  chemistry: 'Look at ordinary materials around you—salt dissolving, metal rusting, ice floating, bread rising—and picture the invisible electrons and molecular attractions driving what you can see.',
  biology: 'Next time you walk past a tree, a patch of moss, or a flock of birds, ask how matter is cycling through that organism and how millions of years of selection shaped its structure.',
  bighistory: 'Look at an everyday object near you—a stone, a metal spoon, a slice of bread—and trace how cosmic, geological, biological, and human histories layered together to put it there.',
};

/**
 * Extracts and ranks the 3–6 most relevant, PhD-accurate glossary terms actually used
 * in a lesson.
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

  const colonMatch = clean.match(/^([^:—–]{4,52})[:—–]\s+(.+)$/);
  if (colonMatch) {
    const h = colonMatch[1].trim();
    const d = ensureTerminalPunctuation(colonMatch[2].trim());
    if (
      !/^(?:Answer|Note|Hint|Goal|Objective)$/i.test(h) &&
      !/\b(?:a|an|the|to|of|in|on|for|with|by|from|into|through|and|or)$/i.test(h)
    ) {
      return {
        indexLabel,
        heading: h,
        description: d,
      };
    }
  }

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

  if (p2Sentences.join(' ').length < 140 && profStep?.professorNote?.body) {
    const firstSentence = splitSentences(profStep.professorNote.body)[0] ?? '';
    if (
      firstSentence.length >= 45 &&
      !overlapsSignificantly(para1, firstSentence) &&
      !overlapsSignificantly(p2Sentences.join(' '), firstSentence)
    ) {
      p2Sentences.push(ensureTerminalPunctuation(firstSentence));
    }
  }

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
 * Builds an engaging, words-first, curiosity-sparking Lesson Summary synthesizing
 * underlying principles in plain language, core equations with verbal translations,
 * PhD-grade regimes of validity, and an open frontier question for every Odyssey lesson.
 */
function buildLessonSummary(
  lesson: Lesson,
  keyTerms: GlossaryEntry[],
  subject?: SubjectMeta
): LessonSummaryData {
  const unit = subject?.units.find((u) => u.id === lesson.unitId);
  const formulaStep = lesson.steps.find((s) => Boolean(s.formulaReveal));
  const profSteps = lesson.steps.filter((s) => Boolean(s.professorNote));
  const primaryProfNote = profSteps.sort(
    (a, b) => (b.professorNote?.body.length ?? 0) - (a.professorNote?.body.length ?? 0)
  )[0]?.professorNote;
  const workedStep = lesson.steps.find((s) => Boolean(s.workedExample));
  const howWeKnow =
    lesson.howWeKnow ?? lesson.steps.find((s) => Boolean(s.howWeKnow))?.howWeKnow;
  const gz = lesson.steps[0]?.groundZero;
  const insightSteps = lesson.steps.filter(
    (s) => Boolean(s.insightCallout && s.insightCallout.trim().length >= 35)
  );
  const cleanSubtitle = stripEditorialLead(lesson.subtitle);

  // ---- 1. Plain-Words Narrative ("The Big Idea in Plain Words") — cohesive, zero rubric-speak ----
  const p1Parts: string[] = [];
  const pushUniqueTo = (bucket: string[], candidate?: string, against = '') => {
    if (!candidate) return false;
    const clean = ensureTerminalPunctuation(candidate);
    if (clean.length < 36) return false;
    if (isRubricImperative(clean)) return false;
    const existing = `${bucket.join(' ')} ${against}`.trim();
    if (existing && overlapsSignificantly(existing, clean)) return false;
    bucket.push(clean);
    return true;
  };

  // Lead Paragraph 1 with the broadest, clearest conceptual framing (so Underlying Principles stays fresh!)
  if (gz?.basicPrinciple) {
    pushUniqueTo(p1Parts, gz.basicPrinciple);
  } else if (howWeKnow?.whatItEstablishes) {
    pushUniqueTo(p1Parts, howWeKnow.whatItEstablishes);
  } else {
    const leadProf = extractReadableProseSentence(primaryProfNote?.body);
    if (leadProf) {
      pushUniqueTo(p1Parts, leadProf);
    }
    if (p1Parts.join(' ').length < 120 && cleanSubtitle) {
      pushUniqueTo(p1Parts, cleanSubtitle);
    }
  }

  if (p1Parts.join(' ').length < 110 && cleanSubtitle) {
    pushUniqueTo(p1Parts, cleanSubtitle);
  }
  if (p1Parts.join(' ').length < 100 && workedStep?.workedExample?.takeaway) {
    pushUniqueTo(p1Parts, workedStep.workedExample.takeaway);
  }
  if (p1Parts.join(' ').length < 100 && insightSteps[0]?.insightCallout) {
    pushUniqueTo(p1Parts, insightSteps[0].insightCallout);
  }
  if (p1Parts.join(' ').length < 90 && lesson.observableOutcome) {
    const humanized = humanizeOutcomeForReader(lesson.observableOutcome);
    if (!overlapsSignificantly(p1Parts.join(' '), humanized)) {
      p1Parts.push(humanized);
    }
  }
  if (p1Parts.length === 0) {
    p1Parts.push(ensureTerminalPunctuation(cleanSubtitle || lesson.title));
  }
  const bigIdeaPara1 = normalizeMathTypography(p1Parts.join(' '));

  // Paragraph 2: Why the principle holds together & how to apply it cleanly
  const p2Parts: string[] = [];
  const secondProfSentence = extractReadableProseSentence(
    primaryProfNote?.body,
    bigIdeaPara1
  );
  if (secondProfSentence) {
    pushUniqueTo(p2Parts, secondProfSentence, bigIdeaPara1);
  }
  if (p2Parts.join(' ').length < 150 && lesson.observableOutcome) {
    const humanized = humanizeOutcomeForReader(lesson.observableOutcome);
    if (
      !overlapsSignificantly(bigIdeaPara1, humanized) &&
      !overlapsSignificantly(p2Parts.join(' '), humanized)
    ) {
      p2Parts.push(humanized);
    }
  }
  if (p2Parts.join(' ').length < 130 && workedStep?.workedExample?.takeaway) {
    pushUniqueTo(p2Parts, workedStep.workedExample.takeaway, bigIdeaPara1);
  }
  if (p2Parts.join(' ').length < 120 && unit?.summary) {
    pushUniqueTo(p2Parts, unit.summary, bigIdeaPara1);
  }
  if (p2Parts.join(' ').length < 100 && insightSteps[0]?.insightCallout) {
    pushUniqueTo(p2Parts, insightSteps[0].insightCallout, bigIdeaPara1);
  }
  if (p2Parts.length === 0) {
    p2Parts.push(
      `Seeing the mechanism behind ${lesson.title.replace(/[?]+$/, '')} lets you reason from first principles rather than memorizing isolated cases.`
    );
  }
  const bigIdeaPara2 = normalizeMathTypography(p2Parts.join(' '));
  const bigIdeaAll = `${bigIdeaPara1} ${bigIdeaPara2}`;

  // Crisp 1-2 sentence centralResolution (never raw rubric imperative)
  const p1Sents = splitSentences(bigIdeaPara1);
  const centralResolution = normalizeMathTypography(
    p1Sents.length >= 2 && p1Sents[0].length < 55
      ? `${p1Sents[0]} ${p1Sents[1]}`
      : p1Sents[0] ?? bigIdeaPara1
  );

  // ---- 2. Underlying Principles You Now Understand (Fresh, zero verbatim repeats of Big Idea) ----
  const detailedConcepts: LessonSummaryConcept[] = [];
  const seenFingerprints: string[] = [];

  const pushConcept = (
    heading: string | undefined,
    explanation: string,
    allowBigIdeaOverlap = false
  ) => {
    const cleanExp = normalizeMathTypography(ensureTerminalPunctuation(explanation));
    if (cleanExp.length < 32) return;
    if (!allowBigIdeaOverlap && overlapsSignificantly(bigIdeaAll, cleanExp)) return;
    if (seenFingerprints.some((fp) => overlapsSignificantly(fp, cleanExp))) return;
    seenFingerprints.push(cleanExp);
    const cleanedHeading = heading ? normalizeMathTypography(stripStepActionPrefix(heading)) : undefined;
    const validHeading =
      cleanedHeading &&
      cleanedHeading.length >= 4 &&
      cleanedHeading.length <= 76 &&
      !isCommandStepTitle(cleanedHeading) &&
      !/^(?:Answer|Core Learning Goal\s*\d*)$/i.test(cleanedHeading) &&
      !cleanExp.toLowerCase().startsWith(cleanedHeading.toLowerCase())
        ? cleanedHeading
        : undefined;
    detailedConcepts.push({
      heading: validHeading,
      explanation: cleanExp,
    });
  };

  for (const step of insightSteps) {
    if (detailedConcepts.length >= 4) break;
    pushConcept(step.title, step.insightCallout!);
  }

  if (workedStep?.workedExample && detailedConcepts.length < 4) {
    pushConcept(workedStep.workedExample.title, workedStep.workedExample.takeaway);
  }

  // Pull distinct learning objectives as crisp readable principles
  for (let i = 0; i < lesson.learningObjectives.length; i++) {
    if (detailedConcepts.length >= 4) break;
    const pillar = formatObjectiveAsConcept(lesson.learningObjectives[i], i);
    const friendlyText = isRubricImperative(pillar.description)
      ? humanizeOutcomeForReader(pillar.description)
      : pillar.description;
    pushConcept(pillar.heading, friendlyText);
  }

  if (formulaStep?.formulaReveal?.caption && detailedConcepts.length < 3) {
    const cap = formulaStep.formulaReveal.caption.trim();
    if (cap.length >= 48) {
      pushConcept('The Governing Relationship', cap);
    }
  }

  // Safety pass: guarantee at least 2 distinct concepts even on ultra-compact lessons
  if (detailedConcepts.length < 2) {
    for (const step of insightSteps) {
      if (detailedConcepts.length >= 2) break;
      pushConcept(step.title, step.insightCallout!, true);
    }
  }
  if (detailedConcepts.length < 2 && workedStep?.workedExample) {
    pushConcept(workedStep.workedExample.title, workedStep.workedExample.takeaway, true);
  }
  if (detailedConcepts.length < 2 && primaryProfNote?.dimensionalOrEngineeringNote) {
    const parsed = parseValidityNote(primaryProfNote.dimensionalOrEngineeringNote);
    pushConcept(parsed.label ?? 'Where the Model Reaches Its Edge', parsed.body, true);
  }
  if (detailedConcepts.length < 2 && gz?.basicPrinciple) {
    pushConcept('Core Principle', gz.basicPrinciple, true);
  }

  // ---- 3. Core Relationship in Plain Words + Symbols ----
  let coreFormulation: LessonSummaryData['coreFormulation'];
  if (formulaStep?.formulaReveal) {
    const rawCap = normalizeMathTypography(formulaStep.formulaReveal.caption.trim());
    let inPlainWords = ensureTerminalPunctuation(rawCap);
    // If caption is a terse noun phrase (< 65 chars), enrich with a plain-English explanation
    if (rawCap.length < 65) {
      const enrichCandidate =
        workedStep?.workedExample?.takeaway &&
        !overlapsSignificantly(rawCap, workedStep.workedExample.takeaway)
          ? workedStep.workedExample.takeaway
          : p1Sents[0];
      if (enrichCandidate && !overlapsSignificantly(rawCap, enrichCandidate)) {
        inPlainWords = `${ensureTerminalPunctuation(rawCap)} ${ensureTerminalPunctuation(enrichCandidate)}`;
      }
    }
    coreFormulation = {
      equation: normalizeMathTypography(formulaStep.formulaReveal.equation),
      caption: rawCap,
      inPlainWords: normalizeMathTypography(inPlainWords),
    };
  }

  // ---- 4. Tailored Curiosity Spark ("Where Curiosity Leads Next") — 100% natural editorial prose ----
  const parsedValidity = parseValidityNote(primaryProfNote?.dimensionalOrEngineeringNote);
  const firstConn = lesson.connections[0];

  let kicker = 'An Open Thread to Follow';
  let question = '';
  let explorationNote = '';

  if (howWeKnow?.whatRemainsUncertain && howWeKnow.whatRemainsUncertain.trim().length >= 30) {
    kicker = 'An Active Frontier in Research';
    question =
      lesson.subjectId === 'biology'
        ? 'What are biologists still working to uncover in this area?'
        : lesson.subjectId === 'bighistory'
          ? 'What are scientists and historians still investigating beyond this evidence?'
          : 'What open questions remain at the frontier of this topic?';
    explorationNote = normalizeMathTypography(ensureTerminalPunctuation(howWeKnow.whatRemainsUncertain));
  } else if (parsedValidity.body.length >= 35) {
    kicker = parsedValidity.label
      ? `Beyond the Classroom Model · ${parsedValidity.label}`
      : 'Beyond the Idealized Model';
    question = parsedValidity.label
      ? `What happens when real-world conditions bring ${parsedValidity.label} into play?`
      : 'Where does this clean model reach its edge—and what richer behavior takes over?';
    explorationNote = normalizeMathTypography(ensureTerminalPunctuation(parsedValidity.body));
  } else if (firstConn) {
    kicker = `Cross-Scale Surprise · ${firstConn.targetConcept}`;
    question = `Why does this exact pattern reappear inside ${firstConn.targetConcept}?`;
    explorationNote = normalizeMathTypography(ensureTerminalPunctuation(firstConn.explanation));
  } else {
    question = 'What happens when you stretch one assumption of this system to extreme scales?';
    explorationNote =
      'Every scientific model shines inside a clear regime—testing where it bends is how researchers discover the next deeper law.';
  }

  // Real-world observation lens — NEVER verbatim-duplicate Cross-Disciplinary Connections right below it!
  let realWorldLens = '';
  if (gz?.realWorldAnchor && !overlapsSignificantly(bigIdeaAll, gz.realWorldAnchor)) {
    realWorldLens = normalizeMathTypography(ensureTerminalPunctuation(gz.realWorldAnchor));
  } else if (
    howWeKnow?.analogyLimit &&
    !overlapsSignificantly(explorationNote, howWeKnow.analogyLimit)
  ) {
    realWorldLens = normalizeMathTypography(ensureTerminalPunctuation(howWeKnow.analogyLimit));
  } else {
    realWorldLens = SUBJECT_OBSERVATION_LENSES[lesson.subjectId];
  }

  return {
    centralResolution,
    bigIdeaParagraphs: [bigIdeaPara1, bigIdeaPara2],
    detailedConcepts,
    coreFormulation,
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
    curiositySpark: {
      kicker,
      question: normalizeMathTypography(question),
      explorationNote,
      realWorldLens,
    },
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
    summary: buildLessonSummary(lesson, keyTerms, subject),
  };
}
