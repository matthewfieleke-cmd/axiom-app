import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIG_HISTORY_TIMELINE_EVENTS,
  CAPSTONE_OBJECTS,
  STONE_STEP_EVIDENCE_ITEMS,
  STONE_STEP_HOTSPOTS,
  TIMELINE_BANDS,
  computeTimelinePosition,
  evaluateCapstoneHistory,
  evaluateStoneStepConclusion,
  evaluateTimelinePlacement,
  formatYearsAgo,
} from './bigHistoryEngine';
import {
  BIGHISTORY_COURSE_BY_ID,
  BIGHISTORY_COURSE_LESSONS,
  BIGHISTORY_COURSE_MODULES,
} from '../data/bigHistoryCourse';
import { ALL_LESSONS } from '../data/lessons';

test('Zoomable timeline spans 6 bands from 13.8 Gyr down to 100 yr with valid linear and log projections', () => {
  assert.equal(TIMELINE_BANDS.length, 6);
  assert.equal(TIMELINE_BANDS[0].maxYearsAgo, 13_800_000_000);
  assert.equal(TIMELINE_BANDS[5].maxYearsAgo, 100);
  assert.ok(BIG_HISTORY_TIMELINE_EVENTS.length >= 18);

  // Earth (4.54 Gyr) on 13.8 Gyr linear band sits ~67.1% from oldest
  const earthLinear = computeTimelinePosition(4_540_000_000, 'cosmic', 'linear');
  assert.ok(earthLinear > 65 && earthLinear < 69, `Unexpected Earth linear position: ${earthLinear}`);

  // Today always maps to 100%
  assert.equal(computeTimelinePosition(0, 'cosmic', 'linear'), 100);
  assert.equal(computeTimelinePosition(0, 'cosmic', 'log'), 100);
  assert.equal(computeTimelinePosition(13_800_000_000, 'cosmic', 'linear'), 0);
  assert.equal(computeTimelinePosition(13_800_000_000, 'cosmic', 'log'), 0);

  // Placement evaluation catches accurate and off-target pins
  const good = evaluateTimelinePlacement(67, 4_540_000_000, 'cosmic', 'linear');
  assert.equal(good.withinTolerance, true);
  const miss = evaluateTimelinePlacement(15, 4_540_000_000, 'cosmic', 'linear');
  assert.equal(miss.withinTolerance, false);

  assert.equal(formatYearsAgo(0), 'Today');
  assert.ok(formatYearsAgo(13_800_000_000).includes('billion'));
  assert.ok(formatYearsAgo(335_000_000).includes('million'));
  assert.ok(formatYearsAgo(68).includes('68 yr ago'));
});

test('Model Lesson BH3.2 triggers exact Socratic challenge and verifies dual-history plus local bedrock test', () => {
  assert.equal(STONE_STEP_HOTSPOTS.length, 4);
  assert.equal(STONE_STEP_EVIDENCE_ITEMS.length, 3);

  // Learner wrongly concludes city was underwater from steps -> exact Socratic prompt
  const wrongCity = evaluateStoneStepConclusion(true, ['bedrock-map'], 'local-bedrock-core');
  assert.equal(wrongCity.isComplete, false);
  assert.equal(
    wrongCity.socraticChallenge,
    'Which piece of evidence tells you where the shells lived?'
  );

  // Learner separates rock & city, opens 2+ records, but picks wrong local sea test
  const wrongTest = evaluateStoneStepConclusion(false, ['bedrock-map', 'quarry-ledger'], 'count-more-steps');
  assert.equal(wrongTest.isComplete, false);
  assert.equal(wrongTest.socraticChallenge, null);

  // Learner completes all pieces cleanly
  const passed = evaluateStoneStepConclusion(
    false,
    ['bedrock-map', 'quarry-ledger'],
    'local-bedrock-core'
  );
  assert.equal(passed.isComplete, true);
  assert.equal(passed.socraticChallenge, null);
});

test('Capstone BH8.5 validates 3 distinct timescales, rejects distractors, and requires 1 honest gap across all 4 objects', () => {
  assert.equal(CAPSTONE_OBJECTS.length, 4);

  for (const obj of CAPSTONE_OBJECTS) {
    const validIds = obj.evidenceOptions.filter((o) => o.isValidForObject).map((o) => o.id);
    const distractor = obj.evidenceOptions.find((o) => !o.isValidForObject)!;
    const honestGap = obj.gapOptions.find((g) => g.isHonestGap)!;
    const invalidGap = obj.gapOptions.find((g) => !g.isHonestGap)!;

    // Missing gap fails
    const noGap = evaluateCapstoneHistory(obj.id, validIds, null);
    assert.equal(noGap.isComplete, false);

    // Invalid gap fails
    const badGap = evaluateCapstoneHistory(obj.id, validIds, invalidGap.id);
    assert.equal(badGap.isComplete, false);

    // Including distractor fails even with all valid links + honest gap
    const withDistractor = evaluateCapstoneHistory(obj.id, [...validIds, distractor.id], honestGap.id);
    assert.equal(withDistractor.isComplete, false);
    assert.equal(withDistractor.allSelectedValid, false);

    // Valid 3-timescale evidence + honest gap passes
    const pass = evaluateCapstoneHistory(obj.id, validIds, honestGap.id);
    assert.equal(pass.isComplete, true);
    assert.equal(pass.hasThreeTimescales, true);
    assert.equal(pass.hasHonestGap, true);
  }
});

test('Big History course has 8 units, 40 unique acyclic lessons, X.4 transfer & X.5 noticing/capstone, and How We Know on every Big History lesson', () => {
  assert.equal(BIGHISTORY_COURSE_MODULES.length, 8);
  assert.equal(BIGHISTORY_COURSE_LESSONS.length, 40);

  const ids = new Set(BIGHISTORY_COURSE_LESSONS.map((l) => l.id));
  assert.equal(ids.size, 40);

  // Verify every unit has 5 lessons, Lesson X.4 is Transfer Case, Lesson X.5 is Notice From Home or Course Capstone
  for (const mod of BIGHISTORY_COURSE_MODULES) {
    assert.equal(mod.lessons.length, 5, `Unit ${mod.number} should have 5 lessons`);
    const lesson4 = mod.lessons[3];
    const lesson5 = mod.lessons[4];
    assert.equal(lesson4.badgeLabel, 'Transfer Case', `${lesson4.courseCode} should be a Transfer Case`);
    if (mod.number < 8) {
      assert.equal(lesson5.badgeLabel, 'Notice From Home', `${lesson5.courseCode} should be Notice From Home`);
      assert.equal(lesson5.steps[0].widget?.type, 'bh-notice-specimen');
    } else {
      assert.equal(lesson5.badgeLabel, 'Course Capstone');
      assert.equal(lesson5.steps[0].widget?.type, 'bh-object-capstone');
    }
  }

  // Verify acyclic prerequisite DAG within Big History course
  const visited = new Set<string>();
  const visiting = new Set<string>();
  const visit = (id: string) => {
    if (visited.has(id)) return;
    assert.ok(!visiting.has(id), `Cycle detected at ${id}`);
    visiting.add(id);
    const lesson = BIGHISTORY_COURSE_BY_ID[id];
    assert.ok(lesson, `Missing prerequisite target ${id}`);
    for (const pre of lesson.prerequisiteIds ?? []) {
      visit(pre);
    }
    visiting.delete(id);
    visited.add(id);
  };
  for (const lesson of BIGHISTORY_COURSE_LESSONS) {
    visit(lesson.id);
  }

  // Verify ALL Big History lessons (40 course + flagship + explorer = 42) have How We Know with credible URLs
  const allBhLessons = ALL_LESSONS.filter((l) => l.subjectId === 'bighistory');
  assert.equal(allBhLessons.length, 42);
  for (const lesson of allBhLessons) {
    assert.ok(lesson.howWeKnow, `Missing howWeKnow on ${lesson.id}`);
    assert.ok(lesson.howWeKnow.whatItEstablishes.length >= 30, `Short whatItEstablishes on ${lesson.id}`);
    assert.ok(lesson.howWeKnow.whatRemainsUncertain.length >= 25, `Short whatRemainsUncertain on ${lesson.id}`);
    assert.ok(lesson.howWeKnow.sources.length >= 1, `No primary sources on ${lesson.id}`);
    for (const src of lesson.howWeKnow.sources) {
      assert.ok(src.url.startsWith('https://'), `Invalid URL on ${lesson.id}: ${src.url}`);
    }
  }
});
