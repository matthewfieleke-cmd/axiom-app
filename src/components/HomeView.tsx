import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Compass,
  Flame,
  GraduationCap,
  Moon,
  Sun,
} from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import {
  ALL_LESSONS,
  BIGHISTORY_COURSE_LESSONS,
  BIOLOGY_COURSE_LESSONS,
  CE_COURSE_LESSONS,
  CHEMISTRY_COURSE_LESSONS,
  CS_COURSE_LESSONS,
  EE_COURSE_LESSONS,
  MATH_COURSE_LESSONS,
  PHYSICS_COURSE_LESSONS,
  getLessonById,
} from '../data/lessons';
import type { Lesson, SubjectId, UserProgress } from '../types/curriculum';
import {
  computeSubjectMastery,
  countCompletedFlagships,
  getResumeLessonState,
} from '../engine/progress';
import { SubjectIllustration } from './SubjectIllustration';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeViewProps {
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenSubject: (subjectId: SubjectId) => void;
  onOpenLesson: (lessonId: string) => void;
  onOpenConnections: () => void;
}

type AtlasFilter = 'all' | 'courses' | 'explorer';

function getSubjectCourseLessons(subjectId: SubjectId): Lesson[] {
  switch (subjectId) {
    case 'math':
      return MATH_COURSE_LESSONS;
    case 'cs':
      return CS_COURSE_LESSONS;
    case 'ce':
      return CE_COURSE_LESSONS;
    case 'physics':
      return PHYSICS_COURSE_LESSONS;
    case 'chemistry':
      return CHEMISTRY_COURSE_LESSONS;
    case 'ee':
      return EE_COURSE_LESSONS;
    case 'bighistory':
      return BIGHISTORY_COURSE_LESSONS;
    case 'biology':
      return BIOLOGY_COURSE_LESSONS;
    default:
      return [];
  }
}

function getSubjectMetaSummary(subjectId: SubjectId, unitCount: number): string {
  switch (subjectId) {
    case 'math':
      return `${MATH_COURSE_LESSONS.length} lessons · 7 modules`;
    case 'cs':
      return `${CS_COURSE_LESSONS.length} lessons · 5 modules`;
    case 'ce':
      return `${CE_COURSE_LESSONS.length} labs · 6 modules`;
    case 'physics':
      return `${PHYSICS_COURSE_LESSONS.length} labs · 6 modules`;
    case 'chemistry':
      return `${CHEMISTRY_COURSE_LESSONS.length} labs · 6 modules`;
    case 'ee':
      return `${EE_COURSE_LESSONS.length} labs · 6 modules`;
    case 'bighistory':
      return `${BIGHISTORY_COURSE_LESSONS.length} lessons · 8 units`;
    case 'biology':
      return `${BIOLOGY_COURSE_LESSONS.length} lessons · 8 units`;
    default:
      return `${unitCount} units · 2 labs`;
  }
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  teacherMode,
  onToggleTeacherMode,
  theme,
  onToggleTheme,
  onOpenSubject,
  onOpenLesson,
  onOpenConnections,
}) => {
  const [atlasFilter, setAtlasFilter] = useState<AtlasFilter>('all');

  const completedCount = useMemo(
    () => countCompletedFlagships(progress, ALL_LESSONS.map((l) => l.id)),
    [progress]
  );

  const resumeState = useMemo(
    () => getResumeLessonState(progress, ALL_LESSONS),
    [progress]
  );
  const resumeSubject = SUBJECTS.find((s) => s.id === resumeState.lesson.subjectId)!;
  const isReturningLearner = resumeState.kind !== 'new';

  const visibleSubjects = useMemo(() => {
    if (atlasFilter === 'courses') {
      return SUBJECTS.filter((s) => getSubjectCourseLessons(s.id).length > 0);
    }
    return SUBJECTS;
  }, [atlasFilter]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
      {/* Quiet Field Status & Display Bar */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-[#DDD5C5] pb-3.5 dark:border-[#243A52]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#42586E] dark:text-[#A5B8CB]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#10253A] whitespace-nowrap dark:text-[#F3EFE6]">
            <Flame className="h-3.5 w-3.5 text-[#C47A14] dark:text-[#F59E0B]" aria-hidden="true" />
            <span className="font-mono tabular-nums">{progress.streakDays}</span> day streak
          </span>
          <span className="hidden sm:inline" aria-hidden="true">·</span>
          <span className="whitespace-nowrap">
            <strong className="font-mono tabular-nums text-[#10253A] dark:text-[#F3EFE6]">
              {completedCount} / {ALL_LESSONS.length}
            </strong>{' '}
            completed
          </span>
          <span className="hidden sm:inline" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums whitespace-nowrap">{progress.xp} XP</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={teacherMode}
            onClick={onToggleTeacherMode}
            className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              teacherMode
                ? 'border-[#10253A] bg-[#10253A] text-[#FCFBF7] dark:border-[#F3EFE6] dark:bg-[#F3EFE6] dark:text-[#0B1623]'
                : 'border-[#DDD5C5] bg-[#FCFBF7] text-[#10253A] hover:bg-[#EFE9DC] dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            Teacher View: {teacherMode ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#DDD5C5] bg-[#FCFBF7] px-2.5 py-1 text-xs font-medium text-[#10253A] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap shrink-0 dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
          >
            {theme === 'dark' ? (
              <Sun className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-[#10253A]" aria-hidden="true" />
            )}
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>

          <PWAInstallButton compact />
        </div>
      </div>

      {/* Returning-Learner Resume State OR First-Time Explorer Hero */}
      {isReturningLearner ? (
        <section
          aria-labelledby="resume-heading"
          data-testid="returning-learner-banner"
          className="overflow-hidden rounded-2xl border border-[#C47A14]/50 bg-[#FCFBF7] dark:border-[#F59E0B]/45 dark:bg-[#122234]"
        >
          <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.35fr_0.65fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#B45309] dark:text-[#FBBF24]">
                  <span className="h-2 w-2 rounded-full bg-[#C47A14] dark:bg-[#F59E0B]" aria-hidden="true" />
                  {resumeState.kind === 'resume' ? 'Where you left off' : 'Up next on your route'}
                </span>
                <span aria-hidden="true" className="text-[#42586E] dark:text-[#A5B8CB]">·</span>
                <span className="font-medium text-[#0F766E] dark:text-[#2DD4BF]">
                  {resumeSubject.name}
                  {resumeState.lesson.courseCode ? ` · ${resumeState.lesson.courseCode}` : ''}
                </span>
              </div>

              <h1
                id="resume-heading"
                className="mt-2 font-display text-2xl font-bold tracking-tight text-[#10253A] text-balance sm:text-3xl dark:text-[#F3EFE6]"
              >
                {resumeState.lesson.title}
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                {resumeState.kind === 'resume'
                  ? `Saved at Step ${resumeState.stepIndex + 1} of ${resumeState.totalSteps}. Jump straight back into the live workbench.`
                  : resumeState.completedLesson
                    ? `You finished ${resumeState.completedLesson.title}. Continue directly to the next stop in ${resumeSubject.name}.`
                    : resumeState.lesson.subtitle}
              </p>

              {/* Step Waypoint Bar */}
              <div className="mt-4 max-w-md">
                <div className="mb-1.5 flex items-center justify-between text-xs text-[#42586E] dark:text-[#A5B8CB]">
                  <span>
                    {resumeState.kind === 'resume'
                      ? `Step ${resumeState.stepIndex + 1} of ${resumeState.totalSteps}`
                      : `${resumeState.totalSteps} interactive steps · ${resumeState.lesson.durationMinutes} min`}
                  </span>
                  {resumeState.kind === 'resume' && (
                    <span className="font-mono font-semibold tabular-nums text-[#B45309] dark:text-[#FBBF24]">
                      {resumeState.percentComplete}%
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {resumeState.lesson.steps.map((step, idx) => {
                    const isDone = resumeState.kind === 'resume' && idx < resumeState.stepIndex;
                    const isHere = idx === resumeState.stepIndex;
                    return (
                      <span
                        key={step.id}
                        className={`h-2 flex-1 rounded-full ${
                          isDone
                            ? 'bg-[#0F766E] dark:bg-[#2DD4BF]'
                            : isHere
                              ? 'bg-[#C47A14] dark:bg-[#F59E0B]'
                              : 'bg-[#E5DFD2] dark:bg-[#243A52]'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  data-testid="home-continue-learning"
                  onClick={() => onOpenLesson(resumeState.lesson.id)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] whitespace-nowrap dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
                >
                  <span>Continue learning</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSubject(resumeSubject.id)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DDD5C5] bg-[#F6F2E9] px-4 py-2.5 text-sm font-medium text-[#10253A] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
                >
                  <span>Open {resumeSubject.name} route</span>
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#DDD5C5] bg-[#F6F2E9] dark:border-[#243A52] dark:bg-[#0B1623]">
              <SubjectIllustration subjectId={resumeSubject.id} className="h-40 w-full sm:h-44" />
            </div>
          </div>
        </section>
      ) : (
        <section
          aria-labelledby="atlas-hero-heading"
          data-testid="new-learner-hero"
          className="grid items-stretch gap-6 lg:grid-cols-[1.25fr_0.9fr]"
        >
          <div className="flex flex-col justify-between py-1">
            <div>
              <p className="font-mono text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
                Scientific Field Atlas · 8 Subjects · {ALL_LESSONS.length} Interactive Lessons
              </p>
              <h1
                id="atlas-hero-heading"
                className="mt-2.5 max-w-2xl font-display text-3xl font-bold tracking-tight text-[#10253A] text-balance sm:text-[2.75rem] sm:leading-[1.1] dark:text-[#F3EFE6]"
              >
                Explore how the universe works, from atoms and circuits to civilizations.
              </h1>
              <p className="mt-3.5 max-w-xl text-base leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                Choose a subject below to trace a connected route of hands-on experiments. Predict first, test live simulations, and see how every idea links across STEM and Big History.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="home-start-learning"
                onClick={() => onOpenLesson(resumeState.lesson.id)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] whitespace-nowrap dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
              >
                <span>Start learning</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  document.getElementById('subjects-heading')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] px-4 py-2.5 text-sm font-medium text-[#10253A] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
              >
                Browse 8 subjects
              </button>

              <button
                type="button"
                onClick={onOpenConnections}
                className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-sm font-medium text-[#42586E] underline-offset-4 hover:text-[#10253A] hover:underline whitespace-nowrap dark:text-[#A5B8CB] dark:hover:text-[#F3EFE6]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                See Connections
              </button>
            </div>
          </div>

          {/* First Waypoint Field Card */}
          <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] dark:border-[#243A52] dark:bg-[#122234]">
            <div className="border-b border-[#E5DFD2] bg-[#F6F2E9] dark:border-[#1D3045] dark:bg-[#0B1623]">
              <SubjectIllustration subjectId={resumeSubject.id} className="h-36 w-full" />
            </div>
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#42586E] dark:text-[#A5B8CB]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#B45309] dark:text-[#FBBF24]">
                    <span className="h-2 w-2 rounded-full bg-[#C47A14] dark:bg-[#F59E0B]" aria-hidden="true" />
                    First waypoint · {resumeSubject.name}
                  </span>
                  <span className="font-mono tabular-nums">
                    {resumeState.lesson.durationMinutes} min · {resumeState.lesson.steps.length} steps
                  </span>
                </div>
                <h2 className="mt-2 font-display text-lg font-bold leading-snug text-[#10253A] dark:text-[#F3EFE6]">
                  {resumeState.lesson.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                  {resumeState.lesson.subtitle}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[#E5DFD2] pt-3.5 dark:border-[#1D3045]">
                <span className="text-xs text-[#42586E] dark:text-[#A5B8CB]">
                  Interactive simulation included
                </span>
                <button
                  type="button"
                  onClick={() => onOpenLesson(resumeState.lesson.id)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#0F766E] underline-offset-4 hover:underline dark:text-[#2DD4BF]"
                >
                  Open lesson
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 8-Subject Field Atlas Grid */}
      <section className="mt-10" aria-labelledby="subjects-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="subjects-heading"
              className="font-display text-2xl font-bold tracking-tight text-[#10253A] dark:text-[#F3EFE6]"
            >
              Subjects
            </h2>
            <p className="mt-1 text-sm text-[#42586E] dark:text-[#A5B8CB]">
              Pick any discipline to survey its connected lesson route or jump directly into a lab.
            </p>
          </div>

          <div
            role="group"
            aria-label="Filter subjects view"
            className="inline-flex rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] p-1 text-xs font-semibold dark:border-[#243A52] dark:bg-[#122234]"
          >
            {(
              [
                { id: 'all', label: 'All 8 Subjects' },
                { id: 'courses', label: 'Full Courses (8)' },
                { id: 'explorer', label: 'Explorer Missions (8)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={atlasFilter === tab.id}
                onClick={() => setAtlasFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 transition-colors whitespace-nowrap ${
                  atlasFilter === tab.id
                    ? 'bg-[#10253A] text-[#FCFBF7] dark:bg-[#F3EFE6] dark:text-[#0B1623]'
                    : 'text-[#42586E] hover:text-[#10253A] dark:text-[#A5B8CB] dark:hover:text-[#F3EFE6]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleSubjects.map((subject) => {
            const flagship = getLessonById(subject.flagshipLessonId)!;
            const explorer = getLessonById(subject.explorerLessonId)!;
            const courseLessons = getSubjectCourseLessons(subject.id);
            const hasFullCourse = courseLessons.length > 0;

            const doneInCourse = hasFullCourse
              ? countCompletedFlagships(
                  progress,
                  courseLessons.map((l) => l.id)
                )
              : 0;
            const totalInSubject = hasFullCourse ? courseLessons.length + 2 : 2;
            const flagshipDone = Boolean(progress.lessons[flagship.id]?.completed);
            const explorerDone = Boolean(progress.lessons[explorer.id]?.completed);
            const totalDoneInSubject =
              doneInCourse + (flagshipDone ? 1 : 0) + (explorerDone ? 1 : 0);

            const subjectPct = hasFullCourse
              ? Math.round((totalDoneInSubject / totalInSubject) * 100)
              : Math.round(
                  (computeSubjectMastery(progress, flagship.id, flagship.steps.length) +
                    computeSubjectMastery(progress, explorer.id, explorer.steps.length)) /
                    2
                );

            const isActiveSubject =
              isReturningLearner && resumeSubject.id === subject.id;

            const primaryLessonId =
              atlasFilter === 'explorer'
                ? explorer.id
                : hasFullCourse
                  ? (courseLessons.find((l) => !progress.lessons[l.id]?.completed)?.id ??
                    courseLessons[0].id)
                  : flagship.id;

            return (
              <article
                key={subject.id}
                data-testid={`subject-card-${subject.id}`}
                className={`group flex flex-col overflow-hidden rounded-2xl border bg-[#FCFBF7] transition-colors dark:bg-[#122234] ${
                  isActiveSubject
                    ? 'border-[#C47A14]/70 dark:border-[#F59E0B]/60'
                    : 'border-[#DDD5C5] hover:border-[#0F766E] dark:border-[#243A52] dark:hover:border-[#2DD4BF]'
                }`}
              >
                {/* Distinct Field-Atlas Subject Illustration */}
                <button
                  type="button"
                  onClick={() => onOpenSubject(subject.id)}
                  aria-label={`Open ${subject.name} route`}
                  className="block w-full overflow-hidden border-b border-[#E5DFD2] bg-[#F6F2E9] text-left transition-opacity group-hover:opacity-95 dark:border-[#1D3045] dark:bg-[#0B1623]"
                >
                  <SubjectIllustration subjectId={subject.id} className="h-32 w-full" />
                </button>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#42586E] dark:text-[#A5B8CB]">
                      <span className="truncate">
                        {getSubjectMetaSummary(subject.id, subject.units.length)}
                      </span>
                      {totalDoneInSubject === totalInSubject ? (
                        <span className="inline-flex shrink-0 items-center gap-1 font-sans font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                          <Check className="h-3 w-3" aria-hidden="true" />
                          Done
                        </span>
                      ) : isActiveSubject ? (
                        <span className="inline-flex shrink-0 items-center gap-1 font-sans font-semibold text-[#B45309] dark:text-[#FBBF24]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C47A14] dark:bg-[#F59E0B]" aria-hidden="true" />
                          Active
                        </span>
                      ) : null}
                    </div>

                    <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-[#10253A] dark:text-[#F3EFE6]">
                      <button
                        type="button"
                        onClick={() => onOpenSubject(subject.id)}
                        className="text-left hover:text-[#0F766E] dark:hover:text-[#2DD4BF]"
                      >
                        {subject.name}
                      </button>
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                      {atlasFilter === 'explorer' ? explorer.title : subject.tagline}
                    </p>

                    {teacherMode && (
                      <div className="mt-2.5 border-t border-[#E5DFD2] pt-2 text-[11px] text-[#42586E] dark:border-[#1D3045] dark:text-[#A5B8CB]">
                        <span className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                          {atlasFilter === 'explorer'
                            ? explorer.standardsTag
                            : flagship.standardsTag}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Progress Track & Clean Actions */}
                  <div className="mt-4 pt-2">
                    <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#42586E] dark:text-[#A5B8CB]">
                      <span>
                        {hasFullCourse
                          ? `${doneInCourse}/${courseLessons.length} completed`
                          : `${totalDoneInSubject}/2 labs`}
                      </span>
                      <span className="font-mono tabular-nums">{subjectPct}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5DFD2] dark:bg-[#243A52]">
                      <div
                        className="h-full rounded-full bg-[#0F766E] transition-all duration-300 dark:bg-[#2DD4BF]"
                        style={{ width: `${subjectPct}%` }}
                      />
                    </div>

                    <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-[#E5DFD2] pt-3 dark:border-[#1D3045]">
                      <button
                        type="button"
                        onClick={() => onOpenSubject(subject.id)}
                        className="text-xs font-semibold text-[#10253A] underline-offset-4 hover:text-[#0F766E] hover:underline dark:text-[#F3EFE6] dark:hover:text-[#2DD4BF]"
                      >
                        View route
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenLesson(primaryLessonId)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] underline-offset-4 hover:underline dark:text-[#2DD4BF]"
                      >
                        {atlasFilter === 'explorer'
                          ? explorerDone
                            ? 'Replay'
                            : 'Play mission'
                          : isActiveSubject
                            ? 'Resume'
                            : totalDoneInSubject > 0
                              ? 'Continue'
                              : 'Start'}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
