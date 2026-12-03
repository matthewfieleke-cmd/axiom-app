import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_LESSONS, getLessonById } from '../data/lessons';
import { getSubjectById } from '../data/subjects';
import { buildLessonBriefing, extractLessonKeyTerms } from './lessonBriefing';
import {
  buildLessonStages,
  computeStageProgressPercent,
  getInitialStageIndex,
  getStepIndexForStage,
  isStageReachable,
} from './lessonFlow';
import { GLOSSARY } from './glossaryParser';

test('Merged scientific glossary contains >= 170 accurate definitions with zero short or empty entries', () => {
  const entries = Object.values(GLOSSARY);
  assert.ok(entries.length >= 170, `Expected >= 170 glossary entries, got ${entries.length}`);

  for (const entry of entries) {
    assert.ok(entry.term.trim().length >= 2, `Empty term for ${entry.id}`);
    assert.ok(
      entry.definition.trim().length >= 40,
      `Terse definition (<40 chars) for ${entry.id}: "${entry.definition}"`
    );
  }
  // Verify Cosmic Calendar accuracy fix
  assert.ok(
    GLOSSARY['homo-sapiens'].definition.includes('11.4 minutes'),
    'homo-sapiens glossary definition must reflect accurate 11.4 minutes before midnight'
  );
});

test('Every one of the 397 lessons builds a complete Introduction (2 paragraphs + concepts + 3-6 key terms) and readable Curiosity-Driven Summary with zero broken links', () => {
  assert.equal(ALL_LESSONS.length, 397);
  const allLessonIds = new Set(ALL_LESSONS.map((l) => l.id));
  const failures: string[] = [];

  for (const lesson of ALL_LESSONS) {
    const subject = getSubjectById(lesson.subjectId);
    const briefing = buildLessonBriefing(lesson, subject);
    const { introduction, summary } = briefing;

    if (!lesson.centralQuestion || lesson.centralQuestion.trim().length < 20) {
      failures.push(`${lesson.id}: missing centralQuestion`);
    }
    for (const conn of lesson.connections) {
      if (conn.targetLessonId && !allLessonIds.has(conn.targetLessonId)) {
        failures.push(`${lesson.id}: broken connection targetLessonId "${conn.targetLessonId}"`);
      }
    }
    if (/\s->\s/.test(lesson.observableOutcome ?? '') || /\s->\s/.test(lesson.centralQuestion ?? '')) {
      failures.push(`${lesson.id}: unnormalized ASCII arrow in lesson metadata`);
    }
    for (const step of lesson.steps) {
      if (step.workedExample && /^Worked\s+Example\s*[:·—–-]/i.test(step.workedExample.title)) {
        failures.push(`${lesson.id}: double Worked Example prefix "${step.workedExample.title}"`);
      }
    }

    if (introduction.paragraphs.length !== 2) {
      failures.push(`${lesson.id}: expected 2 intro paragraphs, got ${introduction.paragraphs.length}`);
    }
    if (introduction.paragraphs[0].trim().length < 75) {
      failures.push(`${lesson.id}: intro paragraph 1 too short (${introduction.paragraphs[0].length})`);
    }
    if (introduction.paragraphs[1].trim().length < 75) {
      failures.push(`${lesson.id}: intro paragraph 2 too short (${introduction.paragraphs[1].length})`);
    }
    if (introduction.paragraphs[0].trim() === introduction.paragraphs[1].trim()) {
      failures.push(`${lesson.id}: intro paragraphs 1 and 2 are identical`);
    }
    if (introduction.importantConcepts.length < 2) {
      failures.push(`${lesson.id}: fewer than 2 important concepts`);
    }
    if (introduction.keyTerms.length < 3 || introduction.keyTerms.length > 6) {
      failures.push(`${lesson.id}: expected 3-6 key terms, got ${introduction.keyTerms.length}`);
    }
    if (summary.centralResolution.trim().length < 35) {
      failures.push(`${lesson.id}: summary centralResolution too short`);
    }
    if (summary.bigIdeaParagraphs.length !== 2) {
      failures.push(`${lesson.id}: summary must have 2 bigIdeaParagraphs`);
    }
    if (summary.bigIdeaParagraphs[0].trim().length < 60 || summary.bigIdeaParagraphs[1].trim().length < 55) {
      failures.push(`${lesson.id}: summary bigIdeaParagraphs too terse (${summary.bigIdeaParagraphs[0].length}, ${summary.bigIdeaParagraphs[1].length})`);
    }
    if (/^(?:Compute|Calculate|Write|Encode and decode|Explain using)\b/.test(summary.bigIdeaParagraphs[0])) {
      failures.push(`${lesson.id}: summary opens with dry rubric imperative "${summary.bigIdeaParagraphs[0].slice(0, 60)}"`);
    }
    if (summary.detailedConcepts.length < 2) {
      failures.push(`${lesson.id}: summary has fewer than 2 detailed concepts`);
    }
    for (const sc of summary.detailedConcepts) {
      if (sc.heading && (/Core Learning Goal|Worked Synthesis:|Worked Example:|^Answer$|^Predict Before/i.test(sc.heading))) {
        failures.push(`${lesson.id}: robotic summary heading "${sc.heading}"`);
      }
    }
    if (!summary.coreFormulation?.equation || summary.coreFormulation.inPlainWords.length < 40) {
      failures.push(`${lesson.id}: summary missing coreFormulation or plain-words explanation`);
    }
    if (!summary.formalFormulation?.body || summary.formalFormulation.body.length < 150) {
      failures.push(`${lesson.id}: summary missing PhD-grade formalFormulation`);
    }
    if (
      summary.curiositySpark.question.trim().length < 25 ||
      summary.curiositySpark.explorationNote.trim().length < 45 ||
      summary.curiositySpark.realWorldLens.trim().length < 40
    ) {
      failures.push(`${lesson.id}: incomplete curiositySpark on summary`);
    }
    for (const c of introduction.importantConcepts) {
      if (c.heading) {
        if (/\b(?:a|an|the|to|of|in|on|for|with|by|from|into|through|and|or)$/i.test(c.heading)) {
          failures.push(`${lesson.id}: dangling concept heading "${c.heading}"`);
        }
        if (c.description.toLowerCase().startsWith(c.heading.toLowerCase())) {
          failures.push(`${lesson.id}: concept heading verbatim-duplicates description "${c.heading}"`);
        }
      }
    }
  }

  assert.deepEqual(failures, [], `Lesson briefing quality failures:\n${failures.slice(0, 15).join('\n')}`);
});

test('Key term extraction matches domain-specific concepts accurately across subjects', () => {
  const bioSpoon = getLessonById('bio-c-2-2')!;
  const bioTerms = extractLessonKeyTerms(bioSpoon).map((t) => t.id);
  assert.ok(
    bioTerms.includes('photosynthesis-respiration') && bioTerms.includes('ecology-decomposers'),
    `Expected photosynthesis & decomposer terms for bio-c-2-2, got: ${bioTerms.join(', ')}`
  );

  const mathDeriv = getLessonById('math-derivative')!;
  const derivTerms = extractLessonKeyTerms(mathDeriv).map((t) => t.id);
  assert.ok(
    derivTerms.includes('derivative') && derivTerms.includes('tangent-line'),
    `Expected derivative & tangent-line for math-derivative, got: ${derivTerms.join(', ')}`
  );

  const eeOhm = getLessonById('ee-ohms-law')!;
  const eeTerms = extractLessonKeyTerms(eeOhm).map((t) => t.id);
  assert.ok(
    eeTerms.includes('ohms-law') && eeTerms.includes('voltage') && eeTerms.includes('current'),
    `Expected voltage/current/ohms-law for ee-ohms-law, got: ${eeTerms.join(', ')}`
  );
});

test('Brilliant-style lessonFlow folds Ground Zero into Intro without duplication and appends Summary cleanly', () => {
  // 1. Flagship lesson with Ground Zero at Step 0
  const deriv = getLessonById('math-derivative')!;
  const derivStages = buildLessonStages(deriv);
  assert.equal(derivStages[0].kind, 'intro');
  assert.equal(derivStages[0].foldedGroundZeroStepIndex, 0);
  // First step stage should start at stepIndex 1 (Curiosity Hook), skipping duplicate Ground Zero
  assert.equal(derivStages[1].kind, 'step');
  if (derivStages[1].kind === 'step') {
    assert.equal(derivStages[1].stepIndex, 1);
  }
  assert.equal(derivStages[derivStages.length - 1].kind, 'summary');
  // Total stages = intro (folding step 0) + (steps.length - 1) + summary = steps.length + 1
  assert.equal(derivStages.length, deriv.steps.length + 1);

  // 2. Course lesson without Ground Zero
  const bioSpoon = getLessonById('bio-c-2-2')!;
  const bioStages = buildLessonStages(bioSpoon);
  assert.equal(bioStages[0].kind, 'intro');
  assert.equal(bioStages[0].foldedGroundZeroStepIndex, undefined);
  assert.equal(bioStages[1].kind, 'step');
  if (bioStages[1].kind === 'step') {
    assert.equal(bioStages[1].stepIndex, 0);
  }
  assert.equal(bioStages[bioStages.length - 1].kind, 'summary');
  assert.equal(bioStages.length, bioSpoon.steps.length + 2);

  // 3. Resume mapping & stage reachability
  assert.equal(getInitialStageIndex(bioStages, undefined), 0);
  assert.equal(
    getInitialStageIndex(bioStages, {
      completed: false,
      highestStepIndex: 2,
      currentStepIndex: 2,
      firstTryCorrect: 0,
      totalQuestions: 1,
    }),
    3 // stage 0 = intro, stage 1 = step 0, stage 2 = step 1, stage 3 = step 2
  );
  assert.equal(getStepIndexForStage(bioStages[0], bioSpoon.steps.length), 0);
  assert.equal(getStepIndexForStage(bioStages[bioStages.length - 1], bioSpoon.steps.length), bioSpoon.steps.length - 1);
  assert.equal(
    isStageReachable({
      targetStageIndex: 4,
      activeStageIndex: 1,
      highestUnlockedStageIndex: 1,
      seminarMode: false,
      lessonCompleted: false,
    }),
    false
  );
  assert.equal(
    isStageReachable({
      targetStageIndex: 4,
      activeStageIndex: 1,
      highestUnlockedStageIndex: 1,
      seminarMode: true,
      lessonCompleted: false,
    }),
    true
  );
  assert.equal(computeStageProgressPercent(bioStages.length - 1, bioStages.length, true), 100);
});
