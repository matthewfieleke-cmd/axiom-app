import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeFractionSubdivision,
  computeDataSummary,
  computeFixedPerimeterRectangle,
  computePythagorean,
  gcd,
  getFactorPairs,
  isPrimeNumber,
  lcm,
  mapEarthHistoryToMeterStrip,
  runSpinnerTrials,
  simplifyFraction,
} from './mathCourseSimulations';
import { MATH_COURSE_LESSONS, MATH_COURSE_MODULES } from '../data/mathCourse';
import { ALL_LESSONS, LESSONS_BY_ID } from '../data/lessons';

describe('mathCourseSimulations — pure deterministic math labs', () => {
  it('computes gcd, lcm, and simplified fractions accurately', () => {
    assert.equal(gcd(12, 18), 6);
    assert.equal(lcm(4, 6), 12);
    assert.deepEqual(simplifyFraction(10, 12), { num: 5, den: 6 });
  });

  it('analyzes M2.6 fraction subdivision (1/2 + 1/3 = 5/6) cleanly', () => {
    const bad = analyzeFractionSubdivision(1, 2, 1, 3, 5);
    assert.equal(bad.firstExact, false);
    assert.equal(bad.secondExact, false);
    assert.equal(bad.bothAlign, false);

    const sixths = analyzeFractionSubdivision(1, 2, 1, 3, 6);
    assert.equal(sixths.bothAlign, true);
    assert.equal(sixths.firstParts, 3);
    assert.equal(sixths.secondParts, 2);
    assert.equal(sixths.totalParts, 5);
    assert.deepEqual(sixths.exactSum, { num: 5, den: 6 });
  });

  it('maximizes fixed-perimeter rectangle area at a square (M6.5)', () => {
    const skinny = computeFixedPerimeterRectangle(24, 1);
    const square = computeFixedPerimeterRectangle(24, 6);
    assert.equal(skinny.area, 11);
    assert.equal(square.area, 36);
    assert.equal(square.isSquare, true);
    assert.equal(square.maxArea, 36);
  });

  it('demonstrates mean shifts while median stays locked when dragging one outlier (M7.3)', () => {
    const base = computeDataSummary([10, 12, 14, 16, 18]);
    const skewed = computeDataSummary([10, 12, 14, 16, 48]);
    assert.equal(base.mean, 14);
    assert.equal(base.median, 14);
    assert.equal(skewed.mean, 20);
    assert.equal(skewed.median, 14);
  });

  it('simulates spinner trials reproducibly and converges toward theoretical probability (M7.7)', () => {
    const run = runSpinnerTrials(2, 8, 1000, 42);
    assert.equal(run.theoreticalProb, 0.25);
    assert.equal(run.trials, 1000);
    assert.ok(Math.abs(run.experimentalProb - 0.25) < 0.05);
  });

  it('maps 4.54 billion years of Earth history onto a 1-meter strip (M3.9)', () => {
    const dinos = mapEarthHistoryToMeterStrip(66);
    const humans = mapEarthHistoryToMeterStrip(0.3);
    assert.equal(dinos.yearsPerMm, 4_540_000);
    assert.equal(dinos.distinguishableFromPresentAt1Mm, true);
    assert.equal(humans.distinguishableFromPresentAt1Mm, false);
    assert.ok(1000 - humans.positionMm < 0.1);
  });

  it('computes factor pairs, primes, and Pythagorean triples', () => {
    assert.deepEqual(getFactorPairs(12), [
      [1, 12],
      [2, 6],
      [3, 4],
    ]);
    assert.equal(isPrimeNumber(29), true);
    assert.equal(isPrimeNumber(1), false);
    const tri = computePythagorean(3, 4);
    assert.equal(tri.c, 5);
    assert.equal(tri.a2 + tri.b2, tri.c2);
  });
});

describe('Mathematics Self-Paced Curriculum Graph Integrity', () => {
  it('contains 7 modules and 68 complete lessons registered in ALL_LESSONS', () => {
    assert.equal(MATH_COURSE_MODULES.length, 7);
    assert.equal(MATH_COURSE_LESSONS.length, 68);
    assert.equal(ALL_LESSONS.length, 16 + 68 + 45 + 44 + 48 + 48 + 48 + 40 + 40);

    const seenIds = new Set<string>();
    const seenCodes = new Set<string>();
    for (const lesson of MATH_COURSE_LESSONS) {
      assert.equal(seenIds.has(lesson.id), false, `Duplicate lesson id ${lesson.id}`);
      assert.equal(seenCodes.has(lesson.courseCode!), false, `Duplicate code ${lesson.courseCode}`);
      seenIds.add(lesson.id);
      seenCodes.add(lesson.courseCode!);
      assert.ok(LESSONS_BY_ID[lesson.id], `Missing ${lesson.id} in LESSONS_BY_ID`);
    }
  });

  it('forms a strict acyclic prerequisite DAG where every prerequisite precedes the lesson', () => {
    const indexById = new Map<string, number>();
    MATH_COURSE_LESSONS.forEach((l, i) => indexById.set(l.id, i));

    MATH_COURSE_LESSONS.forEach((lesson, idx) => {
      for (const prereqId of lesson.prerequisiteIds ?? []) {
        const prereqIdx = indexById.get(prereqId);
        assert.notEqual(
          prereqIdx,
          undefined,
          `${lesson.courseCode} references unknown prerequisite ${prereqId}`
        );
        assert.ok(
          prereqIdx! < idx,
          `${lesson.courseCode} prerequisite ${prereqId} must appear earlier in sequence`
        );
      }
    });
  });

  it('every course lesson includes complete metadata, 5 steps, widget, workedExample, goDeeper, and assessment', () => {
    for (const lesson of MATH_COURSE_LESSONS) {
      assert.ok(lesson.courseCode, `${lesson.id} missing courseCode`);
      assert.ok(lesson.centralQuestion && lesson.centralQuestion.length > 10);
      assert.ok(lesson.interactionSummary && lesson.interactionSummary.length > 10);
      assert.ok(lesson.observableOutcome && lesson.observableOutcome.length > 10);
      assert.equal(lesson.steps.length, 5, `${lesson.courseCode} must have 5 steps`);
      assert.equal(lesson.steps[0].phase, 'Try First');
      assert.equal(lesson.steps[1].phase, 'Build & Discover');
      assert.equal(lesson.steps[2].phase, 'Why It Works');
      assert.equal(lesson.steps[3].phase, 'Your Turn');
      assert.equal(lesson.steps[4].phase, 'Apply It');
      assert.ok(lesson.steps[1].widget, `${lesson.courseCode} Build & Discover must have a widget`);
      assert.ok(lesson.steps[2].workedExample, `${lesson.courseCode} Why It Works must have a workedExample`);
      assert.ok(lesson.steps[2].professorNote, `${lesson.courseCode} Why It Works must have Go Deeper`);
      assert.ok(
        lesson.steps[3].mathInput || lesson.steps[3].quiz,
        `${lesson.courseCode} Your Turn must be interactive`
      );
      assert.ok(
        lesson.steps[4].mathInput || lesson.steps[4].quiz,
        `${lesson.courseCode} Apply It must be interactive`
      );
    }
  });
});
