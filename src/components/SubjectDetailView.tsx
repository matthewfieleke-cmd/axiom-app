import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Layers,
  Lock,
} from 'lucide-react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import { getLessonById } from '../data/lessons';
import { computeSubjectMastery } from '../engine/progress';
import { SubjectIcon } from './SubjectIcon';
import { MathCourseMapView } from './MathCourseMapView';
import { CsCourseMapView } from './CsCourseMapView';
import { CeCourseMapView } from './CeCourseMapView';
import { PhysicsCourseMapView } from './PhysicsCourseMapView';
import { ChemistryCourseMapView } from './ChemistryCourseMapView';
import { EeCourseMapView } from './EeCourseMapView';

interface SubjectDetailViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const SubjectDetailView: React.FC<SubjectDetailViewProps> = ({
  subject,
  progress,
  teacherMode,
  onToggleTeacherMode,
  onBack,
  onOpenLesson,
}) => {
  if (subject.id === 'math') {
    return (
      <MathCourseMapView
        subject={subject}
        progress={progress}
        teacherMode={teacherMode}
        onToggleTeacherMode={onToggleTeacherMode}
        onBack={onBack}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  if (subject.id === 'cs') {
    return (
      <CsCourseMapView
        subject={subject}
        progress={progress}
        teacherMode={teacherMode}
        onToggleTeacherMode={onToggleTeacherMode}
        onBack={onBack}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  if (subject.id === 'ce') {
    return (
      <CeCourseMapView
        subject={subject}
        progress={progress}
        teacherMode={teacherMode}
        onToggleTeacherMode={onToggleTeacherMode}
        onBack={onBack}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  if (subject.id === 'physics') {
    return (
      <PhysicsCourseMapView
        subject={subject}
        progress={progress}
        teacherMode={teacherMode}
        onToggleTeacherMode={onToggleTeacherMode}
        onBack={onBack}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  if (subject.id === 'chemistry') {
    return (
      <ChemistryCourseMapView
        subject={subject}
        progress={progress}
        teacherMode={teacherMode}
        onToggleTeacherMode={onToggleTeacherMode}
        onBack={onBack}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  if (subject.id === 'ee') {
    return (
      <EeCourseMapView
        subject={subject}
        progress={progress}
        teacherMode={teacherMode}
        onToggleTeacherMode={onToggleTeacherMode}
        onBack={onBack}
        onOpenLesson={onOpenLesson}
      />
    );
  }

  const flagship = getLessonById(subject.flagshipLessonId)!;
  const explorer = getLessonById(subject.explorerLessonId)!;
  const flagshipMastery = computeSubjectMastery(progress, flagship.id, flagship.steps.length);
  const explorerMastery = computeSubjectMastery(progress, explorer.id, explorer.steps.length);
  const mastery = Math.round((flagshipMastery + explorerMastery) / 2);
  const flagshipDone = Boolean(progress.lessons[flagship.id]?.completed);
  const explorerDone = Boolean(progress.lessons[explorer.id]?.completed);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          All 8 Subjects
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

      {/* Subject Overview Header */}
      <header className="rounded-2xl border border-[#E6E4DD] bg-white p-6 sm:p-7 dark:border-[#28303D] dark:bg-[#161B22]">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
          <div className="flex items-start gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#FAF9F6] dark:bg-[#0E1117]"
              style={{ color: subject.accentHex }}
            >
              <SubjectIcon subjectId={subject.id} className="h-8 w-8" />
            </div>
            <div>
              <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Curriculum Map · {subject.units.length} Structured Units · 2 Interactive Lessons
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
                {subject.name}
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {subject.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenLesson(flagship.id)}
            style={{ backgroundColor: subject.accentHex }}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-92 whitespace-nowrap shrink-0"
          >
            <span>{flagshipDone ? 'Review Flagship Lesson' : 'Start Flagship Lesson'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#ECEAE4] pt-4 text-xs text-zinc-500 dark:border-[#242B37] dark:text-zinc-400">
          <div className="flex items-center gap-3">
            <span>
              Subject progress:{' '}
              <strong className="font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
                {mastery}%
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>{flagship.standardsTag}</span>
          </div>
          <div className="h-2 w-40 overflow-hidden rounded-full bg-[#ECEAE4] dark:bg-[#242B37]">
            <div
              className="h-full rounded-full"
              style={{ width: `${mastery}%`, backgroundColor: subject.accentHex }}
            />
          </div>
        </div>
      </header>

      {/* Featured 8th-Grade Explorer Mission Card */}
      <section className="mt-6 rounded-2xl border border-amber-300/70 bg-amber-50/45 p-5 sm:p-6 dark:border-amber-800/50 dark:bg-amber-950/20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/60 dark:text-amber-300">
                8th Grade Explorer
              </span>
              <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                {explorer.durationMinutes} min · {explorer.steps.length} steps
              </span>
            </div>
            <h2 className="mt-2 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
              {explorer.title}
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">
              {explorer.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onOpenLesson(explorer.id)}
            style={explorerDone ? undefined : { backgroundColor: subject.accentHex }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-opacity hover:opacity-92 whitespace-nowrap shrink-0 ${
              explorerDone
                ? 'border border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'text-white'
            }`}
          >
            {explorerDone ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>Completed · Replay Mission</span>
              </>
            ) : (
              <>
                <span>Play Explorer Mission</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </section>

      {/* Structured 4-5 Unit Sequence */}
      <section className="mt-8 space-y-4" aria-label={`${subject.name} curriculum units`}>
        {subject.units.map((unit) => {
          const unitLesson = unit.flagshipLessonId
            ? getLessonById(unit.flagshipLessonId)
            : undefined;
          const unitDone = unitLesson ? Boolean(progress.lessons[unitLesson.id]?.completed) : false;

          return (
            <div
              key={unit.id}
              className="rounded-xl border border-[#E6E4DD] bg-white p-5 sm:p-6 dark:border-[#28303D] dark:bg-[#161B22]"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span
                      className="font-mono font-semibold"
                      style={{ color: subject.accentHex }}
                    >
                      Unit {String(unit.number).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{unit.lessonCount} lessons</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">~{unit.estimatedHours} hrs</span>
                  </div>

                  <h2 className="mt-1.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
                    {unit.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {unit.summary}
                  </p>

                  {/* Prerequisites always clearly documented */}
                  <div className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                      Prerequisites:{' '}
                    </span>
                    {unit.prerequisites.join(' · ')}
                  </div>

                  {/* Learning Objectives expanded cleanly in Teacher / Classroom View */}
                  {teacherMode && (
                    <div className="mt-4 rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        <Layers className="h-3.5 w-3.5 text-zinc-500" />
                        <span>Learning Objectives</span>
                      </div>
                      <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                        {unit.learningObjectives.map((obj, idx) => (
                          <li key={idx}>{obj}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="shrink-0 sm:pl-4">
                  {unitLesson ? (
                    <button
                      type="button"
                      onClick={() => onOpenLesson(unitLesson.id)}
                      style={unitDone ? undefined : { backgroundColor: subject.accentHex }}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-semibold transition-opacity hover:opacity-92 whitespace-nowrap ${
                        unitDone
                          ? 'border border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'text-white'
                      }`}
                    >
                      {unitDone ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" />
                          <span>Completed · Replay</span>
                        </>
                      ) : (
                        <>
                          <span>Launch Interactive Lesson</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 dark:text-zinc-500">
                      <Lock className="h-3.5 w-3.5" />
                      <span>Curriculum Roadmap</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};
