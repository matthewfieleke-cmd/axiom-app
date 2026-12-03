import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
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
  X,
  XCircle,
} from 'lucide-react';
import type { Lesson, LessonProgressRecord, SubjectId } from '../types/curriculum';
import { getSubjectById } from '../data/subjects';
import { ALL_LESSONS } from '../data/lessons';
import { getNextLessonInSequence } from '../engine/progress';
import { evaluateMathInput, type MathInputEvaluation } from '../engine/mathEquivalence';
import { buildLessonBriefing } from '../engine/lessonBriefing';
import {
  buildLessonStages,
  computeStageProgressPercent,
  getInitialStageIndex,
  getStepIndexForStage,
  isStageReachable,
} from '../engine/lessonFlow';
import { WidgetRenderer } from './widgets/WidgetRenderer';
import { LessonIntroductionView } from './LessonIntroductionView';
import { LessonSummaryView } from './LessonSummaryView';
import { MathText, RichText } from './Term';

const SEMINAR_MODE_STORAGE_KEY = 'odyssey_seminar_mode_v1';

function readInitialSeminarMode(): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      window.localStorage.getItem(SEMINAR_MODE_STORAGE_KEY) === '1'
    );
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

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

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

  const stages = useMemo(() => buildLessonStages(lesson), [lesson]);
  const briefing = useMemo(
    () => buildLessonBriefing(lesson, subject),
    [lesson, subject]
  );

  const initialRestoredStageIdx = getInitialStageIndex(stages, savedProgress);

  const [stageIdx, setStageIdx] = useState<number>(initialRestoredStageIdx);
  const [highestStageIdx, setHighestStageIdx] = useState<number>(
    Math.max(initialRestoredStageIdx, savedProgress?.completed ? stages.length - 1 : 0)
  );
  const [navDirection, setNavDirection] = useState<'forward' | 'backward'>('forward');
  const [resumedBannerStageIdx, setResumedBannerStageIdx] = useState<number | null>(
    initialRestoredStageIdx > 0 ? initialRestoredStageIdx : null
  );

  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [submittedOptionId, setSubmittedOptionId] = useState<string | null>(null);
  const [solvedStepIds, setSolvedStepIds] = useState<Record<string, boolean>>({});
  const [attemptedStepIds, setAttemptedStepIds] = useState<Record<string, boolean>>({});
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [lessonCompletedRecorded, setLessonCompletedRecorded] = useState<boolean>(
    Boolean(savedProgress?.completed)
  );

  const [seminarMode, setSeminarMode] = useState<boolean>(readInitialSeminarMode);
  const [showProfessorNote, setShowProfessorNote] = useState<boolean>(readInitialSeminarMode);
  const [showHowWeKnow, setShowHowWeKnow] = useState<boolean>(readInitialSeminarMode);
  const [showKeyTermsDrawer, setShowKeyTermsDrawer] = useState<boolean>(false);

  const [mathInputValue, setMathInputValue] = useState('');
  const [mathInputEval, setMathInputEval] = useState<MathInputEvaluation | null>(null);
  const [showMathHint, setShowMathHint] = useState(false);

  const stageScrollRef = useRef<HTMLDivElement | null>(null);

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

  // Reset all interaction state cleanly whenever switching to a different lesson
  useEffect(() => {
    const freshStages = buildLessonStages(lesson);
    const restored = getInitialStageIndex(freshStages, savedProgress);
    setStageIdx(restored);
    setHighestStageIdx(
      Math.max(restored, savedProgress?.completed ? freshStages.length - 1 : 0)
    );
    setNavDirection('forward');
    setResumedBannerStageIdx(restored > 0 ? restored : null);
    setSelectedOptionId(null);
    setSubmittedOptionId(null);
    setSolvedStepIds({});
    setAttemptedStepIds({});
    setFirstTryCorrectCount(0);
    setLessonCompletedRecorded(Boolean(savedProgress?.completed));
    setShowProfessorNote(seminarMode);
    setShowHowWeKnow(seminarMode);
    setShowKeyTermsDrawer(false);
    setMathInputValue('');
    setMathInputEval(null);
    setShowMathHint(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  const activeStage = stages[stageIdx] ?? stages[0];
  const totalStages = stages.length;
  const interactiveStepCount = stages.filter((s) => s.kind === 'step').length;
  const currentStep =
    activeStage.kind === 'step' ? lesson.steps[activeStage.stepIndex] : null;
  const currentInteractiveOrdinal =
    activeStage.kind === 'step'
      ? stages.slice(0, stageIdx + 1).filter((s) => s.kind === 'step').length
      : 0;

  // Synchronously reset stage scroll to exact top BEFORE paint on every stage change
  // so clicking Continue NEVER leaves the learner scrolled below fresh content.
  useLayoutEffect(() => {
    if (stageScrollRef.current) {
      stageScrollRef.current.scrollTop = 0;
    }
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  }, [lesson.id, stageIdx]);

  // Persist underlying lesson step progress
  useEffect(() => {
    const persistedStepIndex = getStepIndexForStage(activeStage, lesson.steps.length);
    onStepReached(lesson.id, persistedStepIndex);
  }, [lesson.id, lesson.steps.length, activeStage, onStepReached]);

  const totalQuizCount = useMemo(
    () => lesson.steps.filter((s) => Boolean(s.quiz || s.mathInput)).length,
    [lesson.steps]
  );

  const isQuizStep = Boolean(currentStep && (currentStep.quiz || currentStep.mathInput));
  const isStepSolved =
    !currentStep || !isQuizStep || Boolean(solvedStepIds[currentStep.id]);
  const hasInteractiveStage = Boolean(currentStep?.widget);
  const isLastInteractiveStage =
    activeStage.kind === 'step' && stageIdx === totalStages - 2;

  const submittedOption =
    currentStep?.quiz?.options.find((o) => o.id === submittedOptionId) ?? null;

  const progressPercent = computeStageProgressPercent(
    stageIdx,
    totalStages,
    activeStage.kind === 'intro' || activeStage.kind === 'summary' || isStepSolved
  );

  const resetStepInteractionState = (nextSeminarMode = seminarMode) => {
    setSelectedOptionId(null);
    setSubmittedOptionId(null);
    setShowProfessorNote(nextSeminarMode);
    setShowHowWeKnow(nextSeminarMode);
    setShowKeyTermsDrawer(false);
    setMathInputValue('');
    setMathInputEval(null);
    setShowMathHint(false);
  };

  const goToStage = (targetIdx: number, direction: 'forward' | 'backward') => {
    const clamped = Math.max(0, Math.min(totalStages - 1, targetIdx));
    setResumedBannerStageIdx(null);
    setNavDirection(direction);
    setStageIdx(clamped);
    setHighestStageIdx((prev) => Math.max(prev, clamped));
    resetStepInteractionState();

    // Record completion the first time the learner reaches the Summary stage
    if (stages[clamped]?.kind === 'summary' && !lessonCompletedRecorded) {
      setLessonCompletedRecorded(true);
      onLessonComplete(
        lesson.id,
        firstTryCorrectCount,
        totalQuizCount,
        lesson.steps.length
      );
    }
  };

  const handleCheckAnswer = () => {
    if (!currentStep?.quiz || !selectedOptionId) return;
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
    if (!currentStep?.mathInput || !mathInputValue.trim()) return;
    const res = evaluateMathInput(mathInputValue, currentStep.mathInput);
    setMathInputEval(res);
    const alreadyAttempted = Boolean(attemptedStepIds[currentStep.id]);
    if (!alreadyAttempted) {
      setAttemptedStepIds((prev) => ({ ...prev, [currentStep.id]: true }));
      if (res.isCorrect) {
        setFirstTryCorrectCount((c) => c + 1);
      }
    }
    if (res.isCorrect) {
      setSolvedStepIds((prev) => ({ ...prev, [currentStep.id]: true }));
    }
  };

  const handleAdvance = () => {
    if (stageIdx + 1 < totalStages) {
      goToStage(stageIdx + 1, 'forward');
    }
  };

  const handlePrevious = () => {
    if (stageIdx > 0) {
      goToStage(stageIdx - 1, 'backward');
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
      if (e.key === 'ArrowLeft' && stageIdx > 0) {
        e.preventDefault();
        goToStage(stageIdx - 1, 'backward');
      } else if (
        e.key === 'ArrowRight' &&
        (isStepSolved || seminarMode || activeStage.kind !== 'step') &&
        stageIdx + 1 < totalStages
      ) {
        e.preventDefault();
        goToStage(stageIdx + 1, 'forward');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageIdx, isStepSolved, seminarMode, totalStages, activeStage.kind]);

  // Unified Brilliant-style Bottom Dock Feedback state
  const dockFeedback = useMemo(() => {
    if (activeStage.kind !== 'step') return null;
    if (submittedOption) {
      return {
        isCorrect: submittedOption.isCorrect,
        headline: submittedOption.isCorrect
          ? 'Insight Confirmed'
          : lesson.track === 'explorer'
            ? 'Good guess — look closely and try again'
            : 'Check this idea — try another option',
        body: submittedOption.feedback,
      };
    }
    if (mathInputEval) {
      return {
        isCorrect: mathInputEval.isCorrect,
        headline: mathInputEval.isCorrect
          ? 'Verified'
          : 'Pause & reconsider — try again',
        body: mathInputEval.feedback,
      };
    }
    return null;
  }, [activeStage.kind, submittedOption, mathInputEval, lesson.track]);

  const stageCounterLabel =
    activeStage.kind === 'intro'
      ? 'Intro'
      : activeStage.kind === 'summary'
        ? 'Summary'
        : `${currentInteractiveOrdinal} / ${interactiveStepCount}`;

  const needsCheckAction =
    activeStage.kind === 'step' && isQuizStep && !isStepSolved;

  const canCheckAction = currentStep?.quiz
    ? Boolean(selectedOptionId)
    : currentStep?.mathInput
      ? Boolean(mathInputValue.trim())
      : false;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#F6F2E9] text-[#10253A] dark:bg-[#0B1623] dark:text-[#F3EFE6]">
      <a
        href="#lesson-main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-[#10253A] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to lesson content
      </a>

      {/* Slim Brilliant-Inspired Segmented Progress Header (<= 50px tall) */}
      <header className="shrink-0 border-b border-[#DDD5C5] bg-[#F6F2E9]/95 backdrop-blur-sm dark:border-[#243A52] dark:bg-[#0B1623]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
          <button
            type="button"
            onClick={() => onExit(lesson.subjectId)}
            className="inline-flex min-h-[34px] items-center gap-1.5 text-xs font-semibold text-[#42586E] transition-colors hover:text-[#10253A] whitespace-nowrap shrink-0 sm:text-sm dark:text-[#A5B8CB] dark:hover:text-[#F3EFE6]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{subject.shortName}</span>
          </button>

          {/* Brilliant-Style Horizontal Segmented Track */}
          <div
            data-testid="lesson-progress-track"
            className="flex flex-1 items-center gap-1.5 max-w-md"
            role="navigation"
            aria-label={`Lesson progress: ${progressPercent}%`}
          >
            {stages.map((st, idx) => {
              const isCurrent = idx === stageIdx;
              const isDone =
                idx < stageIdx ||
                (st.kind === 'summary' && isCurrent) ||
                (lessonCompletedRecorded && idx < totalStages - 1);
              const reachable = isStageReachable({
                targetStageIndex: idx,
                activeStageIndex: stageIdx,
                highestUnlockedStageIndex: highestStageIdx,
                seminarMode,
                lessonCompleted: lessonCompletedRecorded,
              });

              return (
                <button
                  key={st.id}
                  type="button"
                  disabled={!reachable}
                  title={`${st.shortLabel} — ${st.label}`}
                  aria-label={`${st.shortLabel}: ${st.label}${
                    isCurrent ? ' (current)' : isDone ? ' (completed)' : ''
                  }`}
                  aria-current={isCurrent ? 'step' : undefined}
                  onClick={() => {
                    if (reachable && idx !== stageIdx) {
                      goToStage(idx, idx > stageIdx ? 'forward' : 'backward');
                    }
                  }}
                  className="group flex flex-1 items-center py-2.5 disabled:cursor-default"
                >
                  <span
                    className={`block h-[5px] w-full rounded-full transition-all duration-200 ${
                      isCurrent
                        ? 'h-[6px] bg-[#C47A14] dark:bg-[#F59E0B]'
                        : isDone
                          ? 'bg-[#0F766E] group-hover:bg-[#115E59] dark:bg-[#2DD4BF] dark:group-hover:bg-[#5EEAD4]'
                          : seminarMode
                            ? 'bg-[#C9C1B0] group-hover:bg-[#0F766E]/60 dark:bg-[#2C455F] dark:group-hover:bg-[#2DD4BF]/60'
                            : 'bg-[#DDD5C5] dark:bg-[#1F344B]'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span className="font-mono text-xs font-medium tabular-nums text-[#42586E] whitespace-nowrap dark:text-[#A5B8CB]">
              {stageCounterLabel}
            </span>
            <button
              type="button"
              data-testid="seminar-mode-toggle"
              aria-pressed={seminarMode}
              onClick={toggleSeminarMode}
              title={
                seminarMode
                  ? 'Seminar Mode active: formal notes auto-open and every stage is unlocked for direct jumping'
                  : 'Enable Seminar Mode to auto-expand formal derivations and unlock direct stage jumping'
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

      {/* Dedicated Scrollable Stage Viewport — resets synchronously to top on every transition */}
      <div
        ref={stageScrollRef}
        data-testid="lesson-stage-viewport"
        className="flex-1 overflow-y-auto overscroll-y-contain"
      >
        <main
          id="lesson-main"
          className={`mx-auto px-4 sm:px-6 ${
            hasInteractiveStage && activeStage.kind === 'step'
              ? 'max-w-5xl py-5 sm:py-6'
              : 'max-w-3xl py-6 sm:py-8'
          }`}
        >
          {resumedBannerStageIdx !== null && activeStage.kind === 'step' && (
            <div
              data-testid="lesson-resumed-banner"
              className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C47A14]/40 bg-[#FEF7EC] px-3.5 py-2 text-xs text-[#10253A] dark:border-[#F59E0B]/40 dark:bg-[#1A2D42] dark:text-[#F3EFE6]"
            >
              <span className="font-medium">
                Resumed where you left off (Step {currentInteractiveOrdinal} of{' '}
                {interactiveStepCount}).
              </span>
              <button
                type="button"
                onClick={() => goToStage(0, 'backward')}
                className="inline-flex items-center gap-1 font-semibold text-[#0F766E] underline-offset-4 hover:underline dark:text-[#2DD4BF]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Read Introduction
              </button>
            </div>
          )}

          {teacherMode && activeStage.kind !== 'summary' && (
            <details className="mb-4 rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] px-4 py-2.5 dark:border-[#243A52] dark:bg-[#122234]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                <span className="flex items-center gap-2">
                  <GraduationCap
                    className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]"
                    aria-hidden="true"
                  />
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

          {/* Animated Stage Frame */}
          <div
            key={activeStage.id}
            className={
              navDirection === 'forward'
                ? 'odyssey-stage-forward'
                : 'odyssey-stage-backward'
            }
          >
            {activeStage.kind === 'intro' && (
              <LessonIntroductionView
                lesson={lesson}
                subject={subject}
                introduction={briefing.introduction}
                interactiveStepCount={interactiveStepCount}
              />
            )}

            {activeStage.kind === 'step' && currentStep && (
              <article className="pb-6">
                {/* Step Kicker Row + Quick Key Terms Reference Toggle */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#42586E] dark:text-[#A5B8CB]">
                    <span className="font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                      {lesson.courseCode
                        ? `${subject.name} · ${lesson.courseCode}`
                        : subject.name}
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
                      Step {currentInteractiveOrdinal} of {interactiveStepCount}:{' '}
                      {currentStep.phase}
                    </span>
                  </div>

                  <button
                    type="button"
                    data-testid="step-key-terms-toggle"
                    aria-expanded={showKeyTermsDrawer}
                    onClick={() => setShowKeyTermsDrawer((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      showKeyTermsDrawer
                        ? 'border-[#0F766E] bg-[#0F766E]/10 text-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/12 dark:text-[#2DD4BF]'
                        : 'border-[#DDD5C5] bg-[#FCFBF7] text-[#42586E] hover:border-[#0F766E] hover:text-[#10253A] dark:border-[#243A52] dark:bg-[#122234] dark:text-[#A5B8CB] dark:hover:border-[#2DD4BF] dark:hover:text-[#F3EFE6]'
                    }`}
                  >
                    <BookMarked className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Key Terms ({briefing.introduction.keyTerms.length})</span>
                  </button>
                </div>

                {/* Inline Key Terms Quick-Reference Drawer */}
                {showKeyTermsDrawer && (
                  <section
                    data-testid="step-key-terms-drawer"
                    aria-label="Lesson key terms reference"
                    className="mt-3 rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] p-4 dark:border-[#243A52] dark:bg-[#122234]"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-[#E5DFD2] pb-2 dark:border-[#1D3045]">
                      <span className="font-mono text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                        Key Terms Reference · {lesson.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowKeyTermsDrawer(false)}
                        aria-label="Close key terms reference"
                        className="flex h-6 w-6 items-center justify-center rounded-md text-[#42586E] hover:bg-[#EFE9DC] hover:text-[#10253A] dark:text-[#A5B8CB] dark:hover:bg-[#182C42] dark:hover:text-[#F3EFE6]"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                      {briefing.introduction.keyTerms.map((term) => (
                        <div key={term.id}>
                          <dt className="font-display text-xs font-bold text-[#10253A] dark:text-[#F3EFE6]">
                            {term.term}
                          </dt>
                          <dd className="mt-0.5 text-xs leading-relaxed text-[#42586E] dark:text-[#CBD5E1]">
                            <RichText text={term.definition} />
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                )}

                <h1
                  className={`mt-2 font-display font-bold tracking-tight text-[#10253A] text-balance dark:text-[#F3EFE6] ${
                    hasInteractiveStage
                      ? 'text-xl sm:text-2xl'
                      : 'text-2xl sm:text-[1.9rem]'
                  }`}
                >
                  <RichText text={currentStep.title} />
                </h1>

                <div
                  className={`max-w-[68ch] leading-relaxed text-[#42586E] dark:text-[#CBD5E1] ${
                    hasInteractiveStage ? 'mt-2 text-sm sm:text-[15px]' : 'mt-3 text-base'
                  }`}
                >
                  <RichText text={currentStep.prompt} />
                </div>

                {/* Live Interactive Simulation / Workbench Stage */}
                {currentStep.widget && (
                  <div className="mt-4" data-testid="lesson-interactive-stage">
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
                    className="mt-5 rounded-xl border border-[#DDD5C5] bg-[#FCFBF7] px-5 py-4 text-center dark:border-[#243A52] dark:bg-[#122234]"
                  >
                    <div className="font-mono text-[11px] font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
                      Core Relationship
                    </div>
                    <div className="mt-1.5 overflow-x-auto font-mono text-base font-semibold tracking-tight text-[#10253A] sm:text-lg dark:text-[#F3EFE6]">
                      <MathText text={currentStep.formulaReveal.equation} />
                    </div>
                    <p className="mx-auto mt-2 max-w-[60ch] text-xs leading-relaxed text-[#42586E] dark:text-[#A5B8CB]">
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
                    className="mt-5 rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-5 dark:border-[#243A52] dark:bg-[#122234]"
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

                {/* Brilliant-Style Diagnostic Multiple-Choice Quiz (Checked via Pinned Bottom Dock) */}
                {currentStep.quiz && (
                  <section
                    className="mt-5 space-y-3"
                    aria-label="Interactive knowledge check"
                  >
                    <h2 className="font-display text-base font-bold text-[#10253A] sm:text-lg dark:text-[#F3EFE6]">
                      <RichText text={currentStep.quiz.prompt} />
                    </h2>

                    <div className="space-y-2.5">
                      {currentStep.quiz.options.map((opt, optIdx) => {
                        const isSelected = selectedOptionId === opt.id;
                        const isSubmittedThis = submittedOptionId === opt.id;
                        const showCorrect = isSubmittedThis && opt.isCorrect;
                        const showWrong = isSubmittedThis && !opt.isCorrect;
                        const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);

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
                            className={`flex w-full items-start gap-3.5 rounded-xl border px-4 py-3.5 text-left transition-all duration-150 ${
                              showCorrect
                                ? 'border-[#0F766E] bg-[#0F766E]/10 dark:border-[#2DD4BF] dark:bg-[#2DD4BF]/12'
                                : showWrong
                                  ? 'border-[#C47A14] bg-[#FEF7EC] dark:border-[#F59E0B] dark:bg-[#451A03]/45'
                                  : isSelected
                                    ? 'border-[#10253A] bg-[#FCFBF7] ring-1 ring-[#10253A] dark:border-[#F3EFE6] dark:bg-[#182C42] dark:ring-[#F3EFE6]'
                                    : 'border-[#DDD5C5] bg-[#FCFBF7] hover:border-[#0F766E] dark:border-[#243A52] dark:bg-[#122234] dark:hover:border-[#2DD4BF]'
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold transition-colors ${
                                showCorrect
                                  ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623]'
                                  : showWrong
                                    ? 'bg-[#C47A14] text-white dark:bg-[#F59E0B] dark:text-[#0B1623]'
                                    : isSelected
                                      ? 'bg-[#10253A] text-white dark:bg-[#F3EFE6] dark:text-[#0B1623]'
                                      : 'border border-[#DDD5C5] bg-[#F6F2E9] text-[#42586E] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#A5B8CB]'
                              }`}
                            >
                              {letter}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-medium leading-snug text-[#10253A] dark:text-[#F3EFE6]">
                                <RichText text={opt.label} />
                              </div>
                              {opt.sublabel && (
                                <div className="mt-0.5 font-mono text-xs text-[#42586E] dark:text-[#A5B8CB]">
                                  {opt.sublabel}
                                </div>
                              )}
                            </div>

                            {showCorrect && (
                              <CheckCircle2
                                className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]"
                                aria-label="Correct"
                              />
                            )}
                            {showWrong && (
                              <XCircle
                                className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309] dark:text-[#FBBF24]"
                                aria-label="Try again"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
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
                            placeholder={
                              currentStep.mathInput.placeholder ?? 'Type your answer...'
                            }
                            className="w-full rounded-xl border border-[#DDD5C5] bg-[#F6F2E9] px-4 py-2.5 font-mono text-sm font-semibold text-[#10253A] focus:border-[#0F766E] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6] dark:focus:border-[#2DD4BF]"
                          />
                          {currentStep.mathInput.unitSuffix && (
                            <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-medium text-[#42586E] dark:text-[#A5B8CB]">
                              {currentStep.mathInput.unitSuffix}
                            </span>
                          )}
                        </div>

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
                        {(currentStep.mathInput.keypad ?? ['/', '-', '.', '%', 'x']).map(
                          (sym) => (
                            <button
                              key={sym}
                              type="button"
                              onClick={() => setMathInputValue((v) => `${v}${sym}`)}
                              className="min-h-[32px] min-w-[32px] rounded-lg border border-[#DDD5C5] bg-[#F6F2E9] px-2.5 py-1 font-mono text-xs font-semibold text-[#10253A] hover:bg-[#EFE9DC] dark:border-[#243A52] dark:bg-[#0B1623] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
                            >
                              {sym}
                            </button>
                          )
                        )}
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
                  </section>
                )}

                {/* Collapsible Seminar / "Go Deeper" Field Note */}
                {currentStep.professorNote && (
                  <div
                    data-testid="seminar-note-card"
                    className={`mt-5 rounded-xl border bg-[#FCFBF7] dark:bg-[#122234] ${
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
                          <GraduationCap
                            className="h-4 w-4 shrink-0 text-[#C47A14] dark:text-[#F59E0B]"
                            aria-hidden="true"
                          />
                        ) : (
                          <BookOpen
                            className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]"
                            aria-hidden="true"
                          />
                        )}
                        <span>
                          <span className="font-mono text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                            {seminarMode ? 'Seminar Note · ' : 'Go Deeper · '}
                          </span>
                          <RichText text={currentStep.professorNote.title} />
                        </span>
                      </span>
                      {showProfessorNote ? (
                        <ChevronUp
                          className="h-4 w-4 shrink-0 text-[#42586E] dark:text-[#A5B8CB]"
                          aria-hidden="true"
                        />
                      ) : (
                        <ChevronDown
                          className="h-4 w-4 shrink-0 text-[#42586E] dark:text-[#A5B8CB]"
                          aria-hidden="true"
                        />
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
                            <RichText
                              text={currentStep.professorNote.dimensionalOrEngineeringNote}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Collapsible "How we know" Scholarly Evidence & Primary Sources Drawer */}
                {(() => {
                  const activeHowWeKnow = currentStep.howWeKnow ?? lesson.howWeKnow;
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
                          <FileText
                            className="h-4 w-4 shrink-0 text-[#C47A14] dark:text-[#F59E0B]"
                            aria-hidden="true"
                          />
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
                          <ChevronUp
                            className="h-4 w-4 shrink-0 text-[#42586E] dark:text-[#A5B8CB]"
                            aria-hidden="true"
                          />
                        ) : (
                          <ChevronDown
                            className="h-4 w-4 shrink-0 text-[#42586E] dark:text-[#A5B8CB]"
                            aria-hidden="true"
                          />
                        )}
                      </button>

                      {showHowWeKnow && (
                        <div className="border-t border-[#E5DFD2] px-4 py-4 text-xs leading-relaxed text-[#42586E] space-y-3.5 dark:border-[#1D3045] dark:text-[#CBD5E1]">
                          <div>
                            <div className="font-mono text-[10px] font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
                              What the evidence establishes
                            </div>
                            <p className="mt-1 text-sm text-[#10253A] dark:text-[#F3EFE6] leading-relaxed">
                              {activeHowWeKnow.whatItEstablishes}
                            </p>
                          </div>

                          {activeHowWeKnow.datingMethod && (
                            <div className="border-t border-[#E5DFD2] pt-3 dark:border-[#1D3045]">
                              <div className="font-mono text-[10px] font-semibold tracking-wide text-[#10253A] dark:text-[#F3EFE6]">
                                How dates &amp; measurements were obtained
                              </div>
                              <p className="mt-1 leading-relaxed">
                                {activeHowWeKnow.datingMethod}
                              </p>
                            </div>
                          )}

                          <div className="border-t border-[#E5DFD2] pt-3 dark:border-[#1D3045]">
                            <div className="font-mono text-[10px] font-semibold tracking-wide text-[#B45309] dark:text-[#FBBF24]">
                              What remains uncertain or open
                            </div>
                            <p className="mt-1 leading-relaxed">
                              {activeHowWeKnow.whatRemainsUncertain}
                            </p>
                          </div>

                          {activeHowWeKnow.analogyLimit && (
                            <div
                              data-testid="how-we-know-analogy-limit"
                              className="border-t border-[#E5DFD2] pt-3 dark:border-[#1D3045]"
                            >
                              <div className="font-mono text-[10px] font-semibold tracking-wide text-[#10253A] dark:text-[#F3EFE6]">
                                Where common analogies break down
                              </div>
                              <p className="mt-1 leading-relaxed">
                                {activeHowWeKnow.analogyLimit}
                              </p>
                            </div>
                          )}

                          {activeHowWeKnow.competingInterpretations &&
                            activeHowWeKnow.competingInterpretations.length > 0 && (
                              <div className="border-t border-[#E5DFD2] pt-3 space-y-2 dark:border-[#1D3045]">
                                <div className="font-mono text-[10px] font-semibold tracking-wide text-[#10253A] dark:text-[#F3EFE6]">
                                  Weighing interpretations proportionally
                                </div>
                                <div className="space-y-2">
                                  {activeHowWeKnow.competingInterpretations.map(
                                    (interp, idx) => (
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
                                    )
                                  )}
                                </div>
                              </div>
                            )}

                          <div className="border-t border-[#E5DFD2] pt-3 space-y-1.5 dark:border-[#1D3045]">
                            <div className="font-mono text-[10px] font-semibold tracking-wide text-[#10253A] dark:text-[#F3EFE6]">
                              Credible primary sources &amp; archives
                            </div>
                            <ul className="space-y-1.5">
                              {activeHowWeKnow.sources.map((src, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start justify-between gap-2"
                                >
                                  <div>
                                    <a
                                      href={src.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 font-medium text-[#0F766E] underline-offset-2 hover:underline dark:text-[#2DD4BF]"
                                    >
                                      <span>{src.citation}</span>
                                      <ExternalLink
                                        className="h-3 w-3 shrink-0"
                                        aria-hidden="true"
                                      />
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
              </article>
            )}

            {activeStage.kind === 'summary' && (
              <LessonSummaryView
                lesson={lesson}
                subject={subject}
                summary={briefing.summary}
                interactiveStepCount={interactiveStepCount}
                firstTryCorrectCount={firstTryCorrectCount}
                totalQuizCount={totalQuizCount}
                onNavigateLesson={onNavigateLesson}
              />
            )}
          </div>
        </main>
      </div>

      {/* Brilliant-Style Pinned Bottom Action Dock & Diagnostic Feedback Tray */}
      <footer
        data-testid="lesson-bottom-dock"
        className={`shrink-0 border-t transition-colors duration-200 ${
          dockFeedback
            ? dockFeedback.isCorrect
              ? 'border-[#0F766E]/45 bg-[#E6F4F1] dark:border-[#2DD4BF]/40 dark:bg-[#0E2A2F]'
              : 'border-[#C47A14]/45 bg-[#FDF3E1] dark:border-[#F59E0B]/40 dark:bg-[#2A1E0D]'
            : 'border-[#DDD5C5] bg-[#FCFBF7]/96 backdrop-blur-sm dark:border-[#243A52] dark:bg-[#0F1E2F]/96'
        }`}
      >
        <div
          className={`mx-auto px-4 py-2.5 sm:px-6 sm:py-3 ${
            hasInteractiveStage && activeStage.kind === 'step' ? 'max-w-5xl' : 'max-w-3xl'
          }`}
        >
          {dockFeedback && (
            <div
              role="status"
              data-testid={
                currentStep?.mathInput ? 'math-input-feedback' : 'quiz-feedback-tray'
              }
              className="mb-2.5 max-h-28 overflow-y-auto pr-1 text-xs leading-relaxed sm:max-h-36 sm:text-sm"
            >
              <div className="flex items-center gap-1.5 font-bold">
                {dockFeedback.isCorrect ? (
                  <>
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]"
                      aria-hidden="true"
                    />
                    <span className="text-[#0F766E] dark:text-[#2DD4BF]">
                      {dockFeedback.headline}
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle
                      className="h-4 w-4 shrink-0 text-[#B45309] dark:text-[#FBBF24]"
                      aria-hidden="true"
                    />
                    <span className="text-[#B45309] dark:text-[#FBBF24]">
                      {dockFeedback.headline}
                    </span>
                  </>
                )}
              </div>
              <div className="mt-1 text-[#10253A] dark:text-[#F3EFE6]">
                <RichText text={dockFeedback.body} />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-3">
            {/* Left secondary control */}
            {activeStage.kind === 'intro' ? (
              <div className="hidden items-center gap-2 text-xs text-[#42586E] sm:flex dark:text-[#A5B8CB]">
                <span className="font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  Introduction
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {interactiveStepCount} interactive{' '}
                  {interactiveStepCount === 1 ? 'step' : 'steps'} ahead
                </span>
              </div>
            ) : activeStage.kind === 'summary' ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onExit(lesson.subjectId)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DDD5C5] bg-[#F6F2E9] px-3.5 py-2 text-xs font-semibold text-[#10253A] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap sm:px-4 sm:text-sm dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back to {subject.shortName}</span>
                </button>
                <button
                  type="button"
                  onClick={() => goToStage(0, 'backward')}
                  className="hidden min-h-[42px] items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#42586E] transition-colors hover:bg-[#EFE9DC] hover:text-[#10253A] whitespace-nowrap sm:inline-flex dark:text-[#A5B8CB] dark:hover:bg-[#182C42] dark:hover:text-[#F3EFE6]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Review Lesson</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handlePrevious}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#DDD5C5] bg-[#F6F2E9] px-3.5 py-2 text-xs font-semibold text-[#10253A] transition-colors hover:bg-[#EFE9DC] whitespace-nowrap sm:px-4 sm:text-sm dark:border-[#243A52] dark:bg-[#122234] dark:text-[#F3EFE6] dark:hover:bg-[#182C42]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{stageIdx === 1 ? 'Intro' : 'Back'}</span>
              </button>
            )}

            {/* Right primary CTA — strictly ONE focal button */}
            <div className="ml-auto flex items-center gap-2">
              {activeStage.kind === 'intro' && (
                <button
                  type="button"
                  data-testid="lesson-start-btn"
                  onClick={handleAdvance}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] whitespace-nowrap sm:px-6 dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
                >
                  <span>Begin Lesson</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              {activeStage.kind === 'step' && needsCheckAction && (
                <button
                  type="button"
                  data-testid={
                    currentStep?.mathInput
                      ? 'check-math-input-btn'
                      : 'lesson-check-btn'
                  }
                  disabled={!canCheckAction}
                  onClick={() =>
                    currentStep?.mathInput
                      ? handleCheckMathInput()
                      : handleCheckAnswer()
                  }
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] disabled:cursor-not-allowed disabled:bg-[#B8AE9B] disabled:opacity-60 whitespace-nowrap sm:px-6 dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4] dark:disabled:bg-[#36506B] dark:disabled:text-[#A5B8CB]"
                >
                  <span>Check Answer</span>
                </button>
              )}

              {activeStage.kind === 'step' && !needsCheckAction && (
                <button
                  type="button"
                  data-testid="lesson-continue-btn"
                  onClick={handleAdvance}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] whitespace-nowrap sm:px-6 dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
                >
                  <span>
                    {isLastInteractiveStage ? 'View Lesson Summary' : 'Continue'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}

              {activeStage.kind === 'summary' &&
                (nextSequentialLesson ? (
                  <button
                    type="button"
                    data-testid="next-lesson-btn"
                    onClick={() => onNavigateLesson(nextSequentialLesson.id)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] whitespace-nowrap sm:px-6 dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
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
                    onClick={() =>
                      onNavigateLesson(lesson.connections[0].targetLessonId!)
                    }
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#115E59] whitespace-nowrap sm:px-6 dark:bg-[#2DD4BF] dark:text-[#0B1623] dark:hover:bg-[#5EEAD4]"
                  >
                    <span>Next Connected Discovery</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null)}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
