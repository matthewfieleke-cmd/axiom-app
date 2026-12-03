import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_LESSONS, getLessonById } from '../data/lessons';
import { ALL_SCHOLARLY_ENRICHMENTS, normalizeMathTypography } from '../data/scholarlyEnrichment';
import { getGlossaryEntry, parseGlossaryTokens } from './glossaryParser';

function stripCodeBlocks(text: string): string {
  return text.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`]+`/g, ' ');
}

test('Odyssey contains all 397 lessons with unique IDs and complete scholarly coverage', () => {
  assert.equal(ALL_LESSONS.length, 397);
  const ids = new Set(ALL_LESSONS.map((l) => l.id));
  assert.equal(ids.size, 397);
  assert.equal(Object.keys(ALL_SCHOLARLY_ENRICHMENTS).length, 301);
});

test('Every one of the 397 lessons has a PhD-grade Seminar Note, validity note, worked example, and formula reveal', () => {
  const missingProfNote: string[] = [];
  const shortProfBody: string[] = [];
  const missingValidity: string[] = [];
  const missingWorkedExample: string[] = [];
  const missingFormulaReveal: string[] = [];
  const duplicateFormulas: string[] = [];

  for (const lesson of ALL_LESSONS) {
    const profSteps = lesson.steps.filter((s) => Boolean(s.professorNote));
    if (profSteps.length === 0) {
      missingProfNote.push(lesson.id);
    } else {
      const hasDeepBody = profSteps.some((s) => (s.professorNote?.body.trim().length ?? 0) >= 160);
      if (!hasDeepBody) {
        shortProfBody.push(`${lesson.id} (${Math.max(...profSteps.map((s) => s.professorNote?.body.trim().length ?? 0))})`);
      }
      const hasValidity = profSteps.some(
        (s) => (s.professorNote?.dimensionalOrEngineeringNote?.trim().length ?? 0) >= 25
      );
      if (!hasValidity) {
        missingValidity.push(lesson.id);
      }
    }

    const hasWorkedExample = lesson.steps.some(
      (s) => Boolean(s.workedExample) && (s.workedExample?.steps.length ?? 0) >= 2
    );
    if (!hasWorkedExample) {
      missingWorkedExample.push(lesson.id);
    }

    const hasFormulaReveal = lesson.steps.some(
      (s) => Boolean(s.formulaReveal?.equation?.trim())
    );
    if (!hasFormulaReveal) {
      missingFormulaReveal.push(lesson.id);
    }

    for (const step of lesson.steps) {
      if (
        step.formulaReveal?.equation &&
        step.professorNote?.formula &&
        step.formulaReveal.equation.trim() === step.professorNote.formula.trim()
      ) {
        duplicateFormulas.push(`${lesson.id}:${step.id}`);
      }
    }
  }

  assert.deepEqual(missingProfNote, [], `Missing professorNote: ${missingProfNote.join(', ')}`);
  assert.deepEqual(shortProfBody, [], `Short professorNote body (<160 chars): ${shortProfBody.join(', ')}`);
  assert.deepEqual(missingValidity, [], `Missing validity/engineering note: ${missingValidity.join(', ')}`);
  assert.deepEqual(missingWorkedExample, [], `Missing workedExample: ${missingWorkedExample.join(', ')}`);
  assert.deepEqual(missingFormulaReveal, [], `Missing formulaReveal: ${missingFormulaReveal.join(', ')}`);
  assert.deepEqual(duplicateFormulas, [], `Duplicate formulaReveal & professorNote.formula: ${duplicateFormulas.join(', ')}`);
});

test('All quiz feedbacks across all 397 lessons are substantive (>= 30 chars)', () => {
  const terse: string[] = [];
  for (const lesson of ALL_LESSONS) {
    for (const step of lesson.steps) {
      if (!step.quiz) continue;
      for (const opt of step.quiz.options) {
        if (opt.feedback.trim().length < 30) {
          terse.push(`${lesson.id}:${step.id}:${opt.id} (${opt.feedback.trim().length})`);
        }
      }
    }
  }
  assert.deepEqual(terse, [], `Terse quiz feedback found: ${terse.join(', ')}`);
});

test('Zero broken glossary tokens and zero raw ungrouped ASCII arrows or powers outside code blocks', () => {
  const brokenTerms: string[] = [];
  const rawAsciiIssues: string[] = [];

  const checkText = (ctx: string, raw?: string) => {
    if (!raw) return;
    const segments = parseGlossaryTokens(raw);
    for (const seg of segments) {
      if (seg.type === 'term' && !getGlossaryEntry(seg.id)) {
        brokenTerms.push(`${ctx} -> ${seg.id}`);
      }
    }
    const stripped = stripCodeBlocks(raw);
    if (/\s->\s/.test(stripped)) {
      rawAsciiIssues.push(`${ctx} contains ASCII ' -> '`);
    }
    if (/\be\^\([^)]+\)/.test(stripped)) {
      rawAsciiIssues.push(`${ctx} contains raw e^(...)`);
    }
    if (/(?:^|[^\w])(?:2|10)\^(?:[A-Z]|-?\d|\([^)]+\))/.test(stripped)) {
      rawAsciiIssues.push(`${ctx} contains raw ASCII power: ${stripped.slice(0, 80)}`);
    }
  };

  for (const lesson of ALL_LESSONS) {
    checkText(`${lesson.id}:title`, lesson.title);
    checkText(`${lesson.id}:subtitle`, lesson.subtitle);
    for (const step of lesson.steps) {
      checkText(`${lesson.id}:${step.id}:title`, step.title);
      checkText(`${lesson.id}:${step.id}:prompt`, step.prompt);
      checkText(`${lesson.id}:${step.id}:insight`, step.insightCallout);
      checkText(`${lesson.id}:${step.id}:formula`, step.formulaReveal?.equation);
      checkText(`${lesson.id}:${step.id}:formulaCaption`, step.formulaReveal?.caption);
      checkText(`${lesson.id}:${step.id}:profFormula`, step.professorNote?.formula);
      checkText(`${lesson.id}:${step.id}:profBody`, step.professorNote?.body);
      checkText(`${lesson.id}:${step.id}:profValidity`, step.professorNote?.dimensionalOrEngineeringNote);
      if (step.workedExample) {
        checkText(`${lesson.id}:${step.id}:weTitle`, step.workedExample.title);
        checkText(`${lesson.id}:${step.id}:weProblem`, step.workedExample.problem);
        checkText(`${lesson.id}:${step.id}:weTakeaway`, step.workedExample.takeaway);
        step.workedExample.steps.forEach((ws, i) => {
          checkText(`${lesson.id}:${step.id}:weStep${i}:expr`, ws.expression);
          checkText(`${lesson.id}:${step.id}:weStep${i}:expl`, ws.explanation);
        });
      }
    }
  }

  assert.deepEqual(brokenTerms, [], `Broken glossary IDs: ${brokenTerms.slice(0, 10).join(', ')}`);
  assert.deepEqual(rawAsciiIssues, [], `Raw ASCII math issues: ${rawAsciiIssues.slice(0, 10).join('; ')}`);
});

test('normalizeMathTypography preserves inline and fenced code while upgrading math prose', () => {
  const input = 'Use 2^N states and e^(-t/τ) -> 0, but keep `a -> b` and:\n```python\nx = 2^3\n# a -> b\n```';
  const out = normalizeMathTypography(input);
  assert.ok(out.includes('2ᴺ'), `Expected 2ᴺ in: ${out}`);
  assert.ok(out.includes('exp(-t/τ) → 0'), `Expected exp(-t/τ) → 0 in: ${out}`);
  assert.ok(out.includes('`a -> b`'), `Inline code should stay unchanged: ${out}`);
  assert.ok(out.includes('x = 2^3\n# a -> b'), `Fenced code should stay unchanged: ${out}`);
});

test('Key scientific accuracy fixes remain intact across flagship, explorer, and course lessons', () => {
  // 1. Big History Stars: BBN vs Recombination + Ni-62 vs Fe-56
  const bh = JSON.stringify(getLessonById('bighistory-stars'));
  assert.ok(bh.includes('380,000'), 'Big History Stars should distinguish Recombination (~380,000 yr)');
  assert.ok(bh.includes('Nickel-62') || bh.includes('⁶²Ni'), 'Big History Stars should note Ni-62 highest binding energy per nucleon');

  // 2. Bio Code of Life: canonical HBB GAG -> GUG, diploid ~6.2 billion bp
  const bio = JSON.stringify(getLessonById('bio-code-of-life'));
  assert.ok(bio.includes('GAG') && bio.includes('GUG'), 'Bio Code of Life should use canonical HBB GAG → GUG sickle-cell codon');
  assert.ok(bio.includes('6.2 billion'), 'Bio Code of Life should cite diploid ~6.2 billion bp');

  // 3. EE Ohm's Law: 0.011 mm/s drift velocity (not 0.009)
  const ee = JSON.stringify(getLessonById('ee-ohms-law'));
  assert.ok(ee.includes('0.011'), 'EE Ohm’s Law should report 0.011 mm/s copper drift velocity');
  assert.ok(!ee.includes('0.009 mm/s'), 'EE Ohm’s Law should no longer contain 0.009 mm/s error');

  // 4. Explorer Cosmic Calendar: ~11:49 PM / ~11.4 minutes and age-neutral
  const cc = JSON.stringify(getLessonById('exp-bighistory-cosmic-calendar'));
  assert.ok(cc.includes('11:49 PM'), 'Cosmic Calendar should place 300,000-yr Homo sapiens at ~11:49 PM');
  assert.ok(!cc.includes('13–14 years old'), 'Cosmic Calendar must be age-neutral');

  // 5. Chem Bonding: Fajans / van Arkel-Ketelaar resolution of H-F vs ΔEN > 1.7
  const chem = JSON.stringify(getLessonById('chem-bonding'));
  assert.ok(chem.includes('Fajans') || chem.includes('van Arkel'), 'Chem Bonding should include Fajans / van Arkel-Ketelaar nuance');

  // 6. Physics Orbit: 92.4 min mean-Earth-radius ISS period and vis-viva
  const phys = JSON.stringify(getLessonById('physics-orbit'));
  assert.ok(phys.includes('92.4') && phys.includes('vis-viva'), 'Physics Orbit should include 92.4 min ISS period and vis-viva equation');

  // 7. Chemistry 4.4 (exact 2019 SI N_A) and 6.6 (K_w temperature dependence, pH 6.14 at 100°C)
  const c44 = JSON.stringify(getLessonById('chem-c-4-4'));
  assert.ok(c44.includes('6.02214076'), 'chem-c-4-4 should cite exact 2019 SI Avogadro constant');
  const c66 = JSON.stringify(getLessonById('chem-c-6-6'));
  assert.ok(c66.includes('6.14'), 'chem-c-6-6 should cite neutral water pH = 6.14 at 100 °C');
});
