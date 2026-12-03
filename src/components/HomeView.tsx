import React, { useMemo } from 'react';
import { Check } from 'lucide-react';
import { SUBJECTS } from '../data/subjects';
import { ALL_LESSONS } from '../data/lessons';
import {
  getSubjectAllLessons,
  getSubjectSubtopics,
} from '../data/subjectCatalog';
import { getResumeLessonState } from '../engine/progress';
import type { SubjectId, UserProgress } from '../types/curriculum';
import type { RectBox } from '../engine/birdFlightMath';
import { FlightSoundToggle, OdysseyWordmark } from './OdysseyBrand';
import { SubjectIllustration } from './SubjectIllustration';

interface HomeViewProps {
  progress: UserProgress;
  onOpenSubject: (subjectId: SubjectId, cardRect?: RectBox) => void;
  perchEmpty?: boolean;
  launchingSubjectId?: SubjectId | null;
  soundMuted: boolean;
  onToggleSound: () => void;
}

/**
 * Zero-scroll, mobile-first Home screen:
 * Displays the Odyssey Arctic tern mascot header (with quiet flight sound toggle)
 * and all 8 subjects in a symmetric 2-column by 4-row grid that fits 100dvh cleanly.
 */
export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  onOpenSubject,
  perchEmpty = false,
  launchingSubjectId = null,
  soundMuted,
  onToggleSound,
}) => {
  const resumeState = useMemo(
    () => getResumeLessonState(progress, ALL_LESSONS),
    [progress]
  );
  const activeSubjectId: SubjectId | null =
    resumeState.kind !== 'new' ? resumeState.lesson.subjectId : null;

  return (
    <div
      data-testid="home-view"
      className="flex h-dvh w-full flex-col overflow-hidden bg-[#F4ECE0] text-[#16364E]"
    >
      {/* Mascot Header with Balanced Quiet Sound Toggle */}
      <header className="shrink-0 border-b border-[#DFD4C2] bg-[#F4ECE0] pt-safe">
        <div className="mx-auto grid h-14 max-w-5xl grid-cols-[44px_1fr_44px] items-center px-3 sm:h-16 sm:px-6">
          <div aria-hidden="true" />
          <div className="flex justify-center">
            <OdysseyWordmark
              className="text-[1.5rem] sm:text-[1.75rem]"
              mascotClassName="h-9 w-9 sm:h-10 sm:w-10"
              mascotPerched={!perchEmpty}
              isActivePerch
            />
          </div>
          <div className="flex justify-end">
            <FlightSoundToggle muted={soundMuted} onToggle={onToggleSound} />
          </div>
        </div>
      </header>

      {/* 8 Subject Cards in a Symmetric 2 Columns x 4 Rows Zero-Scroll Grid */}
      <main
        id="main-content"
        aria-label="Subjects"
        className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col px-3 py-3 sm:px-6 sm:py-5 pb-safe"
      >
        <div
          data-testid="subject-grid"
          className="grid h-full min-h-0 grid-cols-2 grid-rows-4 gap-2.5 sm:gap-3.5 lg:gap-4"
        >
          {SUBJECTS.map((subject) => {
            const subtopics = getSubjectSubtopics(subject.id);
            const lessons = getSubjectAllLessons(subject.id);
            const completedCount = lessons.filter((l) =>
              Boolean(progress.lessons[l.id]?.completed)
            ).length;
            const totalCount = lessons.length;
            const pct =
              totalCount > 0
                ? Math.round((completedCount / totalCount) * 100)
                : 0;
            const isAllDone = totalCount > 0 && completedCount === totalCount;
            const isActive = activeSubjectId === subject.id;
            const isLaunching = launchingSubjectId === subject.id;

            return (
              <button
                key={subject.id}
                type="button"
                data-testid={`subject-card-${subject.id}`}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  onOpenSubject(subject.id, {
                    left: rect.left,
                    top: rect.top,
                    width: rect.width,
                    height: rect.height,
                  });
                }}
                className={`group relative flex h-full min-h-0 w-full flex-col justify-between overflow-hidden rounded-2xl border p-2.5 text-left transition-all duration-150 active:scale-[0.985] sm:p-4 md:flex-row md:items-center md:gap-4 ${
                  isLaunching
                    ? 'border-[#D95826] bg-[#FBECE5] ring-2 ring-[#D95826]/35 shadow-[0_4px_14px_rgba(217,88,38,0.18)]'
                    : isActive
                      ? 'border-[#D95826]/75 bg-[#FBF7F0] shadow-[0_1px_3px_rgba(217,88,38,0.12)]'
                      : 'border-[#D4C6B0] bg-[#FBF7F0] hover:border-[#225D58] hover:bg-[#FDFBF7]'
                }`}
              >
                {/* Field-Atlas Subject Illustration (Top on mobile, Right on desktop) */}
                <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl bg-[#F1E8D8]/80 px-2 py-1 text-[#16364E] md:order-2 md:h-full md:w-[40%] md:flex-none md:px-2.5">
                  <SubjectIllustration
                    subjectId={subject.id}
                    className="h-full max-h-[68px] w-full object-contain sm:max-h-[84px] md:max-h-[96px]"
                  />
                </div>

                {/* Subject Title, Quiet Unboxed Metadata & Progress Track */}
                <div className="mt-2 flex shrink-0 flex-col justify-between md:order-1 md:mt-0 md:h-full md:min-w-0 md:flex-1">
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <h2 className="font-display text-[13.5px] font-bold leading-tight text-[#16364E] transition-colors group-hover:text-[#225D58] sm:text-base lg:text-[1.125rem]">
                        {subject.name}
                      </h2>
                      {isAllDone && (
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-[#225D58]"
                          aria-label="Completed"
                        />
                      )}
                    </div>

                    <p className="mt-0.5 hidden text-xs leading-snug text-[#476072] line-clamp-2 md:block">
                      {subject.tagline}
                    </p>

                    <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] font-mono tabular-nums text-[#476072] sm:mt-1 sm:text-xs">
                      <span className="truncate">
                        {completedCount > 0
                          ? `${completedCount}/${totalCount} done`
                          : isActive
                            ? `${totalCount} labs`
                            : `${subtopics.length} topics · ${totalCount} labs`}
                      </span>
                      {isActive && !isAllDone && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="shrink-0 font-sans font-semibold text-[#B84316]">
                            Active
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Slim Mascot-Sage / Spruce / Vermilion Progress Track */}
                  <div
                    aria-hidden="true"
                    className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[#E3D8C5] sm:mt-2"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isActive ? 'bg-[#D95826]' : 'bg-[#225D58]'
                      }`}
                      style={{ width: `${Math.max(pct, isActive ? 8 : 0)}%` }}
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
