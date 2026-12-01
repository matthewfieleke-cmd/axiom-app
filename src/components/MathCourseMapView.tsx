import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  Search,
  Sparkles,
  Target,
  Wrench,
} from 'lucide-react';
import type { Lesson, SubjectMeta, UserProgress } from '../types/curriculum';
import {
  MATH_COURSE_BY_ID,
  MATH_COURSE_LESSONS,
  MATH_COURSE_MODULES,
  getNextMathCourseLesson,
} from '../data/mathCourse';
import { getLessonById } from '../data/lessons';
import { SubjectIcon } from './SubjectIcon';

interface MathCourseMapViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const MathCourseMapView: React.FC<MathCourseMapViewProps> = ({
  subject,
  progress,
  teacherMode,
  onToggleTeacherMode,
  onBack,
  onOpenLesson,
}) => {
  const [selectedModuleId, setSelectedModuleId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllDetails, setShowAllDetails] = useState(false);

  const flagship = getLessonById(subject.flagshipLessonId)!;
  const explorer = getLessonById(subject.explorerLessonId)!;
  const flagshipDone = Boolean(progress.lessons[flagship.id]?.completed);
  const explorerDone = Boolean(progress.lessons[explorer.id]?.completed);

  const completedCourseCount = useMemo(
    () =>
      MATH_COURSE_LESSONS.filter((l) => Boolean(progress.lessons[l.id]?.completed)).length,
    [progress.lessons]
  );
  const coursePct = Math.round((completedCourseCount / MATH_COURSE_LESSONS.length) * 100);
  const nextCourseLesson = useMemo(
    () => getNextMathCourseLesson(progress.lessons),
    [progress.lessons]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredModules = useMemo(() => {
    return MATH_COURSE_MODULES.filter(
      (mod) => selectedModuleId === 'all' || mod.id === selectedModuleId
    )
      .map((mod) => {
        if (!normalizedQuery) return mod;
        const matched = mod.lessons.filter((l) => {
          const haystack = [
            l.courseCode,
            l.title,
            l.centralQuestion,
            l.interactionSummary,
            l.observableOutcome,
            l.standardsTag,
            ...(l.prerequisites ?? []),
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return haystack.includes(normalizedQuery);
        });
        return { ...mod, lessons: matched };
      })
      .filter((mod) => mod.lessons.length > 0);
  }, [selectedModuleId, normalizedQuery]);

  const totalVisibleLessons = filteredModules.reduce(
    (sum, mod) => sum + mod.lessons.length,
    0
  );

  const renderPrerequisiteBadges = (lesson: Lesson) => {
    const prereqIds = lesson.prerequisiteIds ?? [];
    if (prereqIds.length === 0) {
      return (
        <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
          Entry point · No prerequisites
        </span>
      );
    }

    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
          Prereqs:
        </span>
        {prereqIds.map((pid) => {
          const prereq = MATH_COURSE_BY_ID[pid];
          const done = Boolean(progress.lessons[pid]?.completed);
          if (!prereq) return null;
          return (
            <button
              key={pid}
              type="button"
              onClick={() => onOpenLesson(pid)}
              title={`Open prerequisite: ${prereq.title}`}
              className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[11px] transition-colors ${
                done
                  ? 'border-emerald-600/30 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 hover:border-zinc-400 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              {done && <CheckCircle2 className="h-3 w-3 shrink-0" />}
              <span>{prereq.courseCode}</span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Top Action Row */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          All 8 Subjects
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={showAllDetails}
            onClick={() => setShowAllDetails((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 whitespace-nowrap dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300"
          >
            <BookOpen className="h-3.5 w-3.5" />
            {showAllDetails ? 'Compact Cards' : 'Show Full Map Specs'}
          </button>

          <button
            type="button"
            aria-pressed={teacherMode}
            onClick={onToggleTeacherMode}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              teacherMode
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                : 'border-[#D8D6CE] bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Teacher View: {teacherMode ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      {/* Course Header */}
      <header className="rounded-2xl border border-[#E6E4DD] bg-white p-6 sm:p-7 dark:border-[#28303D] dark:bg-[#161B22]">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
          <div className="flex items-start gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#FAF9F6] dark:bg-[#0E1117]"
              style={{ color: subject.accentHex }}
            >
              <SubjectIcon subjectId="math" className="h-8 w-8" />
            </div>
            <div>
              <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Self-Paced Connected Course · 7 Modules · {MATH_COURSE_LESSONS.length} Interactive Lessons
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
                Mathematics: Foundations to Algebra, Geometry &amp; Data
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                A complete, age-neutral sequence from counting and place value through algebra, geometry, statistics, and probability. Every lesson opens with a puzzle, lets you build and test the idea interactively, explains why it works, and accepts equivalent forms with diagnostic guidance.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenLesson(nextCourseLesson.id)}
            style={{ backgroundColor: subject.accentHex }}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-92 whitespace-nowrap shrink-0"
          >
            <span>
              {completedCourseCount > 0
                ? `Continue ${nextCourseLesson.courseCode}`
                : `Start ${nextCourseLesson.courseCode}`}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Course Progress Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#ECEAE4] pt-4 text-xs text-zinc-500 dark:border-[#242B37] dark:text-zinc-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>
              Course completion:{' '}
              <strong className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                {completedCourseCount} / {MATH_COURSE_LESSONS.length}
              </strong>{' '}
              lessons ({coursePct}%)
            </span>
            <span aria-hidden="true">·</span>
            <span>Next up: {nextCourseLesson.courseCode} — {nextCourseLesson.title}</span>
          </div>
          <div className="h-2 w-44 overflow-hidden rounded-full bg-[#ECEAE4] dark:bg-[#242B37]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${coursePct}%`, backgroundColor: subject.accentHex }}
            />
          </div>
        </div>
      </header>

      {/* Featured Interactive Benchmarks + Linked Axiom Flagship & Explorer */}
      <section className="mt-6 grid gap-4 md:grid-cols-2" aria-label="Featured Mathematics Explorations">
        <div className="rounded-xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1 font-semibold" style={{ color: subject.accentHex }}>
              <Compass className="h-3.5 w-3.5" />
              Capstone Bridge · Calculus Flagship
            </span>
            <span className="font-mono tabular-nums">
              {flagshipDone ? 'Completed' : `${flagship.durationMinutes} min`}
            </span>
          </div>
          <h2 className="mt-1.5 font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
            {flagship.title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            {flagship.subtitle}
          </p>
          <button
            type="button"
            onClick={() => onOpenLesson(flagship.id)}
            style={{ color: subject.accentHex }}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold hover:underline underline-offset-4"
          >
            {flagshipDone ? 'Review Flagship Lesson' : 'Launch Flagship Lesson'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="rounded-xl border border-amber-300/70 bg-amber-50/45 p-5 dark:border-amber-800/50 dark:bg-amber-950/20">
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1 font-semibold text-amber-800 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              8th Grade Explorer Mission
            </span>
            <span className="font-mono tabular-nums">
              {explorerDone ? 'Completed' : `${explorer.durationMinutes} min`}
            </span>
          </div>
          <h2 className="mt-1.5 font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
            {explorer.title}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
            {explorer.subtitle}
          </p>
          <button
            type="button"
            onClick={() => onOpenLesson(explorer.id)}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-amber-900 hover:underline underline-offset-4 dark:text-amber-300"
          >
            {explorerDone ? 'Replay Explorer Mission' : 'Play Explorer Mission'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Filter & Search Bar for the 7-Module Curriculum Map */}
      <section className="mt-8" aria-label="Filter Mathematics Curriculum">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-50">
              Connected Curriculum Map
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Showing {totalVisibleLessons} of {MATH_COURSE_LESSONS.length} lessons sequenced by prerequisites. Jump in anywhere or follow in order.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fractions, slope, spinner..."
              aria-label="Search mathematics lessons"
              className="w-full rounded-xl border border-[#D8D6CE] bg-white py-2 pl-9 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100 dark:focus:border-zinc-300"
            />
          </div>
        </div>

        {/* Module Jump Tabs */}
        <div
          role="group"
          aria-label="Filter by module"
          className="mt-4 flex flex-wrap gap-1.5"
        >
          <button
            type="button"
            aria-pressed={selectedModuleId === 'all'}
            onClick={() => setSelectedModuleId('all')}
            className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-semibold transition-colors whitespace-nowrap ${
              selectedModuleId === 'all'
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                : 'border-[#DDDAD0] bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-300'
            }`}
          >
            All ({MATH_COURSE_LESSONS.length})
          </button>
          {MATH_COURSE_MODULES.map((mod) => {
            const doneInMod = mod.lessons.filter(
              (l) => Boolean(progress.lessons[l.id]?.completed)
            ).length;
            const active = selectedModuleId === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedModuleId(mod.id)}
                className={`rounded-lg border px-2 py-1 text-[11.5px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-zinc-900 bg-zinc-900 font-semibold text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                    : 'border-[#DDDAD0] bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-300'
                }`}
              >
                M{mod.number} {mod.title.split(' ')[0]} ({doneInMod}/{mod.lessons.length})
              </button>
            );
          })}
        </div>
      </section>

      {/* Module Sections & Sequenced Lesson Cards */}
      <div className="mt-6 space-y-8">
        {filteredModules.length === 0 ? (
          <div className="rounded-xl border border-[#E6E4DD] bg-white p-8 text-center text-sm text-zinc-600 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-400">
            No lessons match "{searchQuery}". Clear your search to see all {MATH_COURSE_LESSONS.length} lessons.
          </div>
        ) : (
          filteredModules.map((mod) => {
            const modCompleted = mod.lessons.filter(
              (l) => Boolean(progress.lessons[l.id]?.completed)
            ).length;

            return (
              <section
                key={mod.id}
                aria-labelledby={`heading-${mod.id}`}
                className="rounded-2xl border border-[#E6E4DD] bg-white p-5 sm:p-6 dark:border-[#28303D] dark:bg-[#161B22]"
              >
                <div className="flex flex-col justify-between gap-2 border-b border-[#ECEAE4] pb-4 sm:flex-row sm:items-end dark:border-[#242B37]">
                  <div>
                    <div
                      className="font-mono text-xs font-semibold"
                      style={{ color: subject.accentHex }}
                    >
                      Module {mod.number} · {mod.lessons.length} Lessons
                    </div>
                    <h3
                      id={`heading-${mod.id}`}
                      className="mt-1 font-display text-lg font-bold text-zinc-900 sm:text-xl dark:text-zinc-50"
                    >
                      {mod.title}
                    </h3>
                    <p className="mt-1 max-w-3xl text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {mod.summary}
                    </p>
                  </div>

                  <div className="shrink-0 font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                    {modCompleted} / {mod.lessons.length} mastered
                  </div>
                </div>

                {/* Lesson Grid */}
                <div className="mt-4 divide-y divide-[#ECEAE4] dark:divide-[#242B37]">
                  {mod.lessons.map((lesson) => {
                    const done = Boolean(progress.lessons[lesson.id]?.completed);
                    const inProgress =
                      !done && (progress.lessons[lesson.id]?.highestStepIndex ?? 0) > 0;
                    const showMeta = showAllDetails || teacherMode;

                    return (
                      <article
                        key={lesson.id}
                        className="flex flex-col justify-between gap-4 py-4 first:pt-1 last:pb-1 md:flex-row md:items-start"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="font-mono text-xs font-bold"
                              style={{ color: subject.accentHex }}
                            >
                              {lesson.courseCode}
                            </span>
                            <h4 className="font-display text-sm font-bold text-zinc-900 sm:text-base dark:text-zinc-50">
                              {lesson.title}
                            </h4>
                            {done && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                                <CheckCircle2 className="h-3 w-3" />
                                Done
                              </span>
                            )}
                            {inProgress && (
                              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800 dark:bg-blue-950/50 dark:text-blue-300">
                                In progress
                              </span>
                            )}
                            <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                              {lesson.durationMinutes} min
                            </span>
                          </div>

                          {/* Central Question */}
                          <p className="mt-1 text-xs leading-relaxed text-zinc-700 sm:text-sm dark:text-zinc-300">
                            {lesson.centralQuestion}
                          </p>

                          {/* Prerequisites */}
                          <div className="mt-2">{renderPrerequisiteBadges(lesson)}</div>

                          {/* Interaction + Observable Outcome (always concise, expanded fully when Show Full Map Specs or Teacher View is active) */}
                          <div
                            className={`mt-2.5 grid gap-2 text-[11.5px] leading-relaxed text-zinc-600 dark:text-zinc-400 ${
                              showMeta ? 'sm:grid-cols-2' : 'sm:grid-cols-2'
                            }`}
                          >
                            <div className="flex items-start gap-1.5 rounded-lg bg-[#FAF9F6] px-2.5 py-2 dark:bg-[#0E1117]">
                              <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                              <div>
                                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                                  Interactive:{' '}
                                </span>
                                {lesson.interactionSummary}
                              </div>
                            </div>

                            <div className="flex items-start gap-1.5 rounded-lg bg-[#FAF9F6] px-2.5 py-2 dark:bg-[#0E1117]">
                              <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                              <div>
                                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                                  Outcome:{' '}
                                </span>
                                {lesson.observableOutcome}
                              </div>
                            </div>
                          </div>

                          {showMeta && (
                            <div className="mt-2 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                              Alignment: {lesson.standardsTag}
                            </div>
                          )}
                        </div>

                        <div className="shrink-0 md:pt-0.5">
                          <button
                            type="button"
                            onClick={() => onOpenLesson(lesson.id)}
                            style={done ? undefined : { backgroundColor: subject.accentHex }}
                            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-92 whitespace-nowrap ${
                              done
                                ? 'border border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                : 'text-white'
                            }`}
                          >
                            <span>
                              {done ? 'Review' : inProgress ? 'Resume' : 'Start Lesson'}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
};
