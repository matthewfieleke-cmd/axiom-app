import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Beaker,
  BookOpen,
  CheckCircle2,
  Compass,
  Droplets,
  FlaskConical,
  GraduationCap,
  Search,
  Sparkles,
  Target,
} from 'lucide-react';
import type { Lesson, SubjectMeta, UserProgress } from '../types/curriculum';
import {
  CHEMISTRY_COURSE_BY_ID,
  CHEMISTRY_COURSE_LESSONS,
  CHEMISTRY_COURSE_MODULES,
} from '../data/chemistryCourse';
import { getLessonById } from '../data/lessons';
import { SubjectIcon } from './SubjectIcon';
import { RichText } from './Term';

interface ChemistryCourseMapViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const ChemistryCourseMapView: React.FC<ChemistryCourseMapViewProps> = ({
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
  const modelLesson = CHEMISTRY_COURSE_BY_ID['chem-c-6-4'];
  const capstoneLesson = CHEMISTRY_COURSE_BY_ID['chem-c-6-8'];

  const flagshipDone = Boolean(progress.lessons[flagship.id]?.completed);
  const explorerDone = Boolean(progress.lessons[explorer.id]?.completed);
  const modelDone = modelLesson ? Boolean(progress.lessons[modelLesson.id]?.completed) : false;
  const capstoneDone = capstoneLesson
    ? Boolean(progress.lessons[capstoneLesson.id]?.completed)
    : false;

  const completedCourseCount = useMemo(
    () =>
      CHEMISTRY_COURSE_LESSONS.filter((l) => Boolean(progress.lessons[l.id]?.completed)).length,
    [progress.lessons]
  );
  const coursePct = Math.round((completedCourseCount / CHEMISTRY_COURSE_LESSONS.length) * 100);
  const nextCourseLesson = useMemo(
    () =>
      CHEMISTRY_COURSE_LESSONS.find((l) => !progress.lessons[l.id]?.completed) ??
      CHEMISTRY_COURSE_LESSONS[0],
    [progress.lessons]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredModules = useMemo(() => {
    return CHEMISTRY_COURSE_MODULES.filter(
      (mod) => selectedModuleId === 'all' || mod.id === selectedModuleId
    )
      .map((mod) => {
        if (!normalizedQuery) return mod;
        const matched = mod.lessons.filter((l) => {
          const haystack = [
            l.courseCode,
            l.title,
            l.badgeLabel,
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
          Entry point · Beginner-friendly (no prior chemistry required)
        </span>
      );
    }

    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
          Builds On:
        </span>
        {prereqIds.map((pid) => {
          const prereq = CHEMISTRY_COURSE_BY_ID[pid];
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
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8" data-testid="chemistry-course-map">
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
            {showAllDetails ? 'Compact Cards' : 'Show Full Lab Specs'}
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
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#FAF9F6] dark:bg-[#0E1117]"
              style={{ color: subject.accentHex }}
            >
              <SubjectIcon subjectId="chemistry" className="h-8 w-8" />
            </div>
            <div>
              <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Self-Paced Virtual Chemistry Lab · 6 Modules · {CHEMISTRY_COURSE_LESSONS.length} Interactive Labs
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
                Chemistry: Observe, Zoom Into Particles & Speak in Symbols
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                Answer three connected questions in every virtual experiment: What can I observe? What are the particles doing? How do I express it with chemical symbols and measurements? Solve chemical mysteries from mixtures and unknown solids to dynamic crystals and lake-water calibration.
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
                {completedCourseCount} / {CHEMISTRY_COURSE_LESSONS.length}
              </strong>{' '}
              lessons ({coursePct}%)
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Next up: {nextCourseLesson.courseCode} — {nextCourseLesson.title}
            </span>
          </div>
          <div className="h-2 w-44 overflow-hidden rounded-full bg-[#ECEAE4] dark:bg-[#242B37]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${coursePct}%`, backgroundColor: subject.accentHex }}
            />
          </div>
        </div>
      </header>

      {/* Featured Model Lesson (C6.4) & Capstone Project (C6.8) */}
      <section className="mt-6 grid gap-4 md:grid-cols-2" aria-label="Featured Chemistry Milestones">
        {modelLesson && (
          <div className="min-w-0 rounded-xl border border-emerald-300/70 bg-emerald-50/45 p-5 dark:border-emerald-800/60 dark:bg-emerald-950/20">
            <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-800 dark:text-emerald-300">
                <Beaker className="h-3.5 w-3.5" />
                Model Lesson · {modelLesson.courseCode}
              </span>
              <span className="font-mono tabular-nums">
                {modelDone ? 'Completed' : `${modelLesson.durationMinutes} min`}
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              {modelLesson.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
              Track individual ions leaving and rejoining a saturated NaCl crystal at 25 °C, graph balanced dissolving and crystallizing counts, and lock in 3 separate predictions before adding water!
            </p>
            <button
              type="button"
              onClick={() => onOpenLesson(modelLesson.id)}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline underline-offset-4 dark:text-emerald-300"
              data-testid="launch-chem-model-lesson"
            >
              {modelDone ? 'Review Model Lesson' : 'Launch Model Lesson (C6.4)'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {capstoneLesson && (
          <div className="min-w-0 rounded-xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1 font-semibold text-zinc-900 dark:text-zinc-100">
                <Droplets className="h-3.5 w-3.5" />
                Course Capstone · {capstoneLesson.courseCode}
              </span>
              <span className="font-mono tabular-nums">
                {capstoneDone ? 'Completed' : `${capstoneLesson.durationMinutes} min`}
              </span>
            </div>
            <h2 className="mt-1.5 font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
              {capstoneLesson.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Prepare NaCl calibration standards, estimate an unknown Axiom Lake Station water sample from its conductivity, and discover what breaks when road-salt CaCl₂ matches the exact same reading!
            </p>
            <button
              type="button"
              onClick={() => onOpenLesson(capstoneLesson.id)}
              style={{ color: subject.accentHex }}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold hover:underline underline-offset-4"
              data-testid="launch-chem-capstone"
            >
              {capstoneDone ? 'Review Capstone Project' : 'Open Lake Calibration Capstone (C6.8)'}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Companion Axiom Flagship & Explorer Links */}
      <section className="mt-4 grid gap-4 md:grid-cols-2" aria-label="Companion Chemistry Labs">
        <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-[#E6E4DD] bg-white px-4 py-3.5 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="min-w-0">
            <div
              className="flex items-center gap-1.5 text-[11px] font-semibold"
              style={{ color: subject.accentHex }}
            >
              <Compass className="h-3.5 w-3.5 shrink-0" />
              <span>
                Chemistry Flagship Lab · {flagshipDone ? 'Completed' : `${flagship.durationMinutes} min`}
              </span>
            </div>
            <div className="mt-0.5 truncate font-display text-sm font-bold text-zinc-900 dark:text-zinc-50">
              {flagship.title}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenLesson(flagship.id)}
            style={{ color: subject.accentHex }}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold hover:underline underline-offset-4 whitespace-nowrap"
          >
            {flagshipDone ? 'Review' : 'Launch'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex min-w-0 items-center justify-between gap-3 rounded-xl border border-amber-300/70 bg-amber-50/45 px-4 py-3.5 dark:border-amber-800/50 dark:bg-amber-950/20">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>
                8th Grade Explorer · {explorerDone ? 'Completed' : `${explorer.durationMinutes} min`}
              </span>
            </div>
            <div className="mt-0.5 truncate font-display text-sm font-bold text-zinc-900 dark:text-zinc-50">
              {explorer.title}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenLesson(explorer.id)}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-amber-900 hover:underline underline-offset-4 whitespace-nowrap dark:text-amber-300"
          >
            {explorerDone ? 'Replay' : 'Play'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>

      {/* Filter & Search Bar for the 6-Module Curriculum Map */}
      <section className="mt-8" aria-label="Filter Chemistry Curriculum">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-50">
              Connected Virtual Chemistry Map
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Showing {totalVisibleLessons} of {CHEMISTRY_COURSE_LESSONS.length} lessons linking Observable, Particle, and Symbolic chemistry.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search moles, crystal, pH, polarity..."
              aria-label="Search chemistry lessons"
              className="w-full rounded-xl border border-[#D8D6CE] bg-white py-2 pl-9 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100 dark:focus:border-zinc-300"
            />
          </div>
        </div>

        {/* Single-Row Module Jump Tabs */}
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
            All ({CHEMISTRY_COURSE_LESSONS.length})
          </button>
          {CHEMISTRY_COURSE_MODULES.map((mod) => {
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
                className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-zinc-900 bg-zinc-900 font-semibold text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                    : 'border-[#DDDAD0] bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-300'
                }`}
              >
                {mod.shortLabel} ({doneInMod}/{mod.lessons.length})
              </button>
            );
          })}
        </div>
      </section>

      {/* Module Sections & Sequenced Lesson Cards */}
      <div className="mt-6 space-y-8">
        {filteredModules.length === 0 ? (
          <div className="rounded-xl border border-[#E6E4DD] bg-white p-8 text-center text-sm text-zinc-600 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-400">
            No lessons match "{searchQuery}". Clear your search to see all {CHEMISTRY_COURSE_LESSONS.length} lessons.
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

                {/* Lesson List */}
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
                            {lesson.badgeLabel && lesson.badgeLabel !== lesson.courseCode && (
                              <span className="inline-flex items-center rounded-full border border-emerald-300/80 bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-800 dark:border-emerald-700/60 dark:bg-emerald-950/60 dark:text-emerald-300">
                                {lesson.badgeLabel}
                              </span>
                            )}
                            {done && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                                <CheckCircle2 className="h-3 w-3" />
                                Done
                              </span>
                            )}
                            {inProgress && (
                              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                                In progress
                              </span>
                            )}
                            <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                              {lesson.durationMinutes} min
                            </span>
                          </div>

                          {/* Driving Question */}
                          <p className="mt-1 text-xs leading-relaxed text-zinc-700 sm:text-sm dark:text-zinc-300">
                            <RichText text={lesson.centralQuestion ?? ''} />
                          </p>

                          {/* Clickable Prerequisites */}
                          <div className="mt-2">{renderPrerequisiteBadges(lesson)}</div>

                          {/* Lab Action + Three-View Outcome */}
                          <div className="mt-2.5 grid gap-2 text-[11.5px] leading-relaxed text-zinc-600 sm:grid-cols-2 dark:text-zinc-400">
                            <div className="flex min-w-0 items-start gap-1.5 rounded-lg bg-[#FAF9F6] px-2.5 py-2 dark:bg-[#0E1117]">
                              <FlaskConical className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                              <div className="min-w-0 break-words">
                                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                                  Virtual Lab Action:{' '}
                                </span>
                                <RichText text={lesson.interactionSummary ?? ''} />
                              </div>
                            </div>

                            <div className="flex min-w-0 items-start gap-1.5 rounded-lg bg-[#FAF9F6] px-2.5 py-2 dark:bg-[#0E1117]">
                              <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                              <div className="min-w-0 break-words">
                                <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                                  Three-View Goal:{' '}
                                </span>
                                <RichText text={lesson.observableOutcome ?? ''} />
                              </div>
                            </div>
                          </div>

                          {showMeta && (
                            <div className="mt-2 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                              Lab Spec: {lesson.standardsTag} · {lesson.difficulty}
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
                              {done ? 'Review' : inProgress ? 'Resume' : 'Start Lab'}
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
