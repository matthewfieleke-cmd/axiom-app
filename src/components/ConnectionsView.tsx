import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { SUBJECTS, getSubjectById } from '../data/subjects';
import { ALL_LESSONS } from '../data/lessons';
import type { SubjectId } from '../types/curriculum';
import { SubjectIcon } from './SubjectIcon';

interface ConnectionsViewProps {
  onOpenLesson: (lessonId: string) => void;
}

const NODE_POSITIONS: Record<SubjectId, { x: number; y: number }> = {
  bighistory: { x: 300, y: 170 }, // Unifying center
  physics: { x: 140, y: 78 },
  chemistry: { x: 460, y: 78 },
  biology: { x: 520, y: 195 },
  math: { x: 80, y: 195 },
  cs: { x: 155, y: 295 },
  ce: { x: 300, y: 312 },
  ee: { x: 445, y: 295 },
};

export const ConnectionsView: React.FC<ConnectionsViewProps> = ({ onOpenLesson }) => {
  const [activeSubjectId, setActiveSubjectId] = useState<SubjectId>('bighistory');
  const activeLesson = ALL_LESSONS.find((l) => l.subjectId === activeSubjectId)!;
  const activeSubject = getSubjectById(activeSubjectId)!;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          Big History &amp; Interdisciplinary Synthesis
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
          How Every Subject Interlocks
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Select any discipline in the knowledge web to inspect how its flagship discovery powers and depends on the other seven fields.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        {/* Interactive SVG Knowledge Graph */}
        <div className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]">
          <svg
            viewBox="0 0 600 370"
            className="h-auto w-full select-none"
            role="img"
            aria-label="Interactive knowledge web connecting all 8 subjects"
          >
            {/* All cross-connection edges */}
            {ALL_LESSONS.flatMap((lesson) =>
              lesson.connections.map((conn, idx) => {
                const from = NODE_POSITIONS[lesson.subjectId];
                const to = NODE_POSITIONS[conn.targetSubjectId];
                const isHighlighted =
                  lesson.subjectId === activeSubjectId ||
                  conn.targetSubjectId === activeSubjectId;
                return (
                  <line
                    key={`${lesson.id}-${conn.targetSubjectId}-${idx}`}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={isHighlighted ? activeSubject.accentHex : '#CBD5E1'}
                    strokeWidth={isHighlighted ? 2.4 : 1.1}
                    opacity={isHighlighted ? 0.85 : 0.35}
                  />
                );
              })
            )}

            {/* Subject Nodes */}
            {SUBJECTS.map((sub) => {
              const pos = NODE_POSITIONS[sub.id];
              const isSelected = sub.id === activeSubjectId;
              return (
                <g
                  key={sub.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onClick={() => setActiveSubjectId(sub.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={`Inspect connections for ${sub.name}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveSubjectId(sub.id);
                    }
                  }}
                  className="cursor-pointer outline-none"
                >
                  <circle
                    r={isSelected ? 40 : 31}
                    fill={isSelected ? sub.accentHex : '#FAF9F6'}
                    stroke={sub.accentHex}
                    strokeWidth={isSelected ? 3 : 2}
                    className={isSelected ? '' : 'dark:fill-[#0E1117]'}
                  />
                  <text
                    y={4}
                    textAnchor="middle"
                    className={`font-display text-[10.5px] font-bold ${
                      isSelected ? 'fill-white' : 'fill-zinc-900 dark:fill-zinc-100'
                    }`}
                  >
                    {sub.shortName}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Accessible Quick-Select Tabs below SVG */}
          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#ECEAE4] pt-3 dark:border-[#242B37]">
            {SUBJECTS.map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setActiveSubjectId(sub.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  sub.id === activeSubjectId
                    ? 'text-white'
                    : 'bg-[#FAF9F6] text-zinc-700 hover:bg-zinc-200/70 dark:bg-[#0E1117] dark:text-zinc-300 dark:hover:bg-[#1E2530]'
                }`}
                style={sub.id === activeSubjectId ? { backgroundColor: sub.accentHex } : undefined}
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Subject Bridges Panel */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E6E4DD] bg-white p-6 dark:border-[#28303D] dark:bg-[#161B22]">
          <div>
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FAF9F6] dark:bg-[#0E1117]"
                style={{ color: activeSubject.accentHex }}
              >
                <SubjectIcon subjectId={activeSubject.id} className="h-6 w-6" />
              </div>
              <div>
                <div className="text-xs font-semibold" style={{ color: activeSubject.accentHex }}>
                  {activeSubject.name}
                </div>
                <h2 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
                  {activeLesson.title}
                </h2>
              </div>
            </div>

            <div className="mt-5 divide-y divide-[#ECEAE4] dark:divide-[#242B37]">
              {activeLesson.connections.map((conn, idx) => {
                const target = getSubjectById(conn.targetSubjectId)!;
                return (
                  <div key={idx} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span style={{ color: target.accentHex }} className="font-semibold">
                        → {target.name} · {conn.targetConcept}
                      </span>
                      {conn.targetLessonId && (
                        <button
                          type="button"
                          onClick={() => onOpenLesson(conn.targetLessonId!)}
                          className="font-semibold text-zinc-700 underline-offset-4 hover:underline dark:text-zinc-300"
                        >
                          Open
                        </button>
                      )}
                    </div>
                    <h3 className="mt-1 font-display text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      {conn.bridgeTitle}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {conn.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenLesson(activeLesson.id)}
            style={{ backgroundColor: activeSubject.accentHex }}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-92"
          >
            <span>Launch {activeSubject.shortName} Discovery</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
