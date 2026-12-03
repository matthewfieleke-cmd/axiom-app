import React, { useMemo } from 'react';
import { ArrowLeft, Check, ChevronRight } from 'lucide-react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import {
  getSubjectAllLessons,
  getSubjectSubtopics,
} from '../data/subjectCatalog';
import type { RectBox } from '../engine/birdFlightMath';
import { FlightSoundToggle, OdysseyMascot } from './OdysseyBrand';

interface SubtopicGridViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  onBack: () => void;
  onGoHome: () => void;
  onOpenSubtopic: (subtopicId: string, cardRect?: RectBox) => void;
  perchEmpty?: boolean;
  launchingSubtopicId?: string | null;
  arriveViaFlight?: boolean;
  soundMuted: boolean;
  onToggleSound: () => void;
}

/**
 * Level 2 Zero-Scroll Subject View:
 * Displays a symmetric 2x3 (6 subtopics) or 2x4 (8 subtopics) grid of subtopic cards
 * that fits 100dvh cleanly on mobile and desktop without scrolling.
 */
export const SubtopicGridView: React.FC<SubtopicGridViewProps> = ({
  subject,
  progress,
  onBack,
  onGoHome,
  onOpenSubtopic,
  perchEmpty = false,
  launchingSubtopicId = null,
  arriveViaFlight = false,
  soundMuted,
  onToggleSound,
}) => {
  const subtopics = useMemo(
    () => getSubjectSubtopics(subject.id),
    [subject.id]
  );
  const allLessons = useMemo(
    () => getSubjectAllLessons(subject.id),
    [subject.id]
  );

  const completedTotal = useMemo(
    () =>
      allLessons.filter((l) => Boolean(progress.lessons[l.id]?.completed))
        .length,
    [allLessons, progress.lessons]
  );

  // Highlight the subtopic containing the learner's last/next active lesson
  const activeSubtopicId = useMemo(() => {
    if (progress.lastLessonId) {
      const fromLast = subtopics.find((sub) =>
        sub.lessons.some(
          (l) =>
            l.id === progress.lastLessonId && !progress.lessons[l.id]?.completed
        )
      );
      if (fromLast) return fromLast.id;
    }
    const firstIncomplete = subtopics.find((sub) =>
      sub.lessons.some((l) => !progress.lessons[l.id]?.completed)
    );
    return firstIncomplete?.id ?? subtopics[0]?.id ?? null;
  }, [progress.lastLessonId, progress.lessons, subtopics]);

  const isEightGrid = subtopics.length > 6;

  return (
    <div
      data-testid={`subject-subtopics-${subject.id}`}
      className="flex h-dvh w-full flex-col overflow-hidden bg-[#F4ECE0] text-[#16364E]"
    >
      {/* Compact Top Navigation Bar with Perched Top-Right Mascot Tile */}
      <header className="shrink-0 border-b border-[#DFD4C2] bg-[#F4ECE0] pt-safe">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2 text-xs font-semibold text-[#476072] transition-colors hover:bg-[#EAE0CE] hover:text-[#16364E] whitespace-nowrap shrink-0 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Subjects</span>
          </button>

          <h1 className="min-w-0 truncate font-display text-base font-bold text-[#16364E] sm:text-xl">
            {subject.name}
          </h1>

          <div className="flex shrink-0 items-center gap-1">
            <span className="hidden font-mono text-xs tabular-nums text-[#476072] whitespace-nowrap sm:inline">
              {completedTotal}/{allLessons.length}
            </span>
            <FlightSoundToggle muted={soundMuted} onToggle={onToggleSound} />
            <button
              type="button"
              onClick={onGoHome}
              aria-label="Odyssey home"
              className="flex h-11 w-11 items-center justify-center rounded-xl transition-transform active:scale-95"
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

      {/* Quiet Context Line */}
      <div className="mx-auto flex w-full max-w-5xl shrink-0 items-center justify-between gap-2 px-4 pt-2.5 pb-1 sm:px-6 sm:pt-3.5">
        <p className="truncate text-xs text-[#476072] sm:text-sm">
          Choose a subtopic ·{' '}
          <span className="font-mono tabular-nums">
            {subtopics.length} topics
          </span>
        </p>
        <span className="font-mono text-xs tabular-nums text-[#225D58]">
          {completedTotal}/{allLessons.length} done
        </span>
      </div>

      {/* Symmetric Subtopic Card Grid (2x3 or 2x4, Zero Scroll) */}
      <main
        id="main-content"
        aria-label={`${subject.name} subtopics`}
        className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-3 py-2 sm:px-6 sm:py-3.5 pb-safe"
      >
        <div
          data-testid="subtopic-grid"
          className={`grid h-full min-h-0 grid-cols-2 gap-2.5 sm:gap-3.5 ${
            isEightGrid ? 'grid-rows-4' : 'grid-rows-3'
          }`}
        >
          {subtopics.map((sub, idx) => {
            const doneCount = sub.lessons.filter((l) =>
              Boolean(progress.lessons[l.id]?.completed)
            ).length;
            const totalCount = sub.lessons.length;
            const pct =
              totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
            const isDone = totalCount > 0 && doneCount === totalCount;
            const isUpNext = sub.id === activeSubtopicId && !isDone;
            const isLaunching = launchingSubtopicId === sub.id;

            return (
              <button
                key={sub.id}
                type="button"
                data-testid={`subtopic-card-${sub.id}`}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  onOpenSubtopic(sub.id, {
                    left: rect.left,
                    top: rect.top,
                    width: rect.width,
                    height: rect.height,
                  });
                }}
                style={
                  arriveViaFlight
                    ? { animationDelay: `${560 + idx * 42}ms` }
                    : undefined
                }
                className={`group flex h-full min-h-0 w-full flex-col justify-between overflow-hidden rounded-2xl border p-3 text-left transition-all duration-150 active:scale-[0.985] sm:p-4 ${
                  arriveViaFlight ? 'odyssey-card-arrive' : ''
                } ${
                  isLaunching
                    ? 'border-[#D95826] bg-[#FBECE5] ring-2 ring-[#D95826]/35 shadow-[0_4px_14px_rgba(217,88,38,0.18)]'
                    : isUpNext
                      ? 'border-[#D95826]/75 bg-[#FBF7F0] shadow-[0_1px_3px_rgba(217,88,38,0.1)]'
                      : 'border-[#D4C6B0] bg-[#FBF7F0] hover:border-[#225D58] hover:bg-[#FDFBF7]'
                }`}
              >
                <div className="min-h-0 min-w-0 flex-1 overflow-hidden">
                  {/* Top Index + Quiet Status */}
                  <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                    <span className="font-mono font-semibold tabular-nums text-[#225D58]">
                      {String(sub.number).padStart(2, '0')}
                    </span>
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#225D58]">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Done</span>
                      </span>
                    ) : isUpNext ? (
                      <span className="font-semibold text-[#B84316]">
                        Up next
                      </span>
                    ) : (
                      <ChevronRight
                        className="h-3.5 w-3.5 text-[#8A7B66] transition-transform group-hover:translate-x-0.5 group-hover:text-[#225D58]"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  {/* Subtopic Title */}
                  <h2
                    className={`mt-1 font-display font-bold leading-snug text-[#16364E] transition-colors group-hover:text-[#225D58] line-clamp-2 ${
                      isEightGrid
                        ? 'text-[13.5px] sm:text-base'
                        : 'text-[14.5px] sm:text-lg'
                    }`}
                  >
                    {sub.title}
                  </h2>

                  {/* Concise Summary on Spacious Cells */}
                  <p
                    className={`mt-1 text-xs leading-relaxed text-[#476072] ${
                      isEightGrid
                        ? 'hidden md:line-clamp-2'
                        : 'line-clamp-3'
                    }`}
                  >
                    {sub.summary}
                  </p>
                </div>

                {/* Bottom Lesson Count + Slim Progress Track */}
                <div className="mt-2 shrink-0">
                  <div className="mb-1 flex items-center justify-between text-[10.5px] font-mono tabular-nums text-[#476072] sm:text-xs">
                    <span>
                      {doneCount > 0
                        ? `${doneCount}/${totalCount} done`
                        : `${totalCount} lessons`}
                    </span>
                    <span>{pct}%</span>
                  </div>
                  <div
                    aria-hidden="true"
                    className="h-1 w-full overflow-hidden rounded-full bg-[#E3D8C5]"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isUpNext ? 'bg-[#D95826]' : 'bg-[#225D58]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
};
