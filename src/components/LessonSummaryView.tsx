import React from 'react';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
} from 'lucide-react';
import type { Lesson, SubjectMeta } from '../types/curriculum';
import type { LessonSummaryData } from '../engine/lessonBriefing';
import { getSubjectById } from '../data/subjects';
import { SubjectIcon } from './SubjectIcon';
import { MathText, RichText } from './Term';

interface LessonSummaryViewProps {
  lesson: Lesson;
  subject: SubjectMeta;
  summary: LessonSummaryData;
  interactiveStepCount: number;
  firstTryCorrectCount: number;
  totalQuizCount: number;
  onNavigateLesson: (lessonId: string) => void;
}

export const LessonSummaryView: React.FC<LessonSummaryViewProps> = ({
  lesson,
  subject,
  summary,
  interactiveStepCount,
  firstTryCorrectCount,
  totalQuizCount,
  onNavigateLesson,
}) => {
  const xpEarned = 100 + firstTryCorrectCount * 15;

  return (
    <article
      data-testid="lesson-complete-view"
      className="mx-auto max-w-3xl space-y-8 pb-8"
    >
      {/* Clean Editorial Summary Header & Tabular Progress Metrics */}
      <header className="rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-6 sm:p-7 dark:border-[#243A52] dark:bg-[#122234]">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623]">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="font-mono text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              Lesson Summary · {subject.name}
              {lesson.courseCode ? ` · ${lesson.courseCode}` : ''}
            </div>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#10253A] text-balance sm:text-[1.85rem] dark:text-[#F3EFE6]">
              <RichText text={lesson.title} />
            </h1>
          </div>
        </div>

        <p
          data-testid="summary-central-resolution"
          className="mt-4 max-w-[68ch] text-[15px] leading-[1.7] text-[#10253A]/90 sm:text-base dark:text-[#E8E4DB]"
        >
          <RichText text={summary.centralResolution} />
        </p>

        <div className="mt-5 grid grid-cols-3 gap-4 border-t border-[#E5DFD2] pt-4 dark:border-[#1D3045]">
          <div>
            <div className="text-xs text-[#42586E] dark:text-[#A5B8CB]">Steps Completed</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#10253A] sm:text-lg dark:text-[#F3EFE6]">
              {interactiveStepCount} / {interactiveStepCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#42586E] dark:text-[#A5B8CB]">First-Try Insights</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#10253A] sm:text-lg dark:text-[#F3EFE6]">
              {firstTryCorrectCount} / {totalQuizCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#42586E] dark:text-[#A5B8CB]">Progress Earned</div>
            <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#0F766E] sm:text-lg dark:text-[#2DD4BF]">
              +{xpEarned} XP
            </div>
          </div>
        </div>
      </header>

      {/* Section 1: Detailed Concept Synthesis */}
      <section aria-labelledby="summary-concepts-heading" className="space-y-4">
        <h2
          id="summary-concepts-heading"
          className="font-display text-xl font-bold text-[#10253A] dark:text-[#F3EFE6]"
        >
          Key Concepts in Detail
        </h2>

        <ol
          data-testid="summary-detailed-concepts"
          className="divide-y divide-[#DDD5C5] border-y border-[#DDD5C5] dark:divide-[#243A52] dark:border-[#243A52]"
        >
          {summary.detailedConcepts.map((concept, idx) => (
            <li key={idx} className="flex items-start gap-4 py-4">
              <span
                aria-hidden="true"
                className="mt-0.5 font-mono text-xs font-bold tabular-nums text-[#0F766E] dark:text-[#2DD4BF]"
              >
                {String(idx + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0 space-y-1">
                <h3 className="font-display text-base font-bold text-[#10253A] dark:text-[#F3EFE6]">
                  <RichText text={concept.heading} />
                </h3>
                <p className="max-w-[66ch] text-sm leading-relaxed text-[#42586E] dark:text-[#CBD5E1]">
                  <RichText text={concept.explanation} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Section 2: Core Mathematical / Scientific Relationship & Formal Depth */}
      {(summary.coreFormulation || summary.formalFormulation) && (
        <section aria-labelledby="summary-formulation-heading" className="space-y-4">
          <h2
            id="summary-formulation-heading"
            className="font-display text-xl font-bold text-[#10253A] dark:text-[#F3EFE6]"
          >
            Core Relationship &amp; Formal Precision
          </h2>

          {summary.coreFormulation && (
            <div
              data-testid="summary-core-formula"
              className="rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] px-5 py-5 text-center dark:border-[#243A52] dark:bg-[#122234]"
            >
              <div className="font-mono text-[11px] font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
                Essential Principle
              </div>
              <div className="mt-2 overflow-x-auto font-mono text-base font-semibold tracking-tight text-[#10253A] sm:text-lg dark:text-[#F3EFE6]">
                <MathText text={summary.coreFormulation.equation} />
              </div>
              <p className="mx-auto mt-2.5 max-w-[60ch] text-xs leading-relaxed text-[#42586E] sm:text-[13px] dark:text-[#A5B8CB]">
                <RichText text={summary.coreFormulation.caption} />
              </p>
            </div>
          )}

          {summary.formalFormulation && (
            <div
              data-testid="summary-formal-formulation"
              className="rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-5 sm:p-6 dark:border-[#243A52] dark:bg-[#122234]"
            >
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#C47A14] dark:text-[#F59E0B]">
                <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Formal Formulation · {summary.formalFormulation.title}</span>
              </div>

              {summary.formalFormulation.formula && (
                <div className="mt-3 rounded-xl border border-[#E5DFD2] bg-[#F6F2E9] px-4 py-3 overflow-x-auto font-mono text-xs font-semibold text-[#10253A] sm:text-[13px] dark:border-[#1D3045] dark:bg-[#0B1623] dark:text-[#F3EFE6]">
                  <MathText text={summary.formalFormulation.formula} />
                </div>
              )}

              <p className="mt-3 max-w-[66ch] text-sm leading-relaxed text-[#42586E] dark:text-[#CBD5E1]">
                <RichText text={summary.formalFormulation.body} />
              </p>

              {summary.formalFormulation.regimeOfValidity && (
                <div className="mt-3.5 border-t border-[#E5DFD2] pt-3 text-xs leading-relaxed text-[#42586E] dark:border-[#1D3045] dark:text-[#A5B8CB]">
                  <strong className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                    Assumptions &amp; Regime of Validity:{' '}
                  </strong>
                  <RichText text={summary.formalFormulation.regimeOfValidity} />
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* Section 3: Key Terms Reference Sheet */}
      {summary.keyTerms.length > 0 && (
        <section aria-labelledby="summary-terms-heading" className="space-y-3.5">
          <div className="flex items-center gap-2">
            <BookMarked
              className="h-4 w-4 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]"
              aria-hidden="true"
            />
            <h2
              id="summary-terms-heading"
              className="font-display text-xl font-bold text-[#10253A] dark:text-[#F3EFE6]"
            >
              Key Terms Reference
            </h2>
          </div>

          <dl
            data-testid="summary-key-terms"
            className="grid divide-y divide-[#E5DFD2] rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] sm:grid-cols-2 sm:divide-y-0 dark:divide-[#1D3045] dark:border-[#243A52] dark:bg-[#122234]"
          >
            {summary.keyTerms.map((term, idx) => {
              const isRightCol = idx % 2 === 1;
              const isSecondRowOrLater = idx >= 2;
              return (
                <div
                  key={term.id}
                  className={`p-4 sm:p-5 ${
                    isRightCol ? 'sm:border-l sm:border-[#E5DFD2] dark:sm:border-[#1D3045]' : ''
                  } ${
                    isSecondRowOrLater
                      ? 'sm:border-t sm:border-[#E5DFD2] dark:sm:border-[#1D3045]'
                      : ''
                  }`}
                >
                  <dt className="font-display text-sm font-bold text-[#10253A] dark:text-[#F3EFE6]">
                    {term.term}
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-[#42586E] sm:text-[13px] dark:text-[#CBD5E1]">
                    <RichText text={term.definition} />
                  </dd>
                </div>
              );
            })}
          </dl>
        </section>
      )}

      {/* Section 4: Evidence, Limits & Primary Sources (Biology & Big History) */}
      {summary.howWeKnow && (
        <section
          aria-labelledby="summary-evidence-heading"
          className="rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-5 sm:p-6 space-y-3.5 dark:border-[#243A52] dark:bg-[#122234]"
        >
          <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#C47A14] dark:text-[#F59E0B]">
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            <h2 id="summary-evidence-heading">
              How We Know · {summary.howWeKnow.dataLabel}
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-[#10253A] dark:text-[#F3EFE6]">
            {summary.howWeKnow.whatItEstablishes}
          </p>

          {summary.howWeKnow.analogyLimit && (
            <div className="border-t border-[#E5DFD2] pt-3 text-xs leading-relaxed text-[#42586E] dark:border-[#1D3045] dark:text-[#CBD5E1]">
              <strong className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                Where common analogies break down:{' '}
              </strong>
              {summary.howWeKnow.analogyLimit}
            </div>
          )}

          <div className="border-t border-[#E5DFD2] pt-3 text-xs leading-relaxed text-[#42586E] dark:border-[#1D3045] dark:text-[#CBD5E1]">
            <strong className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
              What remains open:{' '}
            </strong>
            {summary.howWeKnow.whatRemainsUncertain}
          </div>

          {summary.howWeKnow.sources.length > 0 && (
            <ul className="space-y-1.5 border-t border-[#E5DFD2] pt-3 text-xs dark:border-[#1D3045]">
              {summary.howWeKnow.sources.map((src, idx) => (
                <li key={idx}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#0F766E] underline-offset-2 hover:underline dark:text-[#2DD4BF]"
                  >
                    <span>{src.citation}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                  <span className="ml-1.5 text-[11px] text-[#42586E] dark:text-[#94A3B8]">
                    — {src.institutionOrJournal}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Section 5: Cross-Disciplinary Connections Across Odyssey */}
      {lesson.connections.length > 0 && (
        <section
          aria-labelledby="summary-connections-heading"
          className="rounded-2xl border border-[#DDD5C5] bg-[#FCFBF7] p-5 sm:p-6 dark:border-[#243A52] dark:bg-[#122234]"
        >
          <div className="flex items-center gap-2">
            <Compass className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
            <h2
              id="summary-connections-heading"
              className="font-display text-lg font-bold text-[#10253A] dark:text-[#F3EFE6]"
            >
              How This Connects Across Odyssey
            </h2>
          </div>
          <p className="mt-1 text-xs text-[#42586E] sm:text-sm dark:text-[#A5B8CB]">
            Follow the same underlying principle across other subjects and scales of Big History.
          </p>

          <div className="mt-4 divide-y divide-[#E5DFD2] dark:divide-[#1D3045]">
            {lesson.connections.map((conn, idx) => {
              const targetSub = getSubjectById(conn.targetSubjectId);
              if (!targetSub) return null;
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
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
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
        </section>
      )}
    </article>
  );
};
