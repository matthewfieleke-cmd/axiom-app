import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  GraduationCap,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import type { Lesson, SubjectId } from '../types/curriculum';
import { getSubjectById } from '../data/subjects';
import { evaluateMathInput, type MathInputEvaluation } from '../engine/mathEquivalence';
import { WidgetRenderer } from './widgets/WidgetRenderer';
import { SubjectIcon } from './SubjectIcon';
import { GroundZeroDiagram } from './GroundZeroDiagram';
import { RichText } from './Term';

interface LessonPlayerProps {
  lesson: Lesson;
  teacherMode: boolean;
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

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  teacherMode,
  onExit,
  onNavigateLesson,
  onStepReached,
  onLessonComplete,
}) => {
  const subject = getSubjectById(lesson.subjectId)!;
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [submittedOptionId, setSubmittedOptionId] = useState<string | null>(null);
  const [solvedStepIds, setSolvedStepIds] = useState<Record<string, boolean>>({});
  const [attemptedStepIds, setAttemptedStepIds] = useState<Record<string, boolean>>({});
  const [firstTryCorrectCount, setFirstTryCorrectCount] = useState(0);
  const [showProfessorNote, setShowProfessorNote] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [mathInputValue, setMathInputValue] = useState('');
  const [mathInputEval, setMathInputEval] = useState<MathInputEvaluation | null>(null);
  const [showMathHint, setShowMathHint] = useState(false);

  // Reset player cleanly whenever switching to another lesson
  useEffect(() => {
    setStepIdx(0);
    setSelectedOptionId(null);
    setSubmittedOptionId(null);
    setSolvedStepIds({});
    setAttemptedStepIds({});
    setFirstTryCorrectCount(0);
    setShowProfessorNote(false);
    setCompleted(false);
    setMathInputValue('');
    setMathInputEval(null);
    setShowMathHint(false);
  }, [lesson.id]);

  useEffect(() => {
    onStepReached(lesson.id, stepIdx);
  }, [lesson.id, stepIdx, onStepReached]);

  const currentStep = lesson.steps[stepIdx];
  const totalSteps = lesson.steps.length;
  const totalQuizCount = lesson.steps.filter((s) => Boolean(s.quiz || s.mathInput)).length;
  const isQuizStep = Boolean(currentStep.quiz || currentStep.mathInput);
  const isStepSolved = !isQuizStep || Boolean(solvedStepIds[currentStep.id]);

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

  const resetStepInteractionState = () => {
    setSelectedOptionId(null);
    setSubmittedOptionId(null);
    setShowProfessorNote(false);
    setMathInputValue('');
    setMathInputEval(null);
    setShowMathHint(false);
  };

  const handleAdvance = () => {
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
    if (stepIdx > 0) {
      setStepIdx((prev) => prev - 1);
      resetStepInteractionState();
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0E1117]">
      {/* Clean distraction-free top lesson progress bar */}
      <header className="sticky top-0 z-30 border-b border-[#E6E4DD] bg-[#FAF9F6]/95 backdrop-blur-sm dark:border-[#242B37] dark:bg-[#0E1117]/95">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => onExit(lesson.subjectId)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900 whitespace-nowrap shrink-0 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{subject.shortName}</span>
          </button>

          {/* Segmented Step Bar */}
          <div className="flex flex-1 items-center gap-1.5 max-w-md" aria-label={`Lesson progress: ${progressPercent}%`}>
            {lesson.steps.map((s, idx) => {
              const isDone = completed || idx < stepIdx || (idx === stepIdx && isStepSolved && !isQuizStep);
              const isCurrent = !completed && idx === stepIdx;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Jump to step ${idx + 1}: ${s.phase}`}
                  onClick={() => {
                    if (completed || idx <= stepIdx) {
                      setCompleted(false);
                      setStepIdx(idx);
                      resetStepInteractionState();
                    }
                  }}
                  className="h-2 flex-1 rounded-full transition-colors duration-200"
                  style={{
                    backgroundColor:
                      isDone || isCurrent
                        ? subject.accentHex
                        : undefined,
                    opacity: isCurrent ? 1 : isDone ? 0.55 : 1,
                  }}
                >
                  {!(isDone || isCurrent) && (
                    <span className="block h-full w-full rounded-full bg-[#E2E0D8] dark:bg-[#28303D]" />
                  )}
                </button>
              );
            })}
          </div>

          <span className="font-mono text-xs font-medium tabular-nums text-zinc-500 whitespace-nowrap shrink-0 dark:text-zinc-400">
            {completed ? 'Complete' : `${stepIdx + 1} / ${totalSteps}`}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        {teacherMode && !completed && (
          <details className="mb-5 rounded-xl border border-[#E6E4DD] bg-white px-4 py-2.5 dark:border-[#28303D] dark:bg-[#161B22]">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              <span className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-zinc-500" />
                <span>Teacher Guide</span>
                <span aria-hidden="true">·</span>
                <span className="font-normal text-zinc-500 dark:text-zinc-400">{lesson.standardsTag}</span>
              </span>
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Objectives ({lesson.learningObjectives.length})
              </span>
            </summary>
            <ul className="mt-2.5 list-disc space-y-1 border-t border-[#ECEAE4] pt-2.5 pl-5 text-xs text-zinc-600 dark:border-[#242B37] dark:text-zinc-300">
              {lesson.learningObjectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </details>
        )}

        {!completed ? (
          <article key={currentStep.id}>
            {/* Step Kicker */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span style={{ color: subject.accentHex }} className="font-semibold">
                {lesson.courseCode ? `${subject.name} · ${lesson.courseCode}` : subject.name}
              </span>
              {lesson.badgeLabel && (
                <span
                  data-testid="explorer-pill-badge"
                  className="inline-flex items-center rounded-full border border-amber-300/80 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-300"
                >
                  {lesson.badgeLabel}
                </span>
              )}
              <span aria-hidden="true">·</span>
              <span>
                {currentStep.phase === 'Ground Zero'
                  ? 'Ground Zero · Start Here'
                  : lesson.track === 'course'
                    ? `Part ${stepIdx + 1} of ${totalSteps}: ${currentStep.phase}`
                    : `Step ${stepIdx}: ${currentStep.phase}`}
              </span>
            </div>

            {lesson.track === 'course' && stepIdx === 0 && lesson.centralQuestion && (
              <div className="mt-3 rounded-xl border border-[#ECEAE4] bg-white px-4 py-3 text-xs text-zinc-600 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-400">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">Central Question: </span>
                <RichText text={lesson.centralQuestion} />
                {lesson.observableOutcome && (
                  <div className="mt-1">
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100">By the end, you can: </span>
                    <RichText text={lesson.observableOutcome} />
                  </div>
                )}
              </div>
            )}

            <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
              <RichText text={currentStep.title} />
            </h1>

            {currentStep.groundZero ? (
              <section
                className="mt-5 space-y-5 rounded-2xl border border-[#E6E4DD] bg-white p-5 sm:p-6 dark:border-[#28303D] dark:bg-[#161B22]"
                data-testid="ground-zero-card"
              >
                {/* Real-World Anchor */}
                <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-4 py-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
                  <div
                    className="text-xs font-semibold"
                    style={{ color: subject.accentHex }}
                  >
                    Real-World Anchor
                  </div>
                  <p className="mt-1 text-base leading-relaxed text-zinc-900 dark:text-zinc-100">
                    <RichText text={currentStep.groundZero.realWorldAnchor} />
                  </p>
                </div>

                {/* The Basic Principle */}
                <div>
                  <h2 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    The Basic Principle
                  </h2>
                  <p className="mt-1.5 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <RichText text={currentStep.groundZero.basicPrinciple} />
                  </p>
                </div>

                {/* Clean Labeled Inline SVG Diagram */}
                <GroundZeroDiagram
                  diagramId={currentStep.groundZero.diagramId}
                  accentColor={subject.accentHex}
                  caption={currentStep.groundZero.diagramCaption}
                />

                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Tip: Tap any <span className="underline decoration-dotted underline-offset-4">dotted word</span> throughout this lesson for an instant plain-English definition.
                </p>
              </section>
            ) : (
              <div className="mt-3.5 text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                <RichText text={currentStep.prompt} />
              </div>
            )}

            {/* Formula Reveal Block */}
            {currentStep.formulaReveal && (
              <div className="mt-5 rounded-xl border border-[#E6E4DD] bg-white px-5 py-4 text-center dark:border-[#28303D] dark:bg-[#161B22]">
                <div className="font-mono text-base font-semibold tracking-tight text-zinc-900 sm:text-lg dark:text-zinc-50">
                  {currentStep.formulaReveal.equation}
                </div>
                <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <RichText text={currentStep.formulaReveal.caption} />
                </p>
              </div>
            )}

            {/* Insight Callout (clean all-around border, zero left-stripe cliché) */}
            {currentStep.insightCallout && (
              <div className="mt-5 rounded-xl border border-[#E6E4DD] bg-[#F4F3EE] px-4 py-3.5 text-sm leading-relaxed text-zinc-800 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-200">
                <RichText text={currentStep.insightCallout} />
              </div>
            )}

            {/* Step-by-Step Worked Example explaining WHY each move is valid */}
            {currentStep.workedExample && (
              <section
                data-testid="worked-example-card"
                className="mt-5 rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
              >
                <div className="text-xs font-semibold" style={{ color: subject.accentHex }}>
                  Worked Example · Why Each Step Is Valid
                </div>
                <h2 className="mt-1 font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
                  {currentStep.workedExample.title}
                </h2>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {currentStep.workedExample.problem}
                </p>

                <ol className="mt-4 space-y-2.5">
                  {currentStep.workedExample.steps.map((ws, i) => (
                    <li
                      key={i}
                      className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-4 py-3 dark:border-[#242B37] dark:bg-[#0E1117]"
                    >
                      <div className="font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        {i + 1}. {ws.expression}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                        <RichText text={ws.explanation} />
                      </p>
                    </li>
                  ))}
                </ol>

                <div className="mt-3.5 rounded-lg bg-[#F4F3EE] px-3.5 py-2.5 text-xs font-medium text-zinc-800 dark:bg-[#1C232E] dark:text-zinc-200">
                  <strong>Key takeaway:</strong> <RichText text={currentStep.workedExample.takeaway} />
                </div>
              </section>
            )}

            {/* Inline Big History Cross-Subject Connection Badge (for Explorer Aha! Reveal) */}
            {currentStep.bigHistoryBadge && (
              <div
                data-testid="step-bighistory-badge"
                className="mt-5 rounded-xl border border-orange-300/70 bg-orange-50/70 px-4 py-3.5 dark:border-orange-800/50 dark:bg-orange-950/25"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-orange-800 dark:text-orange-300">
                  <Compass className="h-3.5 w-3.5" />
                  <span>{currentStep.bigHistoryBadge.title}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                  <RichText text={currentStep.bigHistoryBadge.summary} />
                </p>
              </div>
            )}

            {/* Live Reusable Interactive Widget */}
            {currentStep.widget && (
              <div className="mt-6">
                <WidgetRenderer
                  key={`${currentStep.id}-${currentStep.widget.type}`}
                  config={currentStep.widget}
                  accentColor={subject.accentHex}
                />
              </div>
            )}

            {/* Diagnostic Multiple-Choice Quiz */}
            {currentStep.quiz && (
              <section className="mt-6" aria-label="Interactive knowledge check">
                <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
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
                        onClick={() => {
                          setSelectedOptionId(opt.id);
                          if (submittedOptionId && !solvedStepIds[currentStep.id]) {
                            setSubmittedOptionId(null);
                          }
                        }}
                        className={`flex w-full items-start justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-all duration-150 ${
                          showCorrect
                            ? 'border-emerald-600 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/35'
                            : showWrong
                              ? 'border-rose-500 bg-rose-50/70 dark:border-rose-500 dark:bg-rose-950/30'
                              : isSelected
                                ? 'border-zinc-900 bg-white shadow-xs dark:border-zinc-100 dark:bg-[#1C232E]'
                                : 'border-[#E6E4DD] bg-white hover:border-zinc-400 dark:border-[#28303D] dark:bg-[#161B22] dark:hover:border-zinc-500'
                        }`}
                      >
                        <div>
                          <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            <RichText text={opt.label} />
                          </div>
                          {opt.sublabel && (
                            <div className="mt-0.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                              {opt.sublabel}
                            </div>
                          )}
                        </div>
                        {showCorrect && (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        )}
                        {showWrong && (
                          <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Diagnostic Misconception / Confirmation Feedback */}
                {submittedOption && (
                  <div
                    role="status"
                    className={`mt-4 rounded-xl border px-4 py-3.5 text-sm leading-relaxed ${
                      submittedOption.isCorrect
                        ? 'border-emerald-600/30 bg-emerald-50 text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-100'
                        : 'border-amber-600/30 bg-amber-50 text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-100'
                    }`}
                  >
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-bold">
                      {submittedOption.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                          <span>Insight Confirmed</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                          <span>
                            {lesson.track === 'explorer'
                              ? 'Great Guess — Here’s the Clue! Try Again'
                              : 'Check This Misconception — Try Again'}
                          </span>
                        </>
                      )}
                    </div>
                    <div><RichText text={submittedOption.feedback} /></div>
                  </div>
                )}

                {!isStepSolved && (
                  <div className="mt-4">
                    <button
                      type="button"
                      disabled={!selectedOptionId}
                      onClick={handleCheckAnswer}
                      style={selectedOptionId ? { backgroundColor: subject.accentHex } : undefined}
                      className="rounded-xl bg-zinc-300 px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-700"
                    >
                      Check Answer
                    </button>
                  </div>
                )}
              </section>
            )}

            {/* Equivalent-Answer Free-Response Math Input with Hints & Misconception Feedback */}
            {currentStep.mathInput && (
              <section
                className="mt-6 rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
                aria-label="Free-response mathematical check"
                data-testid="math-input-section"
              >
                <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
                  <RichText text={currentStep.mathInput.prompt} />
                </h2>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Equivalent forms are accepted automatically (for example, fractions, decimals, or equivalent expressions).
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
                        className="w-full rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] px-4 py-2.5 font-mono text-sm font-semibold text-zinc-900 outline-none focus:border-zinc-900 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100 dark:focus:border-zinc-200"
                      />
                      {currentStep.mathInput.unitSuffix && (
                        <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 font-mono text-xs font-medium text-zinc-500 dark:text-zinc-400">
                          {currentStep.mathInput.unitSuffix}
                        </span>
                      )}
                    </div>

                    {!isStepSolved && (
                      <button
                        type="submit"
                        data-testid="check-math-input-btn"
                        disabled={!mathInputValue.trim()}
                        style={mathInputValue.trim() ? { backgroundColor: subject.accentHex } : undefined}
                        className="rounded-xl bg-zinc-300 px-5 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-700"
                      >
                        Check Answer
                      </button>
                    )}

                    <button
                      type="button"
                      data-testid="toggle-math-hint-btn"
                      aria-expanded={showMathHint}
                      onClick={() => setShowMathHint((h) => !h)}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] px-3 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      {showMathHint ? 'Hide Hint' : 'Hint'}
                    </button>
                  </div>

                  {/* Quick-insert math symbol buttons for mobile ease */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {(currentStep.mathInput.keypad ?? ['/', '-', '.', '%', 'x']).map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => setMathInputValue((v) => `${v}${sym}`)}
                        className="rounded-lg border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1 font-mono text-xs font-semibold text-zinc-700 hover:bg-zinc-100 dark:border-[#28303D] dark:bg-[#0E1117] dark:text-zinc-300"
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                </form>

                {showMathHint && (
                  <div
                    data-testid="math-hint-box"
                    className="mt-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs leading-relaxed text-blue-950 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-100"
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
                        ? 'border-emerald-600/30 bg-emerald-50 text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-950/30 dark:text-emerald-100'
                        : 'border-amber-600/30 bg-amber-50 text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-100'
                    }`}
                  >
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-bold">
                      {mathInputEval.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                          <span>Verified!</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                          <span>Pause &amp; Reconsider — Try Again</span>
                        </>
                      )}
                    </div>
                    <div><RichText text={mathInputEval.feedback} /></div>
                  </div>
                )}
              </section>
            )}

            {/* Collapsible "Go Deeper" Professor's Note / Formal Derivation Drawer */}
            {currentStep.professorNote && (
              <div className="mt-6 rounded-xl border border-[#E6E4DD] bg-white dark:border-[#28303D] dark:bg-[#161B22]">
                <button
                  type="button"
                  aria-expanded={showProfessorNote}
                  onClick={() => setShowProfessorNote((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm font-semibold text-zinc-800 transition-colors hover:bg-[#FAF9F6] dark:text-zinc-200 dark:hover:bg-[#1C232E]"
                >
                  <span className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
                    <span>Go Deeper: {currentStep.professorNote.title}</span>
                  </span>
                  {showProfessorNote ? (
                    <ChevronUp className="h-4 w-4 text-zinc-500" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-zinc-500" />
                  )}
                </button>

                {showProfessorNote && (
                  <div className="border-t border-[#ECEAE4] px-4 py-4 text-sm leading-relaxed text-zinc-700 dark:border-[#242B37] dark:text-zinc-300">
                    {currentStep.professorNote.formula && (
                      <div className="mb-3 rounded-lg bg-[#FAF9F6] px-3.5 py-2.5 font-mono text-xs font-semibold text-zinc-900 dark:bg-[#0E1117] dark:text-zinc-100">
                        {currentStep.professorNote.formula}
                      </div>
                    )}
                    <div><RichText text={currentStep.professorNote.body} /></div>
                    {currentStep.professorNote.dimensionalOrEngineeringNote && (
                      <p className="mt-2.5 text-xs text-zinc-500 dark:text-zinc-400">
                        <strong className="text-zinc-700 dark:text-zinc-300">Engineering &amp; Units Note: </strong>
                        {currentStep.professorNote.dimensionalOrEngineeringNote}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Step Navigation Footer */}
            <div className="mt-8 flex items-center justify-between gap-4 border-t border-[#E6E4DD] pt-6 dark:border-[#242B37]">
              <button
                type="button"
                disabled={stepIdx === 0}
                onClick={handlePrevious}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8D6CE] bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:opacity-40 whitespace-nowrap dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300 dark:hover:bg-[#1E2530]"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              <button
                type="button"
                disabled={!isStepSolved}
                onClick={handleAdvance}
                style={isStepSolved ? { backgroundColor: subject.accentHex } : undefined}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-300 px-6 py-2.5 text-sm font-semibold text-white transition-all hover:opacity-92 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap dark:bg-zinc-700"
              >
                <span>{stepIdx + 1 === totalSteps ? 'Complete Lesson' : 'Continue'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        ) : (
          /* Lesson Complete + "How This Connects" Cross-Disciplinary Screen */
          <section className="space-y-6" data-testid="lesson-complete-view">
            <div className="rounded-2xl border border-[#E6E4DD] bg-white p-6 sm:p-8 dark:border-[#28303D] dark:bg-[#161B22]">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-white"
                  style={{ backgroundColor: subject.accentHex }}
                >
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    Lesson Mastered · {subject.name}
                  </div>
                  <h1 className="font-display text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                    {lesson.title}
                  </h1>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[#ECEAE4] pt-5 dark:border-[#242B37]">
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Steps Completed</div>
                  <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                    {totalSteps} / {totalSteps}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">First-Try Insights</div>
                  <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                    {firstTryCorrectCount} / {totalQuizCount}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">Mastery Earned</div>
                  <div className="mt-0.5 font-mono text-lg font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                    +{100 + firstTryCorrectCount * 15} XP
                  </div>
                </div>
              </div>
            </div>

            {/* "How This Connects" Big History & Cross-Subject Links */}
            <div className="rounded-2xl border border-[#E6E4DD] bg-white p-6 dark:border-[#28303D] dark:bg-[#161B22]">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
                <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
                  How This Connects Across Disciplines
                </h2>
              </div>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                Deep understanding clicks into place when you trace the same law across science, engineering, and Big History.
              </p>

              <div className="mt-4 divide-y divide-[#ECEAE4] dark:divide-[#242B37]">
                {lesson.connections.map((conn, idx) => {
                  const targetSub = getSubjectById(conn.targetSubjectId)!;
                  return (
                    <div
                      key={idx}
                      className="flex flex-col justify-between gap-3 py-4 first:pt-2 last:pb-0 sm:flex-row sm:items-center"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FAF9F6] dark:bg-[#0E1117]"
                          style={{ color: targetSub.accentHex }}
                        >
                          <SubjectIcon subjectId={targetSub.id} className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="text-xs text-zinc-500 dark:text-zinc-400">
                            <span style={{ color: targetSub.accentHex }} className="font-semibold">
                              {targetSub.name}
                            </span>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{conn.targetConcept}</span>
                          </div>
                          <h3 className="mt-0.5 font-display text-sm font-bold text-zinc-900 dark:text-zinc-100">
                            {conn.bridgeTitle}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                            {conn.explanation}
                          </p>
                        </div>
                      </div>

                      {conn.targetLessonId && (
                        <button
                          type="button"
                          onClick={() => onNavigateLesson(conn.targetLessonId!)}
                          className="inline-flex items-center gap-1 self-start rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-100 whitespace-nowrap shrink-0 sm:self-center dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-200 dark:hover:bg-[#1E2530]"
                        >
                          Explore
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onExit(lesson.subjectId)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8D6CE] bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to {subject.name} Curriculum
              </button>

              {lesson.connections[0]?.targetLessonId && (
                <button
                  type="button"
                  onClick={() => onNavigateLesson(lesson.connections[0].targetLessonId!)}
                  style={{ backgroundColor: subject.accentHex }}
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white hover:opacity-92"
                >
                  <span>Next Connected Discovery</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
