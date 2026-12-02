import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Flame, GraduationCap, Moon, Sparkles, Sun } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import {
  ALL_LESSONS,
  CE_COURSE_LESSONS,
  CORE_DISCOVERY_LESSONS,
  CS_COURSE_LESSONS,
  EXPLORER_LESSONS,
  MATH_COURSE_LESSONS,
  PHYSICS_COURSE_LESSONS,
  CHEMISTRY_COURSE_LESSONS,
  EE_COURSE_LESSONS,
  getLessonById,
} from '../data/lessons';
import type { SubjectId, UserProgress } from '../types/curriculum';
import { computeSubjectMastery, countCompletedFlagships } from '../engine/progress';
import { SubjectIcon } from './SubjectIcon';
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

type TrackFilter = 'all' | 'explorer' | 'flagship';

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
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('all');

  const completedCount = countCompletedFlagships(
    progress,
    ALL_LESSONS.map((l) => l.id)
  );
  const completedExplorers = countCompletedFlagships(
    progress,
    EXPLORER_LESSONS.map((l) => l.id)
  );

  const completedMathCourse = countCompletedFlagships(
    progress,
    MATH_COURSE_LESSONS.map((l) => l.id)
  );
  const completedCsCourse = countCompletedFlagships(
    progress,
    CS_COURSE_LESSONS.map((l) => l.id)
  );
  const completedCeCourse = countCompletedFlagships(
    progress,
    CE_COURSE_LESSONS.map((l) => l.id)
  );
  const completedPhysicsCourse = countCompletedFlagships(
    progress,
    PHYSICS_COURSE_LESSONS.map((l) => l.id)
  );
  const completedChemistryCourse = countCompletedFlagships(
    progress,
    CHEMISTRY_COURSE_LESSONS.map((l) => l.id)
  );
  const completedEeCourse = countCompletedFlagships(
    progress,
    EE_COURSE_LESSONS.map((l) => l.id)
  );

  // Pick next uncompleted core discovery lesson as the focal recommendation
  const nextLesson =
    CORE_DISCOVERY_LESSONS.find((l) => !progress.lessons[l.id]?.completed) ??
    ALL_LESSONS.find((l) => !progress.lessons[l.id]?.completed) ??
    ALL_LESSONS[0];
  const nextSubject = SUBJECTS.find((s) => s.id === nextLesson.subjectId)!;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Workspace Utility Strip (Teacher View, Theme, Offline Install — cleanly outside top bar) */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#E6E4DD] pb-4 dark:border-[#242B37]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900 whitespace-nowrap dark:text-zinc-100">
            <Flame className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            <span className="font-mono tabular-nums">{progress.streakDays}</span> day streak
          </span>
          <span className="hidden sm:inline" aria-hidden="true">·</span>
          <span className="whitespace-nowrap">
            <strong className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
              {completedCount} / {ALL_LESSONS.length}
            </strong>{' '}
            mastered
          </span>
          <span className="hidden sm:inline" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums whitespace-nowrap">{progress.xp} XP</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={teacherMode}
            onClick={onToggleTeacherMode}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              teacherMode
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                : 'border-[#D8D6CE] bg-white text-zinc-700 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300 dark:hover:bg-[#1E2530]'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            Teacher View: {teacherMode ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300 dark:hover:bg-[#1E2530]"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            {theme === 'dark' ? 'Light' : 'Dark'}
          </button>

          <PWAInstallButton compact />
        </div>
      </div>

      {/* Focal Anchor Hero: Clear Primary Action + Interactive Discovery Philosophy */}
      <section className="grid items-stretch gap-6 lg:grid-cols-[1.25fr_0.95fr]">
        <div className="flex flex-col justify-between py-2">
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              Active Discovery Curriculum · 8 Disciplines · {ALL_LESSONS.length} Interactive Lessons
            </p>
            <h1 className="mt-2.5 max-w-2xl font-display text-3xl font-bold tracking-tight text-zinc-900 sm:text-5xl sm:leading-[1.08] dark:text-zinc-50">
              Learn by testing ideas, not memorizing walls of text.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              Every lesson begins with a paradox, asks you to predict first, hands you a live mathematical or scientific simulation, and reveals how each law connects across STEM and 13.8 billion years of Big History.
            </p>
          </div>

          <div className="mt-6 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenLesson(nextLesson.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 whitespace-nowrap dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
              >
                <span>{completedCount > 0 ? 'Continue Next Discovery' : 'Start First Discovery'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setTrackFilter('explorer');
                  document.getElementById('subjects-heading')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/80 bg-amber-50 px-3.5 py-2.5 text-sm font-semibold text-amber-900 transition-colors hover:bg-amber-100/80 whitespace-nowrap dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-950/70"
              >
                <Sparkles className="h-4 w-4" />
                <span>Explorer Missions ({completedExplorers}/8)</span>
              </button>
              <button
                type="button"
                onClick={onOpenConnections}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8D6CE] bg-white px-3.5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 whitespace-nowrap dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200 dark:hover:bg-[#1E2530]"
              >
                View Big History Web
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenSubject('math')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-300/80 bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-900 transition-colors hover:bg-blue-100/80 whitespace-nowrap dark:border-blue-700/60 dark:bg-blue-950/40 dark:text-blue-200 dark:hover:bg-blue-950/70"
              >
                <span>Self-Paced Math ({completedMathCourse}/{MATH_COURSE_LESSONS.length})</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSubject('cs')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-teal-300/80 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-900 transition-colors hover:bg-teal-100/80 whitespace-nowrap dark:border-teal-700/60 dark:bg-teal-950/40 dark:text-teal-200 dark:hover:bg-teal-950/70"
              >
                <span>Self-Paced CS ({completedCsCourse}/{CS_COURSE_LESSONS.length})</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSubject('ce')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-300/80 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-900 transition-colors hover:bg-indigo-100/80 whitespace-nowrap dark:border-indigo-700/60 dark:bg-indigo-950/40 dark:text-indigo-200 dark:hover:bg-indigo-950/70"
              >
                <span>Self-Paced CompEng ({completedCeCourse}/{CE_COURSE_LESSONS.length})</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSubject('physics')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-violet-300/80 bg-violet-50 px-3.5 py-2 text-xs font-semibold text-violet-900 transition-colors hover:bg-violet-100/80 whitespace-nowrap dark:border-violet-700/60 dark:bg-violet-950/40 dark:text-violet-200 dark:hover:bg-violet-950/70"
              >
                <span>Self-Paced Physics ({completedPhysicsCourse}/{PHYSICS_COURSE_LESSONS.length})</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSubject('chemistry')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300/80 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900 transition-colors hover:bg-emerald-100/80 whitespace-nowrap dark:border-emerald-700/60 dark:bg-emerald-950/40 dark:text-emerald-200 dark:hover:bg-emerald-950/70"
              >
                <span>Self-Paced Chemistry ({completedChemistryCourse}/{CHEMISTRY_COURSE_LESSONS.length})</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenSubject('ee')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/80 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 transition-colors hover:bg-amber-100/80 whitespace-nowrap dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-950/70"
              >
                <span>Self-Paced EE ({completedEeCourse}/{EE_COURSE_LESSONS.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Single Focal Featured Lesson Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E6E4DD] bg-white p-6 dark:border-[#28303D] dark:bg-[#161B22]">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
              <span style={{ color: nextSubject.accentHex }} className="font-semibold">
                Up Next · {nextSubject.name}
              </span>
              <span className="font-mono tabular-nums">{nextLesson.durationMinutes} min · {nextLesson.steps.length} steps</span>
            </div>

            <div className="mt-4 flex items-start gap-3.5">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FAF9F6] dark:bg-[#0E1117]"
                style={{ color: nextSubject.accentHex }}
              >
                <SubjectIcon subjectId={nextSubject.id} className="h-7 w-7" />
              </div>
              <div>
                {nextLesson.badgeLabel && (
                  <span className="mb-1.5 inline-flex items-center rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-300">
                    {nextLesson.badgeLabel}
                  </span>
                )}
                <h2 className="font-display text-lg font-bold leading-snug text-zinc-900 dark:text-zinc-50">
                  {nextLesson.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {nextLesson.subtitle}
                </p>
              </div>
            </div>

            {teacherMode && (
              <div className="mt-4 border-t border-[#ECEAE4] pt-3 text-xs text-zinc-600 dark:border-[#242B37] dark:text-zinc-400">
                <div className="font-semibold text-zinc-800 dark:text-zinc-200">
                  {nextLesson.standardsTag}
                </div>
                <div className="mt-1">
                  Prerequisites: {nextLesson.prerequisites.join(', ')}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#ECEAE4] pt-4 dark:border-[#242B37]">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Interactive simulation included
            </span>
            <button
              type="button"
              onClick={() => onOpenLesson(nextLesson.id)}
              style={{ color: nextSubject.accentHex }}
              className="inline-flex items-center gap-1 text-sm font-semibold hover:underline underline-offset-4"
            >
              Launch Lesson
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 8-Subject Curriculum Grid */}
      <section className="mt-12" aria-labelledby="subjects-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="subjects-heading"
              className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
            >
              8 Interconnected Subjects
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Every subject includes both a High School Flagship lab and a playful 8th Grade Explorer mission.
            </p>
          </div>

          {/* Track Filter */}
          <div
            role="group"
            aria-label="Filter lesson track"
            className="inline-flex rounded-xl border border-[#DDDAD0] bg-white p-1 text-xs font-semibold dark:border-[#28303D] dark:bg-[#161B22]"
          >
            {(
              [
                { id: 'all', label: 'All (16)' },
                { id: 'explorer', label: '8th Grade Explorer (8)' },
                { id: 'flagship', label: 'Flagship (8)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={trackFilter === tab.id}
                onClick={() => setTrackFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 transition-colors whitespace-nowrap ${
                  trackFilter === tab.id
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SUBJECTS.map((subject) => {
            const flagship = getLessonById(subject.flagshipLessonId)!;
            const explorer = getLessonById(subject.explorerLessonId)!;
            const flagshipMastery = computeSubjectMastery(
              progress,
              flagship.id,
              flagship.steps.length
            );
            const explorerMastery = computeSubjectMastery(
              progress,
              explorer.id,
              explorer.steps.length
            );
            const combinedMastery =
              trackFilter === 'explorer'
                ? explorerMastery
                : trackFilter === 'flagship'
                  ? flagshipMastery
                  : Math.round((flagshipMastery + explorerMastery) / 2);

            const flagshipDone = Boolean(progress.lessons[flagship.id]?.completed);
            const explorerDone = Boolean(progress.lessons[explorer.id]?.completed);
            const primaryLaunchId =
              trackFilter === 'explorer' ? explorer.id : flagship.id;

            return (
              <div
                key={subject.id}
                className="group flex flex-col justify-between rounded-xl border border-[#E6E4DD] bg-white p-5 transition-colors hover:border-zinc-400 dark:border-[#28303D] dark:bg-[#161B22] dark:hover:border-zinc-500"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FAF9F6] dark:bg-[#0E1117]"
                      style={{ color: subject.accentHex }}
                    >
                      <SubjectIcon subjectId={subject.id} className="h-6 w-6" />
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                      {flagshipDone && explorerDone && (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      )}
                      <span>
                        {subject.id === 'math'
                          ? `7 modules · ${MATH_COURSE_LESSONS.length}+`
                          : subject.id === 'cs'
                            ? `5 modules · ${CS_COURSE_LESSONS.length}+`
                            : subject.id === 'ce'
                              ? `6 modules · ${CE_COURSE_LESSONS.length}+`
                              : subject.id === 'physics'
                                ? `6 modules · ${PHYSICS_COURSE_LESSONS.length}+`
                                : subject.id === 'chemistry'
                                  ? `6 modules · ${CHEMISTRY_COURSE_LESSONS.length}+`
                                  : subject.id === 'ee'
                                    ? `6 modules · ${EE_COURSE_LESSONS.length}+`
                                    : `${subject.units.length} units`}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-3.5 font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
                    {subject.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {subject.tagline}
                  </p>

                  {subject.id === 'math' && (
                    <div className="mt-3 rounded-lg border border-blue-200/80 bg-blue-50/60 px-2.5 py-2 dark:border-blue-800/50 dark:bg-blue-950/30">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-blue-900 dark:text-blue-200">
                        <span>Self-Paced Course</span>
                        <span className="font-mono tabular-nums">
                          {completedMathCourse}/{MATH_COURSE_LESSONS.length}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenSubject('math')}
                        className="mt-1 inline-flex items-center gap-1 whitespace-nowrap text-[11.5px] font-semibold text-blue-700 hover:underline underline-offset-4 dark:text-blue-300"
                      >
                        Open {MATH_COURSE_LESSONS.length}-Lesson Map
                        <ArrowRight className="h-3 w-3 shrink-0" />
                      </button>
                    </div>
                  )}

                  {subject.id === 'cs' && (
                    <div className="mt-3 rounded-lg border border-teal-200/80 bg-teal-50/60 px-2.5 py-2 dark:border-teal-800/50 dark:bg-teal-950/30">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-teal-900 dark:text-teal-200">
                        <span>Self-Paced Course</span>
                        <span className="font-mono tabular-nums">
                          {completedCsCourse}/{CS_COURSE_LESSONS.length}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenSubject('cs')}
                        className="mt-1 inline-flex items-center gap-1 whitespace-nowrap text-[11.5px] font-semibold text-teal-700 hover:underline underline-offset-4 dark:text-teal-300"
                      >
                        Open {CS_COURSE_LESSONS.length}-Lesson Map
                        <ArrowRight className="h-3 w-3 shrink-0" />
                      </button>
                    </div>
                  )}

                  {subject.id === 'ce' && (
                    <div className="mt-3 rounded-lg border border-indigo-200/80 bg-indigo-50/60 px-2.5 py-2 dark:border-indigo-800/50 dark:bg-indigo-950/30">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-indigo-900 dark:text-indigo-200">
                        <span>Virtual Workbench</span>
                        <span className="font-mono tabular-nums">
                          {completedCeCourse}/{CE_COURSE_LESSONS.length}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenSubject('ce')}
                        className="mt-1 inline-flex items-center gap-1 whitespace-nowrap text-[11.5px] font-semibold text-indigo-700 hover:underline underline-offset-4 dark:text-indigo-300"
                      >
                        Open {CE_COURSE_LESSONS.length}-Lesson Map
                        <ArrowRight className="h-3 w-3 shrink-0" />
                      </button>
                    </div>
                  )}

                  {subject.id === 'physics' && (
                    <div className="mt-3 rounded-lg border border-violet-200/80 bg-violet-50/60 px-2.5 py-2 dark:border-violet-800/50 dark:bg-violet-950/30">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-violet-900 dark:text-violet-200">
                        <span>Discovery Lab</span>
                        <span className="font-mono tabular-nums">
                          {completedPhysicsCourse}/{PHYSICS_COURSE_LESSONS.length}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenSubject('physics')}
                        className="mt-1 inline-flex items-center gap-1 whitespace-nowrap text-[11.5px] font-semibold text-violet-700 hover:underline underline-offset-4 dark:text-violet-300"
                      >
                        Open {PHYSICS_COURSE_LESSONS.length}-Lesson Map
                        <ArrowRight className="h-3 w-3 shrink-0" />
                      </button>
                    </div>
                  )}

                  {subject.id === 'chemistry' && (
                    <div className="mt-3 rounded-lg border border-emerald-200/80 bg-emerald-50/60 px-2.5 py-2 dark:border-emerald-800/50 dark:bg-emerald-950/30">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-900 dark:text-emerald-200">
                        <span>Virtual Lab</span>
                        <span className="font-mono tabular-nums">
                          {completedChemistryCourse}/{CHEMISTRY_COURSE_LESSONS.length}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenSubject('chemistry')}
                        className="mt-1 inline-flex items-center gap-1 whitespace-nowrap text-[11.5px] font-semibold text-emerald-700 hover:underline underline-offset-4 dark:text-emerald-300"
                      >
                        Open {CHEMISTRY_COURSE_LESSONS.length}-Lesson Map
                        <ArrowRight className="h-3 w-3 shrink-0" />
                      </button>
                    </div>
                  )}

                  {subject.id === 'ee' && (
                    <div className="mt-3 rounded-lg border border-amber-200/80 bg-amber-50/60 px-2.5 py-2 dark:border-amber-800/50 dark:bg-amber-950/30">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-amber-900 dark:text-amber-200">
                        <span>Virtual Workbench</span>
                        <span className="font-mono tabular-nums">
                          {completedEeCourse}/{EE_COURSE_LESSONS.length}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenSubject('ee')}
                        className="mt-1 inline-flex items-center gap-1 whitespace-nowrap text-[11.5px] font-semibold text-amber-800 hover:underline underline-offset-4 dark:text-amber-300"
                      >
                        Open {EE_COURSE_LESSONS.length}-Lesson Map
                        <ArrowRight className="h-3 w-3 shrink-0" />
                      </button>
                    </div>
                  )}

                  {/* 8th Grade Explorer Mission Slot */}
                  {trackFilter !== 'flagship' && (
                    <div className="mt-4 border-t border-[#ECEAE4] pt-3 dark:border-[#242B37]">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="inline-flex items-center rounded-full border border-amber-300/80 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-300">
                          8th Grade Explorer
                        </span>
                        <span className="font-mono text-[10.5px] text-zinc-500 dark:text-zinc-400">
                          {explorerDone ? 'Done' : `${explorer.durationMinutes} min`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenLesson(explorer.id)}
                        className="mt-1.5 text-left text-xs font-semibold text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100"
                      >
                        {explorer.title}
                      </button>
                    </div>
                  )}

                  {/* Flagship Lesson Slot */}
                  {trackFilter !== 'explorer' && (
                    <div className="mt-3 border-t border-[#ECEAE4] pt-3 dark:border-[#242B37]">
                      <div className="flex items-center justify-between text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        <span>Flagship Discovery</span>
                        <span className="font-mono text-[10.5px]">
                          {flagshipDone ? 'Done' : `${flagship.durationMinutes} min`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenLesson(flagship.id)}
                        className="mt-1 text-left text-xs font-semibold text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100"
                      >
                        {flagship.title}
                      </button>
                    </div>
                  )}

                  {teacherMode && (
                    <div className="mt-3 rounded-lg bg-[#FAF9F6] p-2.5 text-[11px] leading-relaxed text-zinc-600 dark:bg-[#0E1117] dark:text-zinc-400">
                      <div className="font-semibold text-zinc-800 dark:text-zinc-200">
                        {trackFilter === 'explorer' ? explorer.standardsTag : flagship.standardsTag}
                      </div>
                      <div className="mt-0.5">
                        Prereqs:{' '}
                        {(trackFilter === 'explorer'
                          ? explorer.prerequisites
                          : flagship.prerequisites
                        ).join(' · ')}
                      </div>
                    </div>
                  )}
                </div>

                {/* Progress Bar + Curriculum Map Link */}
                <div className="mt-4 pt-2">
                  <div className="mb-2 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                    <span>
                      {trackFilter === 'explorer'
                        ? 'Explorer Progress'
                        : trackFilter === 'flagship'
                          ? 'Flagship Mastery'
                          : 'Subject Progress'}
                    </span>
                    <span className="font-mono tabular-nums">{combinedMastery}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECEAE4] dark:bg-[#242B37]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${combinedMastery}%`,
                        backgroundColor: subject.accentHex,
                      }}
                    />
                  </div>

                  <div className="mt-3.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenSubject(subject.id)}
                      className="text-xs font-medium text-zinc-600 underline-offset-4 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
                    >
                      Curriculum Map
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLesson(primaryLaunchId)}
                      style={{ color: subject.accentHex }}
                      className="inline-flex items-center gap-1 text-xs font-semibold hover:underline underline-offset-4"
                    >
                      {trackFilter === 'explorer'
                        ? explorerDone
                          ? 'Replay Mission'
                          : 'Play Mission'
                        : flagshipDone
                          ? 'Review'
                          : 'Explore'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

