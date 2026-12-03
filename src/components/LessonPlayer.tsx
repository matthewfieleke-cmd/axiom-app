import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  HelpCircle,
  Moon,
  RotateCcw,
  Sun,
  XCircle,
} from 'lucide-react';
import type { Lesson, LessonProgressRecord, SubjectId } from '../types/curriculum';
import { getSubjectById } from '../data/subjects';
import { ALL_LESSONS } from '../data/lessons';
import { getNextLessonInSequence } from '../engine/progress';
import { evaluateMathInput, type MathInputEvaluation } from '../engine/mathEquivalence';
import { WidgetRenderer } from './widgets/WidgetRenderer';
import { SubjectIcon } from './SubjectIcon';
import { GroundZeroDiagram } from './GroundZeroDiagram';
import { MathText, RichText } from './Term';

const SEMINAR_MODE_STORAGE_KEY = 'odyssey_seminar_mode_v1';

function readInitialSeminarMode(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(SEMINAR_MODE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

interface LessonPlayerProps {
  lesson: Lesson;
  savedProgress?: LessonProgressRecord;
  teacherMode: boolean;
  theme?: 'light' | 'dark';
  onToggleTheme?: () => void;
  onExit: (subjectId: SubjectId) => void;
  onNavigateLesson: (lessonId: string) => void;
  onStepReached: (lessonId: string, stepIndex: number) => void;
  onLessonComplete: (
    lessonId: string,
    firstTryCorrect: number,
    totalQuestions: number,
    totalSteps: number
  ) => void;
}

function getInitialStepIndex(lesson: Lesson, saved?: LessonProgressRecord): number {
  if (!saved || saved.completed) return 0;
  const candidate = saved.currentStepIndex ?? saved.highestStepIndex ?? 0;
  return Math.max(0, Math.min(lesson.steps.length - 1, candidate));
}

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  savedProgress,
  teacherMode,
  theme = 'light',
  onToggleTheme,
  onExit,
  onNavigateLesson,
  onStepReached,
  onLessonComplete,
}) => {
  const subject = getSubjectById(lesson.subjectId)!;
  const initialRestoredStep = getInitialStepIndex(lesson, savedProgress);

  const [stepIdx, setStepIdx] = useState(initialRestoredStep);
  const [resumedBannerStep, setResumedBannerStep] = useState<number | null>(
    initialRestoredStep > 0 ? initialRestoredStep : null
  );
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [submittedOptionId, setSubmittedOptionId] = useState<string | null>(null);
  const [solvedStepIds, setSolvedStepIds] = useState<Record<string, boolean>>({});
  const [attemptedStepIds, setAttemptedStepIds] = useState<Record<string, boolean>>({});
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [seminarMode, setSeminarMode] = useState<boolean>(readInitialSeminarMode);
  const [showProfessorNote, setShowProfessorNote] = useState<boolean>(readInitialSeminarMode);
  const [showHowWeKnow, setShowHowWeKnow] = useState<boolean>(readInitialSeminarMode);
  const [completed, setCompleted] = useState(false);
  const [mathInputValue, setMathInputValue] = useState('');
  const [mathInputEval, setMathInputEval] = useState<MathInputEvaluation | null>(null);
  const [showMathHint, setShowMathHint] = useState(false);

  const toggleSeminarMode = () => {
    setSeminarMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SEMINAR_MODE_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage errors in private browsing
      }
      setShowProfessorNote(next);
      setShowHowWeKnow(next);
      return next;
    });
  };

  const nextSequentialLesson = useMemo(
    () => getNextLessonInSequence(lesson, ALL_LESSONS),
    [lesson]
  );

  // Restore saved step cleanly whenever switching to another lesson
  useEffect(() => {
    const restored = getInitialStepIndex(lesson, savedProgress);
    setStepIdx(restored);
    setResumedBannerStep(restored > 0 ? restored : null);
    setSelectedOptionId(null);
    setSubmittedOptionId(null);
    setSolvedStepIds({});
    setAttemptedStepIds({});
    setFirstTryCorrectCount(0);
    setShowProfessorNote(seminarMode);
    setShowHowWeKnow(seminarMode);
    setCompleted(false);
    setMathInputValue('');
    setMathInputEval(null);
    setShowMathHint(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  useEffect(() => {
    onStepReached(lesson.id, stepIdx);
  }, [lesson.id, stepIdx, onStepReached]);

  const currentStep = lesson.steps[stepIdx] ?? lesson.steps[0];
  const totalSteps = lesson.steps.length;
  const totalQuizCount = lesson.steps.filter((s) => Boolean(s.quiz || s.mathInput)).length;
  const isQuizStep = Boolean(currentStep.quiz || currentStep.mathInput);
  const isStepSolved = !isQuizStep || Boolean(solvedStepIds[currentStep.id]);
  const hasInteractiveStage = Boolean(currentStep.widget);

  const submittedOption =
    currentStep.quiz?.options.find((o) => o.id === submittedOptionId) ?? null;

  const progressPercent = completed
    ? 100
    : Math.round(((stepIdx + (isStepSolved ? 1 : 0.35)) / totalSteps) * 100);

  const handleCheckAnswer = () => {
    if (!currentStep.quiz || !selectedOptionId) return;
    const option = currentStep.quiz.options.find((o) => o.id === selectedOptionId);
    if (!option) return;

    setSubmittedOptionId(option.id);
    const alreadyAttempted = Boolean(attemptedStepIds[currentStep.id]);
    if (!alreadyAttempted) {
      setAttemptedStepIds((prev) => ({ ...prev, [currentStep.id]: true }));
      if (option.isCorrect) {
        setFirstTryCorrectCount((c) => c + 1);
      }
    }
    if (option.isCorrect) {
      setSolvedStepIds((prev) => ({ ...prev, [currentStep.id]: true }));
    }
  };

  const handleCheckMathInput = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!currentStep.mathInput) return;
    const res = evaluateMathInput(mathInputValue, currentStep.mathInput);
    setMathInputEval(res);
    const alreadyAttempted = Boolean(attemptedStepIds[currentStep.id]);
    if (!alreadyAttempted && mathInputValue.trim()) {
      setAttemptedStepIds((prev) => ({ ...prev, [currentStep.id]: true }));
      if (res.isCorrect) {
        setFirstTryCorrectCount((c) => c + 1);
      }
    }
    if (res.isCorrect) {
      setSolvedStepIds((prev) => ({ ...prev, [currentStep.id]: true }));
    }
  };

  const resetStepInteractionState = (nextSeminarMode = seminarMode) => {
    setSelectedOptionId(null);
    setSubmittedOptionId(null);
    setShowProfessorNote(nextSeminarMode);
    setMathInputValue('');
    setMathInputEval(null);
    setShowMathHint(false);
  };

  const handleAdvance = () => {
    setResumedBannerStep(null);
    if (stepIdx + 1 < totalSteps) {
      setStepIdx((prev) => prev + 1);
      resetStepInteractionState();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setCompleted(true);
      onLessonComplete(lesson.id, firstTryCorrectCount, totalQuizCount, totalSteps);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrevious = () => {
    setResumedBannerStep(null);
    if (stepIdx > 0) {
      setStepIdx((prev) => prev - 1);
      resetStepInteractionState();
    }
  };

  // Keyboard shortcuts: Alt+ArrowLeft / Alt+ArrowRight for rapid navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowLeft' && !completed && stepIdx > 0) {
        e.preventDefault();
        setResumedBannerStep(null);
        setStepIdx((prev) => prev - 1);
        resetStepInteractionState();
      } else if (e.key === 'ArrowRight' && !completed && (isStepSolved || seminarMode) && stepIdx + 1 < totalSteps) {
        e.preventDefault();
        setResumedBannerStep(null);
        setStepIdx((prev) => prev + 1);
        resetStepInteractionState();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completed, stepIdx, isStepSolved, seminarMode, totalSteps]);

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#10253A] dark:bg-[#0B1623] dark:text-[#F3EFE6]">
      <a
        href="#lesson-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-[#10253A] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to lesson content
      </a>

      {/* Compact Odyssey Route Progress Header (<= 52px tall for maximum stage room) */}
      <header className="sticky top-0 z-30 border-b border-[#DDD5C5] bg-[#F6F2E9]/95 backdrop-blur-sm dark:border-[#243A52] dark:bg-[#0B1623]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <button
            type="button"
            onClick={() => onExit(lesson.subjectId)}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#42586E] transition-colors hover:text-[#10253A] whitespace-nowrap shrink-0 sm:text-sm dark:text-[#A5B8CB] dark:hover:text-[#F3EFE6]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{subject.shortName}</span>
          </button>

          {/* Odyssey Connected Waypoint Track */}
          <div
            className="flex flex-1 items-center justify-center gap-1 max-w-md"
            role="navigation"
            aria-label={`Lesson route progress: ${progressPercent}%`}
          >
            {lesson.steps.map((s, idx) => {
              const isDone =
                completed || idx < stepIdx || (idx === stepIdx && isStepSolved && !isQuizStep);
              const isCurrent = !completed && idx === stepIdx;
              const isReachable =
                seminarMode || completed || idx <= Math.max(stepIdx, savedProgress?.highestStepIndex ?? 0);

              return (
                <React.Fragment key={s.id}>
                  <button
                    type="button"
                    disabled={!isReachable}
                    title={`Step ${idx + 1}: ${s.phase} — ${s.title}`}
                    aria-label={`Step ${idx + 1} of ${totalSteps}: ${s.phase}${isCurrent ? ' (current)' : isDone ? ' (completed)' : seminarMode ? ' (jump directly)' : ''}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => {
                      if (isReachable) {
                        setCompleted(false);
                        setResumedBannerStep(null);
                        setStepIdx(idx);
                        resetStepInteractionState();
                      }
                    }}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-mono font-bold transition-colors ${
                      isCurrent
                        ? 'bg-[#C47A14] text-white ring-2 ring-[#C47A14]/30 dark:bg-[#F59E0B] dark:text-[#0B1623] dark:ring-[#F59E0B]/30'
                        : isDone
                          ? 'bg-[#0F766E] text-white hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:text-[#0B1623]'
                          : seminarMode
                            ? 'border border-[#0F766E]/55 bg-[#FCFBF7] text-[#10253A] hover:border-[#0F766E] hover:bg-[#EFE9DC] dark:border-[#2DD4BF]/50 dark:bg-[#122234] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]'
                            : 'border border-[#B8AE9B] bg-[#FCFBF7] text-[#42586E] disabled:opacity-60 dark:border-[#36506B] dark:bg-[#122234] dark:text-[#A5B8CB]'
                    }`}
                  >
                    {isDone && !isCurrent ? <Check className="h-3 w-3" aria-hidden="true" /> : idx + 1}
                  </button>
                  {idx < lesson.steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`h-[2px] flex-1 rounded-full ${
                        idx < stepIdx || completed
                          ? 'bg-[#0F766E] dark:bg-[#2DD4BF]'
                          : 'bg-[#DDD5C5] dark:bg-[#243A52]'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="font-mono text-xs font-medium tabular-nums text-[#42586E] whitespace-nowrap dark:text-[#A5B8CB]">
              {completed ? 'Done' : `${stepIdx + 1} / ${totalSteps}`}
            </span>
            <button
              type="button"
              data-testid="seminar-mode-toggle"
              aria-pressed={seminarMode}
              onClick={toggleSeminarMode}
              title={
                seminarMode
                  ? 'Seminar Mode active: formal notes auto-open and all steps are unlocked for direct jumping'
                  : 'Enable Seminar Mode to auto-expand formal derivations and unlock non-linear step jumping'
              }
              aria-label={seminarMode ? 'Disable Seminar Mode' : 'Enable Seminar Mode'}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 sm:px-2.5 ${
                seminarMode
                  ? 'border-[#C47A14] bg-[#FEF7EC] text-[#9A5B0B] hover:bg-[#FDECC8] dark:border-[#F59E0B] dark:bg-[#2B1F0E] dark:text-[#FBBF24] dark:hover:bg-[#3A2912]'
                  : 'border-[#DDD5C5] bg-[#FCFBF7] text-[#42586E] hover:bg-[#EFE9DC] hover:text-[#10253A] dark:border-[#243A52] dark:bg-[#122234] dark:text-[#A5B8CB] dark:hover:bg-[#182C42] dark:hover:text-[#F3EFE6]'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Seminar</span>
            </button>
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DDD5C5] bg-[#FCFBF7] text-[#10253A] transition-colors hover:bg-[#EFE9DC] dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
              >
                {theme === 'dark' ? (
                  <Sun className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                ) : (
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      <main
        id="lesson-main"
        className={`mx-auto px-4 sm:px-6 ${
          hasInteractiveStage && !completed
            ? 'max-w-5xl py-4 sm:py-5'
            : 'max-w-3xl py-6 sm:py-8'
        }`}
      >
        {resumedBannerStep !== null && !completed && (
          <div
            data-testid="lesson-resumed-banner"
            className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C47A14]/45 bg-[#FEF7EC] px-3.5 py-2 text-xs text-[#10253A] dark:border-[#F59E0B]/40 dark:bg-[#1A2D42] dark:text-[#F3EFE6]"
          >
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="h-2 w-2 rounded-full bg-[#C47A14] dark:bg-[#F59E0B]" aria-hidden="true" />
              Resumed where you left off (Step {resumedBannerStep + 1} of {totalSteps}).
            </span>
            <button
              type="button"
              onClick={() => {
                setResumedBannerStep(null);
                setStepIdx(0);
                resetStepInteractionState();
              }}
              className="inline-flex items-center gap-1 font-semibold text-[#0F766E] underline-offset-4 hover:underline dark:text-[#2DD4BF]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Start from Step 1
            </button>
          </div>
        )}

        {teacherMode && !completed && (
          <details className="mb-4 rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] px-4 py-2.5 dark:border-[#243A52] dark:bg-[#122234]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
              <span className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                <span>Teacher Guide</span>
                <span aria-hidden="true">·</span>
                <span className="font-normal text-[#42586E] dark:text-[#A5B8CB]">
                  {lesson.standardsTag}
                </span>
              </span>
              <span className="text-[11px] font-medium text-[#42586E] dark:text-[#A5B8CB]">
                Objectives ({lesson.learningObjectives.length})
              </span>
            </summary>
            <ul className="mt-2.5 list-disc space-y-1 border-t border-[#E5DFD2] pt-2.5 pl-5 text-xs text-[#42586E] dark:border-[#1D3045] dark:text-[#A5B8CB]">
              {lesson.learningObjectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </details>
        )}

        {!completed ? (
          <article key={currentStep.id}>
            {/* Step Kicker (unboxed, clean typography) */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#42586E] dark:text-[#A5B8CB]">
              <span className="font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                {lesson.courseCode ? `${subject.name} · ${lesson.courseCode}` : subject.name}
              </span>
              {lesson.badgeLabel && lesson.badgeLabel !== lesson.courseCode && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    data-testid="explorer-pill-badge"
                    className="font-semibold text-[#B45309] dark:text-[#FBBF24]"
                  >
                    {lesson.badgeLabel}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>
                {currentStep.phase === 'Ground Zero'
                  ? 'Ground Zero · Start Here'
                  : `Step ${stepIdx + 1} of ${totalSteps}: ${currentStep.phase}`}
              </span>
            </div>

            <h1
              className={`mt-1.5 font-display font-bold tracking-tight text-[#10253A] text-balance dark:text-[#F3EFE6] ${
                hasInteractiveStage ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              <RichText text={currentStep.title} />
            </h1>

            {/* Compact Central Question when NOT competing with an interactive stage */}
            {lesson.track === 'course' && stepIdx === 0 && lesson.centralQuestion && !hasInteractiveStage && (
              <div className="mt-3 rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] px-4 py-3 text-xs text-[#42586E] dark:border-[#243A52] dark:bg-[#122234] dark:text-[#A5B8CB]">
                <span className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                  Central Question:{' '}
                </span>
                <RichText text={lesson.centralQuestion} />
                {lesson.observableOutcome && (
                  <div className="mt-1">
                    <span className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                      Goal:{' '}
                    </span>
                    <RichText text={lesson.observableOutcome} />
                  </div>
                )}
              </div>
            )}

            {currentStep.groundZero ? (
              <section
                className="mt-4 space-y-4 rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-5 sm:p-6 dark:border-[#243A52] dark:bg-[#122234]"
                data-testid="ground-zero-card"
              >
                <div className="rounded-xl border border-[#E5DFD2] bg-[#F6F2E9] px-4 py-3.5 dark:border-[#1D3045] dark:bg-[#0B1623]">
                  <div className="font-mono text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                    Real-World Anchor
                  </div>
                  <p className="mt-1 text-base leading-relaxed text-[#10253A] dark:text-[#F3EFE6]">
                    <RichText text={currentStep.groundZero.realWorldAnchor} />
                  </p>
                </div>

                <div>
                  <h2 className="font-mono text-xs font-semibold text-[#42586E] dark:text-[#A5B8CB]">
                    The Core Principle
                  </h2>
                  <p className="mt-1.5 text-base leading-relaxed text-[#10253A]/90 dark:text-[#F3EFE6]/90">
                    <RichText text={currentStep.groundZero.basicPrinciple} />
                  </p>
                </div>

                <GroundZeroDiagram
                  diagramId={currentStep.groundZero.diagramId}
                  accentColor="#0F766E"
                  caption={currentStep.groundZero.diagramCaption}
                />

                <p className="text-xs text-[#42586E] dark:text-[#A5B8CB]">
                  Tip: Tap any{' '}
                  <span className="underline decoration-dotted underline-offset-4">
                    dotted word
                  </span>{' '}
                  for a quick plain-English definition.
                </p>
              </section>
            ) : (
              <div
                className={`leading-relaxed text-[#42586E] dark:text-[#CBD5E1] ${
                  hasInteractiveStage ? 'mt-2 text-sm sm:text-[15px]' : 'mt-3 text-base'
                }`}
              >
                <RichText text={currentStep.prompt} />
              </div>
            )}

            {/* STAGE-FIRST: Render Live Interactive Simulation / Workbench right away */}
            {currentStep.widget && (
              <div className="mt-3.5" data-testid="lesson-interactive-stage">
                <WidgetRenderer
                  key={`${currentStep.id}-${currentStep.widget.type}`}
                  config={currentStep.widget}
                  accentColor={subject.accentHex}
                />
              </div>
            )}

            {/* Formula Reveal Plate */}
            {currentStep.formulaReveal && (
              <div
                data-testid="formula-reveal-plate"
                className="mt-4 rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] px-5 py-4 text-center shadow-[0_1px_0_rgba(16,37,58,0.04)] dark:border-[#243A52] dark:bg-[#122234]"
              >
                <div className="font-mono text-[11px] font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
                  Core Relationship
                </div>
                <div className="mt-1.5 overflow-x-auto font-mono text-base font-semibold tracking-tight text-[#10253A] sm:text-lg dark:text-[#F3EFE6]">
                  <MathText text={currentStep.formulaReveal.equation} />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                  <RichText text={currentStep.formulaReveal.caption} />
                </p>
              </div>
            )}

            {/* Insight Callout */}
            {currentStep.insightCallout && (
              <div className="mt-4 rounded-xl border border-[#DDD5C5] bg-[#EFE9DC]/75 px-4 py-3.5 text-sm leading-relaxed text-[#10253A] dark:border-[#243A52] dark:bg-[#182C42] dark:text-[#F3EFE6]">
                <RichText text={currentStep.insightCallout} />
              </div>
            )}

            {/* Step-by-Step Worked Example */}
            {currentStep.workedExample && (
              <section
                data-testid="worked-example-card"
                className="mt-4 rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-5 dark:border-[#243A52] dark:bg-[#122234]"
              >
                <div className="font-mono text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  Worked Example · Why Each Step Works
                </div>
                <h2 className="mt-1 font-display text-base font-bold text-[#10253A] dark:text-[#F3EFE6]">
                  <RichText text={currentStep.workedExample.title} />
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                  <RichText text={currentStep.workedExample.problem} />
                </p>

                <ol className="mt-3.5 space-y-2.5">
                  {currentStep.workedExample.steps.map((ws, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 rounded-xl border border-[#E5DFD2] bg-[#F6F2E9] px-4 py-3 dark:border-[#1D3045] dark:bg-[#0B1623]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EFE9DC] font-mono text-[11px] font-bold text-[#0F766E] dark:bg-[#182C42] dark:text-[#2DD4BF]"
                      >
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="overflow-x-auto font-mono text-sm font-bold text-[#10253A] dark:text-[#F3EFE6]">
                          <MathText text={ws.expression} />
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                          <RichText text={ws.explanation} />
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="mt-3.5 rounded-lg bg-[#EFE9DC] px-3.5 py-2.5 text-xs font-medium leading-relaxed text-[#10253A] dark:bg-[#182C42] dark:text-[#F3EFE6]">
                  <strong>Key takeaway:</strong>{' '}
                  <RichText text={currentStep.workedExample.takeaway} />
                </div>
              </section>
            )}

            {/* Inline Big History Connection */}
            {currentStep.bigHistoryBadge && (
              <div
                data-testid="step-bighistory-badge"
                className="mt-4 rounded-xl border border-[#C47A14]/45 bg-[#FEF7EC] px-4 py-3.5 dark:border-[#F59E0B]/40 dark:bg-[#1A2D42]"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#B45309] dark:text-[#FBBF24]">
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{currentStep.bigHistoryBadge.title}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[#10253A] dark:text-[#F3EFE6]">
                  <RichText text={currentStep.bigHistoryBadge.summary} />
                </p>
              </div>
            )}

            {/* Diagnostic Multiple-Choice Quiz */}
            {currentStep.quiz && (
              <section
                className="mt-5 rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-5 dark:border-[#243A52] dark:bg-[#122234]"
                aria-label="Interactive knowledge check"
              >
                <h2 className="font-display text-base font-bold text-[#10253A] dark:text-[#F3EFE6]">
                  <RichText text={currentStep.quiz.prompt} />
                </h2>

                <div className="mt-3 space-y-2.5">
                  {currentStep.quiz.options.map((opt) => {
                    const isSelected = selectedOptionId === opt.id;
                    const isSubmittedThis = submittedOptionId === opt.id;
                    const showCorrect = isSubmittedThis && opt.isCorrect;
                    const showWrong = isSubmittedThis && !opt.isCorrect;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          setSelectedOptionId(opt.id);
                          if (submittedOptionId && !solvedStepIds[currentStep.id]) {
                            setSubmittedOptionId(null);
                          }
                        }}
                        className={`flex w-full items-start justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors ${
                          showCorrect
                            ? 'border-[#0F766E] bg-[#0F766E]/10 dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/12'
                            : showWrong
                              ? 'border-[#C47A14] bg-[#FEF7EC] dark:border-[#F59E0B] dark:bg-[#451A03]/45'
                              : isSelected
                                ? 'border-[#10253A] bg-[#F6F2E9] ring-1 ring-[#10253A] dark:border-[#F3EFE6] dark:bg-[#182C42] dark:ring-[#F3EFE6]'
                                : 'border-[#DDD5C5] bg-[#FCFBF7] hover:border-[#0F766E] dark:border-[#243A52] dark:bg-[#0B1623] dark:hover:border-[#2DD4BF]'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-medium text-[#10253A] dark:text-[#F3EFE6]">
                            <RichText text={opt.label} />
                          </div>
                          {opt.sublabel && (
                            <div className="mt-0.5 font-mono text-xs text-[#42586E] dark:text-[#A5B8CB]">
                              {opt.sublabel}
                            </div>
                          )}
                        </div>
                        {showCorrect && (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" aria-label="Correct" />
                        )}
                        {showWrong && (
                          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309] dark:text-[#FBBF24]" aria-label="Try again" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submittedOption && (
                  <div
                    role="status"
                    className={`mt-4 rounded-xl border px-4 py-3.5 text-sm leading-relaxed ${
                      submittedOption.isCorrect
                        ? 'border-[#0F766E]/40 bg-[#0F766E]/10 text-[#10253A] dark:border-[#2DD4BF]/40 dark:bg-[#2DD4BF]/12 dark:text-[#F3EFE6]'
                        : 'border-[#C47A14]/45 bg-[#FEF7EC] text-[#10253A] dark:border-[#F59E0B]/40 dark:bg-[#451A03]/35 dark:text-[#F3EFE6]'
                    }`}
                  >
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-bold">
                      {submittedOption.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                          <span className="text-[#0F766E] dark:text-[#2DD4BF]">Insight Confirmed</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-[#B45309] dark:text-[#FBBF24]" aria-hidden="true" />
                          <span className="text-[#B45309] dark:text-[#FBBF24]">
                            {lesson.track === 'explorer'
                              ? 'Good guess — look closely and try again'
                              : 'Check this idea — try another option'}
                          </span>
                        </>
                      )}
                    </div>
                    <div>
                      <RichText text={submittedOption.feedback} />
                    </div>
                  </div>
                )}

                {!isStepSolved && (
                  <div className="mt-4">
                    <button
                      type="button"
                      disabled={!selectedOptionId}
                      onClick={handleCheckAnswer}
                      className="min-h-[42px] rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] disabled:cursor-not-allowed disabled:bg-[#B8AE9B] disabled:opacity-60 dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4] dark:disabled:bg-[#36506B] dark:disabled:text-[#A5B8CB]"
                    >
                      Check Answer
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* Equivalent-Answer Free-Response Math Input */}
            {currentStep.mathInput && (
              <section
                className="mt-5 rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-5 dark:border-[#243A52] dark:bg-[#122234]"
                aria-label="Free-response mathematical check"
                data-testid="math-input-section"
              >
                <h2 className="font-display text-base font-bold text-[#10253A] dark:text-[#F3EFE6]">
                  <RichText text={currentStep.mathInput.prompt} />
                </h2>
                <p className="mt-1 text-xs text-[#42586E] dark:text-[#A5B8CB]">
                  Equivalent forms are accepted automatically (fractions, decimals, or algebraically equivalent expressions).
                </p>

                <form onSubmit={handleCheckMathInput} className="mt-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative flex-1 min-w-[180px]">
                      <input
                        type="text"
                        inputMode="text"
                        aria-label="Your mathematical answer"
                        data-testid="math-answer-input"
                        value={mathInputValue}
                        onChange={(e) => {
                          setMathInputValue(e.target.value);
                          if (mathInputEval && !mathInputEval.isCorrect) {
                            setMathInputEval(null);
                          }
                        }}
                        placeholder={currentStep.mathInput.placeholder ?? 'Type your answer...'}
                        className="w-full rounded-xl border border-[#DDD5C5] bg-[#F6F2E9] px-4 py-2.5 font-mono text-sm font-semibold text-[#10253A] focus:border-[#0F766E] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6] dark:focus:border-[#2DD4BF]"
                      />
                      {currentStep.mathInput.unitSuffix && (
                        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-medium text-[#42586E] dark:text-[#A5B8CB]">
                          {currentStep.mathInput.unitSuffix}
                        </span>
                      )}
                    </div>

                    {!isStepSolved && (
                      <button
                        type="submit"
                        data-testid="check-math-input-btn"
                        disabled={!mathInputValue.trim()}
                        className="min-h-[42px] rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] disabled:cursor-not-allowed disabled:bg-[#B8AE9B] disabled:opacity-60 dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
                      >
                        Check Answer
                      </button>
                    )}

                    <button
                      type="button"
                      data-testid="toggle-math-hint-btn"
                      aria-expanded={showMathHint}
                      onClick={() => setShowMathHint((h) => !h)}
                      className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-[#DDD5C5] bg-[#F6F2E9] px-3 py-2 text-xs font-semibold text-[#10253A] hover:bg-[#EFE9DC] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
                    >
                      <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      {showMathHint ? 'Hide Hint' : 'Hint'}
                    </button>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {(currentStep.mathInput.keypad ?? ['/', '-', '.', '%', 'x']).map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => setMathInputValue((v) => `${v}${sym}`)}
                        className="min-h-[32px] min-w-[32px] rounded-lg border border-[#DDD5C5] bg-[#F6F2E9] px-2.5 py-1 font-mono text-xs font-semibold text-[#10253A] hover:bg-[#EFE9DC] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                </form>

                {showMathHint && (
                  <div
                    data-testid="math-hint-box"
                    className="mt-3 rounded-xl border border-[#0F766E]/35 bg-[#0F766E]/10 px-4 py-3 text-xs leading-relaxed text-[#10253A] dark:border-[#2DD4BF]/35 dark:bg-[#2DD4BF]/10 dark:text-[#F3EFE6]"
                  >
                    <strong>Hint:</strong> <RichText text={currentStep.mathInput.hint} />
                  </div>
                )}

                {mathInputEval && (
                  <div
                    role="status"
                    data-testid="math-input-feedback"
                    className={`mt-4 rounded-xl border px-4 py-3.5 text-sm leading-relaxed ${
                      mathInputEval.isCorrect
                        ? 'border-[#0F766E]/40 bg-[#0F766E]/10 text-[#10253A] dark:border-[#2DD4BF]/40 dark:bg-[#2DD4BF]/12 dark:text-[#F3EFE6]'
                        : 'border-[#C47A14]/45 bg-[#FEF7EC] text-[#10253A] dark:border-[#F59E0B]/40 dark:bg-[#451A03]/35 dark:text-[#F3EFE6]'
                    }`}
                  >
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-bold">
                      {mathInputEval.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                          <span className="text-[#0F766E] dark:text-[#2DD4BF]">Verified</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-[#B45309] dark:text-[#FBBF24]" aria-hidden="true" />
                          <span className="text-[#B45309] dark:text-[#FBBF24]">
                            Pause &amp; reconsider — try again
                          </span>
                        </>
                      )}
                    </div>
                    <div>
                      <RichText text={mathInputEval.feedback} />
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Collapsible Seminar / "Go Deeper" Field Note */}
            {currentStep.professorNote && (
              <div
                data-testid="seminar-note-card"
                className={`mt-4 rounded-xl border bg-[#FCFBF7] dark:bg-[#122234] ${
                  seminarMode
                    ? 'border-[#C47A14]/50 dark:border-[#F59E0B]/45'
                    : 'border-[#DDD5C5] dark:border-[#243A52]'
                }`}
              >
                <button
                  type="button"
                  data-testid="seminar-note-toggle"
                  aria-expanded={showProfessorNote}
                  onClick={() => setShowProfessorNote((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-[#10253A] transition-colors hover:bg-[#EFE9DC]/60 dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
                >
                  <span className="flex items-center gap-2">
                    {seminarMode ? (
                      <GraduationCap className="h-4 w-4 shrink-0 text-[#C47A14] dark:text-[#F59E0B]" aria-hidden="true" />
                    ) : (
                      <BookOpen className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                    )}
                    <span>
                      <span className="font-mono text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                        {seminarMode ? 'Seminar Note · ' : 'Go Deeper · '}
                      </span>
                      <RichText text={currentStep.professorNote.title} />
                    </span>
                  </span>
                  {showProfessorNote ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-[#42586E] dark:text-[#A5B8CB]" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#42586E] dark:text-[#A5B8CB]" aria-hidden="true" />
                  )}
                </button>

                {showProfessorNote && (
                  <div className="border-t border-[#E5DFD2] px-4 py-4 text-sm leading-relaxed text-[#42586E] dark:border-[#1D3045] dark:text-[#CBD5E1]">
                    {currentStep.professorNote.formula && (
                      <div className="mb-3.5 rounded-lg border border-[#E5DFD2] bg-[#F6F2E9] px-3.5 py-2.5 dark:border-[#1D3045] dark:bg-[#0B1623]">
                        <div className="font-mono text-[10px] font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
                          Formal Formulation
                        </div>
                        <div className="mt-1 overflow-x-auto font-mono text-xs font-semibold text-[#10253A] sm:text-[13px] dark:text-[#F3EFE6]">
                          <MathText text={currentStep.professorNote.formula} />
                        </div>
                      </div>
                    )}
                    <div className="leading-relaxed">
                      <RichText text={currentStep.professorNote.body} />
                    </div>
                    {currentStep.professorNote.dimensionalOrEngineeringNote && (
                      <div className="mt-3.5 border-t border-[#E5DFD2] pt-3 text-xs leading-relaxed text-[#42586E] dark:border-[#1D3045] dark:text-[#A5B8CB]">
                        <strong className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                          Assumptions &amp; Regime of Validity:{' '}
                        </strong>
                        <RichText text={currentStep.professorNote.dimensionalOrEngineeringNote} />
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Collapsible "How we know" Scholarly Evidence & Primary Sources Drawer */}
            {(() => {
              const activeHowWeKnow =
                currentStep.howWeKnow ??
                (!currentStep.groundZero ? lesson.howWeKnow : undefined);
              if (!activeHowWeKnow) return null;
              return (
                <div
                  data-testid="how-we-know-card"
                  className="mt-4 rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] dark:border-[#243A52] dark:bg-[#122234]"
                >
                  <button
                    type="button"
                    data-testid="how-we-know-toggle"
                    aria-expanded={showHowWeKnow}
                    onClick={() => setShowHowWeKnow((prev) => !prev)}
                    className="flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-[#10253A] transition-colors hover:bg-[#EFE9DC]/60 dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <FileText className="h-4 w-4 shrink-0 text-[#C47A14] dark:text-[#F59E0B]" aria-hidden="true" />
                      <span className="truncate">
                        <span className="font-mono text-xs font-semibold text-[#C47A14] dark:text-[#F59E0B]">
                          How we know ·{' '}
                        </span>
                        <span className="text-[#10253A] dark:text-[#F3EFE6]">
                          {activeHowWeKnow.dataLabel}
                        </span>
                      </span>
                    </span>
                    {showHowWeKnow ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#42586E] dark:text-[#A5B8CB]" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#42586E] dark:text-[#A5B8CB]" aria-hidden="true" />
                    )}
                  </button>

                  {showHowWeKnow && (
                    <div className="border-t border-[#E5DFD2] px-4 py-4 text-xs leading-relaxed text-[#42586E] space-y-3.5 dark:border-[#1D3045] dark:text-[#CBD5E1]">
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                          What the evidence establishes
                        </div>
                        <p className="mt-1 text-sm text-[#10253A] dark:text-[#F3EFE6] leading-relaxed">
                          {activeHowWeKnow.whatItEstablishes}
                        </p>
                      </div>

                      {activeHowWeKnow.datingMethod && (
                        <div className="border-t border-[#E5DFD2] pt-3 dark:border-[#1D3045]">
                          <div className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                            How dates &amp; measurements were obtained
                          </div>
                          <p className="mt-1 leading-relaxed">{activeHowWeKnow.datingMethod}</p>
                        </div>
                      )}

                      <div className="border-t border-[#E5DFD2] pt-3 dark:border-[#1D3045]">
                        <div className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#B45309] dark:text-[#FBBF24]">
                          What remains uncertain or open
                        </div>
                        <p className="mt-1 leading-relaxed">{activeHowWeKnow.whatRemainsUncertain}</p>
                      </div>

                      {activeHowWeKnow.analogyLimit && (
                        <div
                          data-testid="how-we-know-analogy-limit"
                          className="border-t border-[#E5DFD2] pt-3 dark:border-[#1D3045]"
                        >
                          <div className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                            Where common analogies break down
                          </div>
                          <p className="mt-1 leading-relaxed">{activeHowWeKnow.analogyLimit}</p>
                        </div>
                      )}

                      {activeHowWeKnow.competingInterpretations &&
                        activeHowWeKnow.competingInterpretations.length > 0 && (
                          <div className="border-t border-[#E5DFD2] pt-3 space-y-2 dark:border-[#1D3045]">
                            <div className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                              Weighing interpretations proportionally
                            </div>
                            <div className="space-y-2">
                              {activeHowWeKnow.competingInterpretations.map((interp, idx) => (
                                <div
                                  key={idx}
                                  className="rounded-lg border border-[#E5DFD2] bg-[#F6F2E9]/70 p-2.5 dark:border-[#1D3045] dark:bg-[#0B1623]/70"
                                >
                                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <span className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                                      {interp.claim}
                                    </span>
                                    <span className="font-mono text-[10px] font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                                      {interp.supportLevel}
                                    </span>
                                  </div>
                                  <p className="mt-1 text-[11px] leading-relaxed">
                                    {interp.evidenceSummary}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      <div className="border-t border-[#E5DFD2] pt-3 space-y-1.5 dark:border-[#1D3045]">
                        <div className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                          Credible primary sources &amp; archives
                        </div>
                        <ul className="space-y-1.5">
                          {activeHowWeKnow.sources.map((src, idx) => (
                            <li key={idx} className="flex items-start justify-between gap-2">
                              <div>
                                <a
                                  href={src.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-medium text-[#0F766E] underline-offset-2 hover:underline dark:text-[#2DD4BF] inline-flex items-center gap-1"
                                >
                                  <span>{src.citation}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                                </a>
                                <span className="block text-[11px] text-[#42586E] dark:text-[#94A3B8]">
                                  {src.institutionOrJournal}
                                </span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Step Navigation Footer */}
            <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#DDD5C5] pt-5 dark:border-[#243A52]">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={handlePrevious}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] px-4 py-2 text-sm font-medium text-[#10253A] transition-colors hover:bg-[#EFE9DC] disabled:opacity-40 whitespace-nowrap dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </button>

              <button
                type="button"
                disabled={!isStepSolved}
                onClick={handleAdvance}
                data-testid="lesson-continue-btn"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F766E] px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] disabled:cursor-not-allowed disabled:bg-[#B8AE9B] disabled:opacity-55 whitespace-nowrap dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4] dark:disabled:bg-[#36506B] dark:disabled:text-[#A5B8CB]"
              >
                <span>{stepIdx + 1 === totalSteps ? 'Complete Lesson' : 'Continue'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        ) : (
          /* Lesson Complete + Next Lesson & Cross-Disciplinary Screen */
          <section className="space-y-6" data-testid="lesson-complete-view">
            <div className="rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-6 sm:p-8 dark:border-[#243A52] dark:bg-[#122234]">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623]">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <div className="font-mono text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                    Waypoint Completed · {subject.name}
                    {lesson.courseCode ? ` · ${lesson.courseCode}` : ''}
                  </div>
                  <h1 className="font-display text-2xl font-bold text-[#10253A] dark:text-[#F3EFE6]">
                    {lesson.title}
                  </h1>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[#E5DFD2] pt-5 dark:border-[#1D3045]">
                <div>
                  <div className="text-xs text-[#42586E] dark:text-[#A5B8CB]">Steps Completed</div>
                  <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#10253A] dark:text-[#F3EFE6]">
                    {totalSteps} / {totalSteps}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#42586E] dark:text-[#A5B8CB]">First-Try Insights</div>
                  <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#10253A] dark:text-[#F3EFE6]">
                    {firstTryCorrectCount} / {totalQuizCount}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#42586E] dark:text-[#A5B8CB]">Progress Earned</div>
                  <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#0F766E] dark:text-[#2DD4BF]">
                    +{100 + firstTryCorrectCount * 15} XP
                  </div>
                </div>
              </div>

              {/* Primary Next Lesson Action */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DFD2] pt-5 dark:border-[#1D3045]">
                <button
                  type="button"
                  onClick={() => onExit(lesson.subjectId)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#DDD5C5] bg-[#F6F2E9] px-4 py-2 text-sm font-medium text-[#10253A] hover:bg-[#EFE9DC] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back to {subject.name} Route
                </button>

                {nextSequentialLesson ? (
                  <button
                    type="button"
                    data-testid="next-lesson-btn"
                    onClick={() => onNavigateLesson(nextSequentialLesson.id)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
                  >
                    <span>
                      Next Lesson
                      {nextSequentialLesson.courseCode
                        ? `: ${nextSequentialLesson.courseCode}`
                        : ''}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : lesson.connections[0]?.targetLessonId ? (
                  <button
                    type="button"
                    data-testid="next-lesson-btn"
                    onClick={() => onNavigateLesson(lesson.connections[0].targetLessonId!)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
                  >
                    <span>Next Connected Discovery</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>

            {/* Cross-Disciplinary Connections */}
            {lesson.connections.length > 0 && (
              <div className="rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-6 dark:border-[#243A52] dark:bg-[#122234]">
                <div className="flex items-center gap-2">
                  <Compass className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                  <h2 className="font-display text-lg font-bold text-[#10253A] dark:text-[#F3EFE6]">
                    How This Connects Across Odyssey
                  </h2>
                </div>
                <p className="mt-1 text-sm text-[#42586E] dark:text-[#A5B8CB]">
                  Follow the same underlying principle across other subjects and scales of Big History.
                </p>

                <div className="mt-4 divide-y divide-[#E5DFD2] dark:divide-[#1D3045]">
                  {lesson.connections.map((conn, idx) => {
                    const targetSub = getSubjectById(conn.targetSubjectId)!;
                    return (
                      <div
                        key={idx}
                        className="flex flex-col justify-between gap-3 py-4 first:pt-2 last:pb-0 sm:flex-row sm:items-center"
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5DFD2] bg-[#F6F2E9] text-[#0F766E] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#2DD4BF]">
                            <SubjectIcon subjectId={targetSub.id} className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="text-xs text-[#42586E] dark:text-[#A5B8CB]">
                              <span className="font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                                {targetSub.name}
                              </span>
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span>{conn.targetConcept}</span>
                            </div>
                            <h3 className="mt-0.5 font-display text-sm font-bold text-[#10253A] dark:text-[#F3EFE6]">
                              {conn.bridgeTitle}
                            </h3>
                            <p className="mt-1 text-xs leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
                              {conn.explanation}
                            </p>
                          </div>
                        </div>

                        {conn.targetLessonId && (
                          <button
                            type="button"
                            onClick={() => onNavigateLesson(conn.targetLessonId!)}
                            className="inline-flex min-h-[36px] items-center gap-1 self-start rounded-lg border border-[#DDD5C5] bg-[#F6F2E9] px-3 py-1.5 text-xs font-semibold text-[#10253A] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] whitespace-nowrap shrink-0 sm:self-center dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF]"
                          >
                            Open
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};
