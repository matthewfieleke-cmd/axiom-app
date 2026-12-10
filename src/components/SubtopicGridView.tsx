import React, { useMemo } from 'react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import {
  getSubjectAllLessons,
  getSubjectSubtopics,
} from '../data/subjectCatalog';
import type { RectBox } from '../engine/birdFlightMath';
import { resolveSubtopicCardBackSummary } from '../engine/cardBackCopy';
import { resolveSubtopicPhenomenonPreview } from '../engine/phenomenonPreviews';
import { SUBJECT_ROOM_THEMES } from '../engine/subjectRoomThemes';
import { SpatialRoomStage, type SpatialRoomItem } from './SpatialRoomStage';

interface SubtopicGridViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  onBack: () => void;
  onGoHome: () => void;
  onOpenConnections?: () => void;
  onOpenSubtopic: (subtopicId: string, cardRect?: RectBox) => void;
  perchEmpty?: boolean;
  launchingSubtopicId?: string | null;
  soundMuted: boolean;
  onToggleSound: () => void;
}

/**
 * Level 2 Immersive Mobile 3D VR Subtopics Room:
 * Renders all 6–8 subtopics of the chosen subject floating along a curved wrap-around
 * 3D arc inside a custom subject-themed volumetric room woven together by a glowing
 * golden 3D Catmull-Rom journey ribbon.
 */
export const SubtopicGridView: React.FC<SubtopicGridViewProps> = ({
  subject,
  progress,
  onBack,
  onGoHome,
  onOpenConnections,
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

  // Focus the subtopic containing the learner's last or next incomplete lesson
  const activeSubtopicIndex = useMemo(() => {
    if (progress.lastLessonId) {
      const fromLast = subtopics.findIndex((sub) =>
        sub.lessons.some(
          (l) =>
            l.id === progress.lastLessonId && !progress.lessons[l.id]?.completed
        )
      );
      if (fromLast !== -1) return fromLast;
    }
    const firstIncomplete = subtopics.findIndex((sub) =>
      sub.lessons.some((l) => !progress.lessons[l.id]?.completed)
    );
    return firstIncomplete !== -1 ? firstIncomplete : 0;
  }, [progress.lastLessonId, progress.lessons, subtopics]);

  const activeSubtopicId = subtopics[activeSubtopicIndex]?.id ?? null;

  const spatialItems: SpatialRoomItem[] = useMemo(
    () =>
      subtopics.map((sub) => {
        const doneCount = sub.lessons.filter((l) =>
          Boolean(progress.lessons[l.id]?.completed)
        ).length;
        const totalCount = sub.lessons.length;
        const pct =
          totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
        const isDone = totalCount > 0 && doneCount === totalCount;
        const isUpNext = sub.id === activeSubtopicId && !isDone;
        const isInProgress = !isDone && doneCount > 0;

        return {
          id: sub.id,
          testId: `subtopic-card-${sub.id}`,
          indexLabel: `${String(sub.number).padStart(2, '0')}`,
          title: sub.title,
          summary: resolveSubtopicCardBackSummary(sub),
          metaLeft:
            doneCount > 0
              ? `${doneCount}/${totalCount} done`
              : `${totalCount} lessons`,
          metaRight: `${pct}%`,
          progressPct: pct,
          isCompleted: isDone,
          isUpNext,
          isInProgress,
          preview: resolveSubtopicPhenomenonPreview(sub),
        };
      }),
    [subtopics, progress.lessons, activeSubtopicId]
  );

  const roomTheme = SUBJECT_ROOM_THEMES[subject.id];

  return (
    <SpatialRoomStage
      subjectId={subject.id}
      variant="subtopics"
      roomTitle={subject.name}
      roomSubtitle={roomTheme.roomLabel}
      backLabel="Subjects"
      onBack={onBack}
      onGoHome={onGoHome}
      onOpenConnections={onOpenConnections}
      items={spatialItems}
      initialFocusIndex={activeSubtopicIndex}
      completedCount={completedTotal}
      totalCount={allLessons.length}
      onSelectItem={(item, cardRect) => onOpenSubtopic(item.id, cardRect)}
      perchEmpty={perchEmpty}
      soundMuted={soundMuted}
      onToggleSound={onToggleSound}
      launchingItemId={launchingSubtopicId}
      useCardDiveOnSelect={false}
      primaryCtaLabel="Explore"
      testId={`subject-subtopics-${subject.id}`}
      perchTestId="subtopics-odie-perch"
    />
  );
};
