import test from 'node:test';
import assert from 'node:assert/strict';
import { SUBJECTS } from '../data/subjects';
import { ALL_LESSONS, getLessonById } from '../data/lessons';
import {
  findSubtopicForLesson,
  getSubjectAllLessons,
  getSubjectSubtopics,
  paginateItems,
} from '../data/subjectCatalog';
import { buildLessonBriefing } from './lessonBriefing';
import {
  buildLessonSlides,
  getInitialSlideIndex,
  getStepIndexForSlide,
} from './lessonSlides';
import { parseHashRoute, routeToHash } from '../hooks/useHashRoute';

test('All 8 subjects have an even 6 or 8 subtopics and cover all 397 lessons without duplicates', () => {
  assert.equal(SUBJECTS.length, 8);
  const seenLessonIds = new Set<string>();

  for (const subject of SUBJECTS) {
    const subtopics = getSubjectSubtopics(subject.id);
    assert.ok(
      subtopics.length === 6 || subtopics.length === 8,
      `Subject ${subject.id} must have 6 or 8 subtopics for a symmetric 2-column grid, got ${subtopics.length}`
    );

    for (const sub of subtopics) {
      assert.ok(sub.lessons.length >= 2, `Subtopic ${sub.id} should have at least 2 lessons`);
      for (const lesson of sub.lessons) {
        assert.ok(!seenLessonIds.has(lesson.id), `Duplicate lesson ${lesson.id} in catalog`);
        seenLessonIds.add(lesson.id);
      }
    }
  }

  assert.equal(seenLessonIds.size, ALL_LESSONS.length);
  for (const lesson of ALL_LESSONS) {
    const loc = findSubtopicForLesson(lesson.id);
    assert.ok(loc, `Lesson ${lesson.id} must belong to a subtopic`);
    assert.equal(loc.subjectId, lesson.subjectId);
  }
});

test('paginateItems clamps page bounds and slices items cleanly', () => {
  const sample = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const p0 = paginateItems(sample, 0, 5);
  assert.deepEqual(p0.items, ['a', 'b', 'c', 'd', 'e']);
  assert.equal(p0.page, 0);
  assert.equal(p0.totalPages, 2);
  assert.equal(p0.hasPrev, false);
  assert.equal(p0.hasNext, true);

  const p1 = paginateItems(sample, 1, 5);
  assert.deepEqual(p1.items, ['f', 'g', 'h']);
  assert.equal(p1.page, 1);
  assert.equal(p1.hasPrev, true);
  assert.equal(p1.hasNext, false);

  const clampedHigh = paginateItems(sample, 99, 5);
  assert.equal(clampedHigh.page, 1);

  const clampedLow = paginateItems(sample, -5, 5);
  assert.equal(clampedLow.page, 0);
});

test('Hash routing round-trips home, subject, subtopic, and lesson routes cleanly', () => {
  assert.deepEqual(parseHashRoute(''), { view: 'home' });
  assert.deepEqual(parseHashRoute('#/subject/ee'), { view: 'subject', subjectId: 'ee' });
  assert.deepEqual(parseHashRoute('#/subject/ee/ee-m2'), {
    view: 'subtopic',
    subjectId: 'ee',
    subtopicId: 'ee-m2',
  });
  assert.deepEqual(parseHashRoute('#/lesson/ee-c-2-6'), {
    view: 'lesson',
    lessonId: 'ee-c-2-6',
  });

  assert.equal(
    routeToHash({ view: 'subtopic', subjectId: 'biology', subtopicId: 'bio-u2' }),
    '#/subject/biology/bio-u2'
  );
});

test('buildLessonSlides produces bounded intro, interactive step, and summary slides for all 397 lessons', () => {
  for (const lesson of ALL_LESSONS) {
    const subject = SUBJECTS.find((s) => s.id === lesson.subjectId)!;
    const briefing = buildLessonBriefing(lesson, subject);
    const slides = buildLessonSlides(lesson, briefing);

    const introSlides = slides.filter((s) => s.phase === 'intro');
    const stepSlides = slides.filter((s) => s.phase === 'step');
    const summarySlides = slides.filter((s) => s.phase === 'summary');

    assert.ok(introSlides.length >= 2, `${lesson.id}: expected >= 2 intro slides`);
    assert.ok(stepSlides.length >= 1, `${lesson.id}: expected >= 1 step slide`);
    assert.ok(summarySlides.length >= 2, `${lesson.id}: expected >= 2 summary slides`);

    // Every paginated slide must stay cleanly bounded for zero-scroll phones
    for (const s of slides) {
      if (s.kind === 'intro-terms') {
        assert.ok(s.terms.length <= 3, `${lesson.id}: intro-terms slide has >3 terms`);
      }
      if (s.kind === 'summary-principles') {
        assert.ok(s.concepts.length <= 3, `${lesson.id}: summary-principles slide has >3 principles`);
      }
      if (s.kind === 'step-worked') {
        assert.ok(s.workedSteps.length <= 2, `${lesson.id}: step-worked slide has >2 steps`);
      }
    }
  }

  // Verify resume slide mapping on a real lesson
  const eeDivider = getLessonById('ee-c-2-6')!;
  const eeSubject = SUBJECTS.find((s) => s.id === 'ee')!;
  const slides = buildLessonSlides(eeDivider, buildLessonBriefing(eeDivider, eeSubject));
  const resumed = getInitialSlideIndex(slides, {
    completed: false,
    highestStepIndex: 2,
    currentStepIndex: 2,
    firstTryCorrect: 0,
    totalQuestions: 1,
  });
  assert.equal(slides[resumed].phase, 'step');
  assert.equal(getStepIndexForSlide(slides[resumed], eeDivider.steps.length), 2);

  // Verify subject total matches catalog
  assert.equal(getSubjectAllLessons('ee').length, 50);
});
