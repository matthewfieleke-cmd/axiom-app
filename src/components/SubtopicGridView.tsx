import React, { useMemo } from 'react';
import { ArrowLeft, Check, ChevronRight } from 'lucide-react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import {
  getSubjectAllLessons,
  getSubjectSubtopics,
} from '../data/subjectCatalog';
import type { RectBox } from '../engine/birdFlightMath';
import { FlightSoundToggle, OdysseyMascot } from './OdysseyBrand';
import { SpatialCanopy, getSpatialCardVars } from './SpatialCanopy';

interface SubtopicGridViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  onBack: () => void;
  onGoHome: () => void;
  onOpenSubtopic: (subtopicId: string, cardRect?: RectBox) => void;
  perchEmpty?: boolean;
  launchingSubtopicId?: string | null;
  soundMuted: boolean;
  onToggleSound: () => void;
}

/**
 * Level 2 Zero-Scroll Subject View:
 * Displays a symmetric 2x3 (6 subtopics) or 2x4 (8 subtopics) curved VR-inspired
 * 3D spatial canopy of subtopic cards that fits 100dvh cleanly without scrolling.
 */
export const SubtopicGridView: React.FC<SubtopicGridViewProps> = ({
  subject,
  progress,
  onBack,
  onGoHome,
  onOpenSubtopic,
  perchEmpty = false,
  launchingSubtopicId = null,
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
  const totalRows = isEightGrid ? 4 : 3;

  return (
    <div
      data-testid={`subject-subtopics-${subject.id}`}
      className="odyssey-spatial-room flex h-dvh w-full flex-col overflow-hidden bg-[#F4ECE0] text-[#16364E]"
    >
      {/* Compact Top Navigation Bar with Perched Top-Right Mascot Tile */}
      <header className="relative z-20 shrink-0 overflow-visible border-b border-[#DFD4C2] bg-[#F4ECE0] pt-safe">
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
              data-testid="subtopics-odie-perch"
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

      {/* Curved 3D Spatial Subtopic Canopy (2x3 or 2x4, Zero Scroll) */}
      <main
        id="main-content"
        aria-label={`${subject.name} subtopics`}
        className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-3.5 pt-3.5 pb-3 sm:px-6 sm:py-4 pb-safe"
      >
        <SpatialCanopy
          data-testid="subtopic-grid"
          className={`grid h-full min-h-0 grid-cols-2 gap-3 sm:gap-4 ${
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

            const colNorm = idx % 2 === 0 ? -1 : 1;
            const rowIndex = Math.floor(idx / 2);
            const rowNorm =
              totalRows > 1 ? (rowIndex / (totalRows - 1)) * 2 - 1 : 0;
            const spatialVars = getSpatialCardVars(colNorm, rowNorm, idx);

            return (
              <button
                key={sub.id}
                type="button"
                data-testid={`subtopic-card-${sub.id}`}
                style={spatialVars}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  onOpenSubtopic(sub.id, {
                    left: rect.left,
                    top: rect.top,
                    width: rect.width,
                    height: rect.height,
                  });
                }}
                className="odyssey-vr-hit group flex h-full min-h-0 w-full rounded-2xl text-left"
              >
                <div className="odyssey-vr-float-layer flex h-full min-h-0 w-full">
                  <div
                    className={`odyssey-vr-card flex h-full min-h-0 w-full flex-col justify-between rounded-2xl border p-3 sm:p-4 ${
                      isLaunching
                        ? 'odyssey-vr-card-active border-[#D95826] bg-[#FBECE5] ring-2 ring-[#D95826]/35'
                        : isUpNext
                          ? 'odyssey-vr-card-active border-[#D95826]/80 bg-[#FBF7F0]'
                          : 'border-[#D4C6B0] bg-[#FBF7F0] group-hover:border-[#225D58]'
                    }`}
                  >
                    <div className="odyssey-vr-card-depth min-h-0 min-w-0 flex-1 overflow-hidden">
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

                      {/* Concise Summary giving tactile editorial weight inside every floating card */}
                      <p
                        className={`mt-1 leading-snug text-[#476072] ${
                          isEightGrid
                            ? 'line-clamp-2 text-[11px] sm:text-xs'
                            : 'line-clamp-3 text-xs leading-relaxed'
                        }`}
                      >
                        {sub.summary}
                      </p>
                    </div>

                    {/* Bottom Lesson Count + Slim Progress Track */}
                    <div className="odyssey-vr-card-depth mt-1.5 shrink-0">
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
                  </div>
                </div>
              </button>
            );
          })}
        </SpatialCanopy>
      </main>
    </div>
  );
};
