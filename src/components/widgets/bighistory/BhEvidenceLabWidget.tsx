import React, { useState } from 'react';
import { Microscope, CheckCircle2, FileSearch, AlertCircle } from 'lucide-react';
import type { BhEvidenceLabConfig } from '../../../types/curriculum';
import { SpecimenVisualFrame, formatDataKindLabel, hotspotsToPoints } from './specimenVisuals';

interface Props {
  config: BhEvidenceLabConfig;
}

export const BhEvidenceLabWidget: React.FC<Props> = ({ config }) => {
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(
    config.hotspots?.[0]?.id ?? null
  );
  const [visitedHotspots, setVisitedHotspots] = useState<string[]>(
    config.hotspots?.[0] ? [config.hotspots[0].id] : []
  );
  const [chosenHypothesisId, setChosenHypothesisId] = useState<string | null>(null);
  const [openedRecordIds, setOpenedRecordIds] = useState<string[]>([]);

  const activeHotspot = config.hotspots?.find((h) => h.id === activeHotspotId) ?? null;

  const handleSelectHotspot = (id: string) => {
    setActiveHotspotId(id);
    setVisitedHotspots((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleRequestRecord = (id: string) => {
    setOpenedRecordIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const hasDecisiveRecord = openedRecordIds.includes(config.decisiveRecordId);

  return (
    <div className="space-y-4" data-testid="bh-evidence-lab">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-teal-300 font-semibold">
          <Microscope className="w-4 h-4" />
          <span>{config.specimenLabel}</span>
        </div>
        <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
          Records examined: {openedRecordIds.length} / {config.evidenceRecords.length}
        </span>
      </div>

      <SpecimenVisualFrame
        kind={config.specimenKind}
        dataKind={config.dataKind}
        caption={config.visualCaption}
        points={hotspotsToPoints(config.hotspots)}
        activePointId={activeHotspotId}
        visitedPointIds={visitedHotspots}
        onSelectPoint={handleSelectHotspot}
      />

      {activeHotspot && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] px-3.5 py-2.5 text-xs">
          <div className="font-semibold text-[#10253A] dark:text-slate-100">{activeHotspot.label}</div>
          <p className="text-slate-700 dark:text-slate-200 mt-0.5">{activeHotspot.observation}</p>
          <p className="text-[#0F766E] dark:text-teal-300 mt-1 font-medium">{activeHotspot.historyHint}</p>
        </div>
      )}

      {/* Initial Observation */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F6F2E9] dark:bg-[#101C2A] p-3.5">
        <div className="text-[11px] font-mono uppercase tracking-wider text-[#C47A14] dark:text-amber-300 font-semibold">
          First Observation
        </div>
        <p className="text-sm text-[#10253A] dark:text-slate-100 mt-1 leading-relaxed">
          {config.initialObservation}
        </p>
      </div>

      {/* Step 1: Choose Between Competing Hypotheses */}
      <div className="space-y-2">
        <div className="text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-slate-200 font-semibold">
          1. Pick Your Working Hypothesis (Before Requesting Further Evidence)
        </div>
        <div className="grid sm:grid-cols-2 gap-2.5">
          {config.hypotheses.map((hyp) => {
            const selected = chosenHypothesisId === hyp.id;
            return (
              <button
                key={hyp.id}
                type="button"
                data-testid={`evidence-hyp-${hyp.id}`}
                onClick={() => setChosenHypothesisId(hyp.id)}
                className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                  selected
                    ? 'border-[#C47A14] bg-amber-50/70 dark:bg-amber-950/35'
                    : 'border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] hover:border-slate-400'
                }`}
              >
                <div className="text-sm font-semibold text-[#10253A] dark:text-slate-100">{hyp.label}</div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {hyp.summary}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Request Consequential Distinguishing Evidence */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-slate-200 font-semibold">
          <FileSearch className="w-4 h-4 text-[#0F766E]" />
          <span>2. Request Evidence That Can Separate These Two Explanations</span>
        </div>

        <div className="space-y-2">
          {config.evidenceRecords.map((rec) => {
            const isOpen = openedRecordIds.includes(rec.id);
            const isDecisive = rec.id === config.decisiveRecordId;
            return (
              <div
                key={rec.id}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] overflow-hidden"
              >
                <button
                  type="button"
                  data-testid={`evidence-rec-${rec.id}`}
                  onClick={() => handleRequestRecord(rec.id)}
                  className="w-full text-left px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F6F2E9] dark:hover:bg-[#19293D] transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-semibold text-[#10253A] dark:text-slate-100">
                      {rec.label}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {formatDataKindLabel(rec.sourceType)}
                      {rec.datingMethod ? ` · ${rec.datingMethod}` : ''}
                    </div>
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#0F766E] dark:text-teal-300 whitespace-nowrap shrink-0">
                    {isOpen ? 'Examined ✓' : 'Request Test →'}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-4 pb-3.5 pt-2.5 border-t border-slate-200/80 dark:border-slate-700/80 bg-[#F6F2E9]/70 dark:bg-[#0F1B29] space-y-1.5 text-xs">
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{rec.summary}</p>
                    <div
                      className={`flex items-start gap-2 pt-1 font-medium ${
                        rec.discriminates || isDecisive
                          ? 'text-[#0F766E] dark:text-teal-300'
                          : 'text-[#92400E] dark:text-amber-300'
                      }`}
                    >
                      {rec.discriminates || isDecisive ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <span>{rec.finding}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {hasDecisiveRecord && (
          <div className="rounded-lg border border-teal-300 dark:border-teal-700 bg-teal-50/80 dark:bg-teal-950/40 px-3.5 py-2.5 text-xs text-[#10253A] dark:text-teal-100">
            <strong>Distinguishing test unlocked:</strong> Notice why only evidence that predicts <em>different</em> outcomes under the two hypotheses can settle the question.
          </div>
        )}
      </div>
    </div>
  );
};
