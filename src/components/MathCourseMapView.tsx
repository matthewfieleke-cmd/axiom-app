import React, { useMemo } from 'react';
import type { SubjectMeta, UserProgress } from '../types/curriculum';
import {
  MATH_COURSE_BY_ID,
  MATH_COURSE_LESSONS,
  MATH_COURSE_MODULES,
  getNextMathCourseLesson,
} from '../data/mathCourse';
import { CourseAtlasView } from './CourseAtlasView';

interface MathCourseMapViewProps {
  subject: SubjectMeta;
  progress: UserProgress;
  teacherMode: boolean;
  onToggleTeacherMode: () => void;
  onBack: () => void;
  onOpenLesson: (lessonId: string) => void;
}

export const MathCourseMapView: React.FC<MathCourseMapViewProps> = ({
  subject,
  progress,
  teacherMode,
  onToggleTeacherMode,
  onBack,
  onOpenLesson,
}) => {
  const nextCourseLesson = useMemo(
    () => getNextMathCourseLesson(progress.lessons),
    [progress.lessons]
  );

  return (
    <CourseAtlasView
      subject={subject}
      progress={progress}
      teacherMode={teacherMode}
      onToggleTeacherMode={onToggleTeacherMode}
      onBack={onBack}
      onOpenLesson={onOpenLesson}
      testId="math-course-map"
      courseKicker={`Self-Paced Course · 7 Modules · ${MATH_COURSE_LESSONS.length} Interactive Lessons`}
      courseTitle="Mathematics: Foundations to Algebra, Geometry & Data"
      courseDescription="A clear, connected route from counting and place value through fractions, proportional reasoning, algebra, geometry, statistics, and probability. Every stop opens with a puzzle, gives you live models to test, and explains why each method works."
      modules={MATH_COURSE_MODULES}
      allLessons={MATH_COURSE_LESSONS}
      lessonsById={MATH_COURSE_BY_ID}
      nextLesson={nextCourseLesson}
      entryNote="Entry stop · No prerequisites"
      prereqPrefix="Builds on"
      actionLabel="Interactive model"
      outcomeLabel="By the end"
      startLessonCta="Start"
      searchPlaceholder="Search fractions, ratios, slope, probability..."
      specToggleLabel="Show Lesson Details"
    />
  );
};
