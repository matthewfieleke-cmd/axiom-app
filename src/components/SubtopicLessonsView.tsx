import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import { paginateItems, type SubtopicMeta } from '../data/subjectCatalog';
import { FlightSoundToggle, OdysseyMascot } from './OdysseyBrand';
import { SpatialCanopy, getSpatialCardVars } from './SpatialCanopy';

interface SubtopicLessonsViewProps {
  subject: SubjectMeta;
  subtopic: SubtopicMeta;
  progress: UserProgress;
  onBackToSubject: () => void;
  onGoHome: () => void;
  onOpenLesson: (lessonId: string) => void;
  perchEmpty?: boolean;
  soundMuted: boolean;
  onToggleSound: () => void;
}

const LESSONS_PER_PAGE = 5;

/**
 * Level 3 Zero-Scroll Subtopic Lesson List:
 * Displays lessons in clean, generous floating VR-inspired spatial cards paginated
 * 5 per screen with ergonomic bottom-thumb Previous/Next pagination controls.
 */
export const SubtopicLessonsView: React.FC<SubtopicLessonsViewProps> = ({
  subject,
  subtopic,
  progress,
  onBackToSubject,
  onGoHome,
  onOpenLesson,
  perchEmpty = false,
  soundMuted,
  onToggleSound,
}) => {
  // Open on the page containing the learner's next incomplete lesson in this subtopic
  const nextLessonIdx = useMemo(() => {
    if (progress.lastLessonId) {
      const lastIdx = subtopic.lessons.findIndex(
        (l) =>
          l.id === progress.lastLessonId && !progress.lessons[l.id]?.completed
      );
      if (lastIdx !== -1) return lastIdx;
    }
    const firstIncomplete = subtopic.lessons.findIndex(
      (l) => !progress.lessons[l.id]?.completed
    );
    return firstIncomplete !== -1 ? firstIncomplete : 0;
  }, [progress.lastLessonId, progress.lessons, subtopic.lessons]);

  const [page, setPage] = useState<number>(() =>
    Math.floor(nextLessonIdx / LESSONS_PER_PAGE)
  );

  useEffect(() => {
    setPage(Math.floor(nextLessonIdx / LESSONS_PER_PAGE));
  }, [subtopic.id, nextLessonIdx]);

  const pagination = useMemo(
    () => paginateItems(subtopic.lessons, page, LESSONS_PER_PAGE),
    [subtopic.lessons, page]
  );

  const completedCount = useMemo(
    () =>
      subtopic.lessons.filter((l) => Boolean(progress.lessons[l.id]?.completed))
        .length,
    [subtopic.lessons, progress.lessons]
  );

  const nextLesson = subtopic.lessons[nextLessonIdx] ?? subtopic.lessons[0];
  const visibleCount = pagination.items.length;

  return (
    <div
      data-testid={`subtopic-lessons-${subtopic.id}`}
      className="odyssey-spatial-room flex h-dvh w-full flex-col overflow-hidden bg-[#F4ECE0] text-[#16364E]"
    >
      {/* Compact Top Navigation Bar with Perched Top-Right Mascot Tile */}
      <header className="relative z-20 shrink-0 overflow-visible border-b border-[#DFD4C2] bg-[#F4ECE0] pt-safe">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-6">
          <button
            type="button"
            onClick={onBackToSubject}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-xs font-semibold text-[#476072] transition-colors hover:bg-[#EAE0CE] hover:text-[#16364E] whitespace-nowrap shrink-0 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{subject.shortName}</span>
          </button>

          <div className="min-w-0 text-center">
            <span className="block truncate font-display text-sm font-bold text-[#16364E] sm:text-base">
              {String(subtopic.number).padStart(2, '0')} ·{' '}
              {subtopic.shortLabel.replace(/^[MU]\d+\s+/i, '')}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <span className="hidden font-mono text-xs tabular-nums text-[#476072] whitespace-nowrap sm:inline">
              {completedCount}/{subtopic.lessons.length}
            </span>
            <FlightSoundToggle muted={soundMuted} onToggle={onToggleSound} />
            <button
              type="button"
              data-testid="lessons-odie-perch"
              onClick={onGoHome}
              aria-label="Fly Home with Odie"
              className="flex h-11 w-11 items-center justify-center overflow-visible rounded-xl transition-transform duration-150 hover:scale-[1.05] active:scale-95"
            >
              <OdysseyMascot
                className="h-9 w-9 sm:h-10 sm:w-10"
                alt=""
                perched={!perchEmpty}
                isActivePerch
              />
            </button>
          </div>
        </div>
      </header>

      {/* Subtopic Title & Compact Focus Line */}
      <div className="mx-auto w-full max-w-4xl shrink-0 px-4 pt-3 pb-1.5 sm:px-6 sm:pt-4">
        <div className="flex items-baseline justify-between gap-2">
          <h1 className="truncate font-display text-lg font-bold text-[#16364E] sm:text-2xl">
            {subtopic.title}
          </h1>
          <span className="shrink-0 font-mono text-xs tabular-nums text-[#476072] sm:hidden">
            {completedCount}/{subtopic.lessons.length}
          </span>
        </div>
        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[#476072] sm:text-sm">
          {subtopic.summary}
        </p>
      </div>

      {/* Curved 3D Spatial Paged Lesson Arc (5 Generous Touch Rows, Zero Scroll) */}
      <main
        id="main-content"
        aria-label={`${subtopic.title} lessons`}
        className="mx-auto flex min-h-0 w-full max-w-4xl flex-1 flex-col px-3.5 pt-3 pb-3 sm:px-6 sm:py-3.5"
      >
        <SpatialCanopy className="flex h-full min-h-0 w-full flex-col justify-start gap-2.5 sm:gap-3">
          {pagination.items.map((lesson, idx) => {
            const globalIdx = pagination.startIndex + idx;
            const rec = progress.lessons[lesson.id];
            const isDone = Boolean(rec?.completed);
            const inProgress = !isDone && (rec?.highestStepIndex ?? 0) > 0;
            const isNext = lesson.id === nextLesson?.id && !isDone;
            const rowNorm =
              visibleCount > 1 ? (idx / (visibleCount - 1)) * 2 - 1 : 0;
            const spatialVars = getSpatialCardVars(0, rowNorm, idx);

            return (
              <button
                key={lesson.id}
                type="button"
                data-testid={`lesson-row-${lesson.id}`}
                style={spatialVars}
                onClick={() => onOpenLesson(lesson.id)}
                className="odyssey-vr-hit group flex min-h-[58px] max-h-[104px] w-full flex-1 rounded-2xl text-left"
              >
                <div className="odyssey-vr-float-layer flex h-full w-full">
                  <div
                    className={`odyssey-vr-card flex h-full w-full items-center gap-3 rounded-2xl border bg-[#FBF7F0] px-3.5 py-2 sm:gap-4 sm:px-5 ${
                      isNext || inProgress
                        ? 'odyssey-vr-card-active border-[#D95826]/80'
                        : 'border-[#D4C6B0] group-hover:border-[#225D58]'
                    }`}
                  >
                    {/* Status / Order Circle */}
                    <span
                      aria-hidden="true"
                      className={`odyssey-vr-card-depth flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold sm:h-9 sm:w-9 ${
                        isDone
                          ? 'bg-[#225D58] text-white'
                          : isNext || inProgress
                            ? 'border-2 border-[#D95826] bg-[#FBECE5] text-[#B84316]'
                            : 'border border-[#CBBCA4] bg-[#F4ECE0] text-[#476072]'
                      }`}
                    >
                      {isDone ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        globalIdx + 1
                      )}
                    </span>

                    {/* Lesson Metadata, Title & Central Question */}
                    <div className="odyssey-vr-card-depth min-w-0 flex-1 overflow-hidden">
                      <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums text-[#476072]">
                        <span className="font-semibold text-[#225D58]">
                          {lesson.courseCode ?? `Lesson ${globalIdx + 1}`}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{lesson.durationMinutes} min</span>
                        {isDone ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-sans font-semibold text-[#225D58]">
                              Done
                            </span>
                          </>
                        ) : inProgress ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-sans font-semibold text-[#B84316]">
                              In progress
                            </span>
                          </>
                        ) : isNext ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-sans font-semibold text-[#B84316]">
                              Next up
                            </span>
                          </>
                        ) : null}
                      </div>

                      <div className="mt-0.5 line-clamp-2 font-display text-[14.5px] font-bold leading-snug text-[#16364E] transition-colors group-hover:text-[#225D58] sm:line-clamp-1 sm:text-base">
                        {lesson.title}
                      </div>

                      <div className="hidden truncate text-xs text-[#476072] sm:block">
                        {lesson.centralQuestion ?? lesson.subtitle}
                      </div>
                    </div>

                    <ChevronRight
                      className="odyssey-vr-card-depth h-4 w-4 shrink-0 text-[#8A7B66] transition-transform group-hover:translate-x-0.5 group-hover:text-[#225D58]"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </SpatialCanopy>
      </main>

      {/* Ergonomic Bottom Pagination / Primary Action Dock */}
      <footer className="shrink-0 border-t border-[#DFD4C2] bg-[#FBF7F0] pb-safe">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-3 px-3 sm:px-6">
          {pagination.totalPages > 1 ? (
            <>
              <button
                type="button"
                data-testid="lessons-prev-page"
                disabled={!pagination.hasPrev}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#CBBCA4] bg-[#F4ECE0] px-3.5 py-2 text-xs font-semibold text-[#16364E] transition-colors hover:border-[#225D58] hover:bg-[#EAE0CE] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap sm:px-4 sm:text-sm"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <div className="flex flex-col items-center gap-1">
                <span
                  data-testid="lessons-page-indicator"
                  className="font-mono text-xs font-medium tabular-nums text-[#476072]"
                >
                  Page {pagination.page + 1} of {pagination.totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: pagination.totalPages }, (_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={`Go to page ${i + 1}`}
                      aria-current={i === pagination.page ? 'page' : undefined}
                      onClick={() => setPage(i)}
                      className={`h-2 rounded-full transition-all ${
                        i === pagination.page
                          ? 'w-5 bg-[#225D58]'
                          : 'w-2 bg-[#CBBCA4] hover:bg-[#8CA591]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                data-testid="lessons-next-page"
                disabled={!pagination.hasNext}
                onClick={() =>
                  setPage((p) => Math.min(pagination.totalPages - 1, p + 1))
                }
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#225D58] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#194A46] disabled:cursor-not-allowed disabled:bg-[#CBBCA4] disabled:text-[#476072] whitespace-nowrap sm:px-4 sm:text-sm"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <span className="font-mono text-xs tabular-nums text-[#476072]">
                {subtopic.lessons.length} lessons · {completedCount} completed
              </span>
              {nextLesson && (
                <button
                  type="button"
                  onClick={() => onOpenLesson(nextLesson.id)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#225D58] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#194A46] whitespace-nowrap sm:text-sm"
                >
                  <span>
                    {completedCount > 0 ? 'Continue' : 'Start topic'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </>
          )}
        </div>
      </footer>
    </div>
  );
};
