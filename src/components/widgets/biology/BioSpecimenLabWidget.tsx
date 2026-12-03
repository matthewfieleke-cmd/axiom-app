import React, { useState } from 'react';
import { CheckCircle2, Eye, HelpCircle, Microscope, Search } from 'lucide-react';
import type { BioSpecimenLabConfig } from '../../../types/curriculum';
import { BioVisualFrame } from './bioVisuals';

interface Props {
  config: BioSpecimenLabConfig;
}

export const BioSpecimenLabWidget: React.FC<Props> = ({ config }) => {
  const [activeId, setActiveId] = useState<string>(config.hotspots[0]?.id ?? '');
  const [visited, setVisited] = useState<string[]>(config.hotspots[0] ? [config.hotspots[0].id] : []);
  const [selectedExpIds, setSelectedExpIds] = useState<string[]>([]);
  const [openedObsIds, setOpenedObsIds] = useState<string[]>([]);

  const activeHotspot =
    config.hotspots.find((h) => h.id === activeId) ?? config.hotspots[0];

  const handleSelectHotspot = (id: string) => {
    setActiveId(id);
    setVisited((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const toggleExplanation = (id: string) => {
    setSelectedExpIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleObservation = (id: string) => {
    setOpenedObsIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const consistentCount = (config.explanations ?? []).filter(
    (e) => e.consistentWithInitialData
  ).length;
  const decisiveOpened = (config.followUpObservations ?? []).some(
    (obs) => obs.distinguishes && openedObsIds.includes(obs.id)
  );

  return (
    <div className="space-y-4" data-testid="bio-specimen-lab">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF] font-semibold">
          <Microscope className="w-4 h-4" />
          <span>{config.specimenTitle}</span>
        </div>
        {config.hotspots.length > 0 && (
          <span className="text-xs font-mono text-[#42586E] dark:text-[#A5B8CB]">
            Features inspected: {visited.length} / {config.hotspots.length}
          </span>
        )}
      </div>

      <BioVisualFrame
        kind={config.visualKind}
        dataKind={config.dataKind}
        scaleLabel={config.scaleLabel}
        caption={config.caption}
        hotspots={config.hotspots}
        activeHotspotId={activeId}
        visitedHotspotIds={visited}
        onSelectHotspot={handleSelectHotspot}
      />

      {activeHotspot && (
        <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-4 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider">
            <span className="text-[#C47A14] dark:text-[#F59E0B] font-semibold">
              Feature {config.hotspots.findIndex((h) => h.id === activeHotspot.id) + 1} · {activeHotspot.scaleNote}
            </span>
          </div>
          <h4 className="text-base font-display font-bold text-[#10253A] dark:text-[#F3EFE6]">
            {activeHotspot.label}
          </h4>
          <p className="text-sm text-[#42586E] dark:text-[#A5B8CB] leading-relaxed">
            {activeHotspot.observation}
          </p>
          <p className="text-xs font-medium text-[#0F766E] dark:text-[#2DD4BF]">
            Biological function: {activeHotspot.biologicalRole}
          </p>
        </div>
      )}

      {/* Multiple-Explanation & Distinguishing Observation Workbench */}
      {config.explanations && config.explanations.length > 0 && (
        <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#101C2A] p-4 space-y-3">
          <div className="flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-[#C47A14] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-[#F3EFE6] font-semibold">
                {consistentCount > 1
                  ? 'Notice: More Than One Explanation Fits the Initial Clues'
                  : 'Compare Competing Explanations'}
              </div>
              {config.mysteryPrompt && (
                <p className="text-xs text-[#42586E] dark:text-[#A5B8CB] mt-1 leading-relaxed">
                  {config.mysteryPrompt}
                </p>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-2">
            {config.explanations.map((exp) => {
              const selected = selectedExpIds.includes(exp.id);
              return (
                <button
                  key={exp.id}
                  type="button"
                  data-testid={`bio-exp-${exp.id}`}
                  onClick={() => toggleExplanation(exp.id)}
                  className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#C47A14] bg-amber-50/80 dark:bg-amber-950/35'
                      : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] hover:border-[#0F766E]'
                  }`}
                >
                  <div className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                    {exp.label}
                  </div>
                  <p className="text-[11px] text-[#42586E] dark:text-[#A5B8CB] mt-1 leading-relaxed">
                    {exp.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {config.followUpObservations && config.followUpObservations.length > 0 && (
            <div className="pt-2 border-t border-[#DDD5C5] dark:border-[#243A52] space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF] font-semibold">
                <Search className="w-3.5 h-3.5" />
                <span>Choose Additional Observations to Distinguish Them</span>
              </div>
              <div className="space-y-2">
                {config.followUpObservations.map((obs) => {
                  const isOpen = openedObsIds.includes(obs.id);
                  return (
                    <div
                      key={obs.id}
                      className="rounded-lg border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] overflow-hidden"
                    >
                      <button
                        type="button"
                        data-testid={`bio-followup-${obs.id}`}
                        onClick={() => toggleObservation(obs.id)}
                        className="w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2 hover:bg-[#F6F2E9] dark:hover:bg-[#182C42] cursor-pointer"
                      >
                        <div>
                          <div className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                            {obs.label}
                          </div>
                          <div className="text-[11px] text-[#42586E] dark:text-[#A5B8CB]">
                            Measures: {obs.whatItMeasures}
                          </div>
                        </div>
                        <span className="text-[11px] font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF] whitespace-nowrap shrink-0">
                          {isOpen ? 'Checked ✓' : 'Run Check →'}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="px-3.5 pb-3 pt-2 border-t border-[#EFE9DC] dark:border-[#243A52] text-xs space-y-1">
                          <p className="text-[#10253A] dark:text-[#F3EFE6]">
                            <strong>Observed result:</strong> {obs.observedOutcome}
                          </p>
                          <p
                            className={
                              obs.distinguishes
                                ? 'text-[#0F766E] dark:text-[#2DD4BF] font-medium'
                                : 'text-[#92400E] dark:text-amber-300'
                            }
                          >
                            {obs.distinguishes ? 'Decisive test: ' : 'Still ambiguous: '}
                            {obs.interpretation}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {decisiveOpened && (
                <div className="rounded-lg border border-[#0F766E] bg-teal-50/80 dark:bg-teal-950/35 p-3 text-xs text-[#10253A] dark:text-teal-100 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                  <span>
                    Credit earned for identifying a decisive follow-up observation that separates competing biological explanations!
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Daily-Life Observation Prompt (Unit X.5) */}
      {config.dailyLifePrompt && (
        <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-4 flex items-start gap-2.5 text-xs">
          <Eye className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0 mt-0.5" />
          <div>
            <div className="font-mono uppercase tracking-wider text-[11px] font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
              Try Noticing This in Daily Life (No Lab Equipment Needed)
            </div>
            <p className="text-[#42586E] dark:text-[#A5B8CB] mt-1 leading-relaxed">
              {config.dailyLifePrompt}
            </p>
          </div>
        </div>
      )}

      {config.analogyLimit && (
        <p className="text-xs text-[#42586E] dark:text-[#A5B8CB] px-1">
          <strong className="text-[#10253A] dark:text-[#F3EFE6]">Limit of the analogy:</strong>{' '}
          {config.analogyLimit}
        </p>
      )}
    </div>
  );
};
