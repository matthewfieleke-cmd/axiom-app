import React, { useState } from 'react';
import { Eye, Compass } from 'lucide-react';
import type { BhNoticeSpecimenConfig } from '../../../types/curriculum';
import { SpecimenVisualFrame, hotspotsToPoints } from './specimenVisuals';

interface Props {
  config: BhNoticeSpecimenConfig;
}

export const BhNoticeSpecimenWidget: React.FC<Props> = ({ config }) => {
  const [activeClueId, setActiveClueId] = useState<string>(config.clues[0]?.id ?? '');
  const [visitedClues, setVisitedClues] = useState<string[]>(
    config.clues[0] ? [config.clues[0].id] : []
  );

  const activeClue = config.clues.find((c) => c.id === activeClueId) ?? config.clues[0];

  const handleSelect = (id: string) => {
    setActiveClueId(id);
    setVisitedClues((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="space-y-4" data-testid="bh-notice-specimen">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-teal-300 font-semibold">
          <Eye className="w-4 h-4" />
          <span>Notice From Home · {config.objectTitle}</span>
        </div>
        <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
          Clues explored: {visitedClues.length} / {config.clues.length}
        </span>
      </div>

      <SpecimenVisualFrame
        kind={config.specimenKind}
        dataKind={config.dataKind}
        caption={config.specimenCaption}
        points={hotspotsToPoints(config.clues)}
        activePointId={activeClueId}
        visitedPointIds={visitedClues}
        onSelectPoint={handleSelect}
      />

      {activeClue && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-base font-serif font-bold text-[#10253A] dark:text-slate-100">
              {activeClue.label}
            </h4>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#C47A14] dark:text-amber-300 font-semibold">
              Timescale · {activeClue.timescale}
            </span>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {activeClue.detail}
          </p>
          <p className="text-xs text-[#0F766E] dark:text-teal-300 font-medium pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
            What evidence to look for next: {activeClue.evidenceToLookFor}
          </p>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F6F2E9] dark:bg-[#101C2A] p-4">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-slate-200 font-semibold">
          <Compass className="w-4 h-4 text-[#C47A14]" />
          <span>Field Guide · Next Time You See This in Ordinary Life</span>
        </div>
        <p className="text-sm text-slate-700 dark:text-slate-200 mt-1.5 leading-relaxed">
          {config.atHomePrompt}
        </p>
      </div>
    </div>
  );
};
