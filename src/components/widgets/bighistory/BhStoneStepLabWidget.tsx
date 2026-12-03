import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, FileSearch, Compass, Layers } from 'lucide-react';
import type { BhStoneStepLabConfig } from '../../../types/curriculum';
import {
  STONE_STEP_EVIDENCE_ITEMS,
  STONE_STEP_HOTSPOTS,
  evaluateStoneStepConclusion,
  type StoneEvidenceId,
} from '../../../engine/bigHistoryEngine';
import { SpecimenVisualFrame, formatDataKindLabel, hotspotsToPoints } from './specimenVisuals';

interface Props {
  config: BhStoneStepLabConfig;
}

const LOCAL_SEA_TEST_OPTIONS = [
  {
    id: 'local-bedrock-core',
    label: 'Inspect in-place local bedrock outcrops or a deep bedrock drill core under Atlanta',
    detail: 'Tests rock that actually formed at this geographic location rather than quarried stone moved by people.',
  },
  {
    id: 'count-more-steps',
    label: 'Count fossils on ten more limestone stairways around downtown Atlanta',
    detail: 'Checks more imported architectural masonry, not the native ground beneath the city.',
  },
  {
    id: 'museum-shell-drawer',
    label: 'Measure shells in the city’s natural history museum drawer',
    detail: 'Museum specimens can come from anywhere on Earth—location depends on provenance records.',
  },
];

export const BhStoneStepLabWidget: React.FC<Props> = ({ config }) => {
  const [activeHotspotId, setActiveHotspotId] = useState<string>(STONE_STEP_HOTSPOTS[0].id);
  const [visitedHotspots, setVisitedHotspots] = useState<string[]>([STONE_STEP_HOTSPOTS[0].id]);
  const [initialHypothesis, setInitialHypothesis] = useState<'city-underwater' | 'moved-stone' | null>(null);

  const [openedEvidence, setOpenedEvidence] = useState<StoneEvidenceId[]>([]);
  const [claimedCityUnderwater, setClaimedCityUnderwater] = useState<boolean | null>(null);
  const [selectedLocalTest, setSelectedLocalTest] = useState<string | null>(null);

  const activeHotspot =
    STONE_STEP_HOTSPOTS.find((h) => h.id === activeHotspotId) ?? STONE_STEP_HOTSPOTS[0];

  const handleSelectHotspot = (id: string) => {
    setActiveHotspotId(id);
    setVisitedHotspots((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const toggleEvidence = (id: StoneEvidenceId) => {
    setOpenedEvidence((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const evaluation =
    claimedCityUnderwater !== null
      ? evaluateStoneStepConclusion(claimedCityUnderwater, openedEvidence, selectedLocalTest)
      : null;

  if (config.mode === 'inspect-and-propose') {
    return (
      <div className="space-y-4" data-testid="bh-stone-step-inspect">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-teal-300 font-semibold">
            <Compass className="w-4 h-4" />
            <span>Field Inspection · Georgia State Capitol Steps (Atlanta, GA)</span>
          </div>
          <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
            Clues inspected: {visitedHotspots.length} / {STONE_STEP_HOTSPOTS.length}
          </span>
        </div>

        <SpecimenVisualFrame
          kind="limestone-step-photo"
          dataKind="direct-measurement"
          caption="Click numbered markers 1–4 on the weathered step to log direct physical observations before proposing an explanation."
          points={hotspotsToPoints(STONE_STEP_HOTSPOTS)}
          activePointId={activeHotspotId}
          visitedPointIds={visitedHotspots}
          onSelectPoint={handleSelectHotspot}
        />

        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] p-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#C47A14] dark:text-amber-300 font-semibold">
            Active Observation · Marker {STONE_STEP_HOTSPOTS.findIndex((h) => h.id === activeHotspot.id) + 1}
          </div>
          <h4 className="text-base font-serif font-bold text-[#10253A] dark:text-slate-100 mt-1">
            {activeHotspot.label}
          </h4>
          <p className="text-sm text-slate-700 dark:text-slate-200 mt-1.5 leading-relaxed">
            {activeHotspot.observation}
          </p>
          <p className="text-xs text-[#0F766E] dark:text-teal-300 mt-2 font-medium">
            {activeHotspot.historyHint}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F6F2E9] dark:bg-[#101C2A] p-4 space-y-3">
          <div className="text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-slate-200 font-semibold">
            Before reading the explanation: What is your working hypothesis?
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              data-testid="stone-hyp-city-underwater"
              onClick={() => setInitialHypothesis('city-underwater')}
              className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                initialHypothesis === 'city-underwater'
                  ? 'border-[#C47A14] bg-amber-50/80 dark:bg-amber-950/40'
                  : 'border-slate-300 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] hover:border-slate-400'
              }`}
            >
              <div className="text-sm font-semibold text-[#10253A] dark:text-slate-100">
                Hypothesis A: Atlanta itself was once an ocean floor
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Marine fossils right here on the Capitol steps mean this inland city sat beneath an ancient sea.
              </p>
            </button>

            <button
              type="button"
              data-testid="stone-hyp-moved-stone"
              onClick={() => setInitialHypothesis('moved-stone')}
              className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                initialHypothesis === 'moved-stone'
                  ? 'border-[#0F766E] bg-teal-50/80 dark:bg-teal-950/40'
                  : 'border-slate-300 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] hover:border-slate-400'
              }`}
            >
              <div className="text-sm font-semibold text-[#10253A] dark:text-slate-100">
                Hypothesis B: The rock formed in a sea, then humans moved it here
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                The sawn corner and tool marks suggest quarried masonry that could have traveled far from where the shells lived.
              </p>
            </button>
          </div>

          {initialHypothesis === 'city-underwater' && (
            <div
              data-testid="stone-socratic-challenge"
              className="rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50/90 dark:bg-amber-950/40 p-3.5 text-sm text-[#10253A] dark:text-amber-100"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-[#C47A14] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    Pause and check: Which piece of evidence tells you where the shells lived?
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
                    Markers 1–3 prove the <em>limestone</em> formed in a shallow saltwater sea—not that it formed underneath Atlanta. Notice Marker 4’s sawn mason edge: on the next step, request geological and archival records to test whether the stone matches Atlanta’s own bedrock.
                  </p>
                </div>
              </div>
            </div>
          )}

          {initialHypothesis === 'moved-stone' && (
            <div className="rounded-lg border border-teal-300 dark:border-teal-700 bg-teal-50/80 dark:bg-teal-950/40 p-3.5 text-sm text-[#10253A] dark:text-teal-100">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Sharp distinction—now put it to the test!</p>
                  <p className="text-xs text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
                    You noticed that a cut block could either be local quarry stone OR imported masonry. On the next step, request the local bedrock map and building archives to separate the rock’s formation history from its journey to the city.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Mode 2: request-and-reconstruct
  return (
    <div className="space-y-4" data-testid="bh-stone-step-reconstruct">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-teal-300 font-semibold">
          <FileSearch className="w-4 h-4" />
          <span>1. Request Distinguishing Evidence (Atlanta vs. Quarry Origin)</span>
        </div>

        <div className="grid gap-2.5">
          {STONE_STEP_EVIDENCE_ITEMS.map((item) => {
            const isOpen = openedEvidence.includes(item.id);
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] overflow-hidden"
              >
                <button
                  type="button"
                  data-testid={`request-evidence-${item.id}`}
                  onClick={() => toggleEvidence(item.id)}
                  className="w-full text-left px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F6F2E9] dark:hover:bg-[#19293D] transition-colors cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-semibold text-[#10253A] dark:text-slate-100">
                      {item.title}
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                      {formatDataKindLabel(item.dataKind)} · {item.archiveSource}
                    </div>
                  </div>
                  <span className="text-xs font-mono font-semibold text-[#0F766E] dark:text-teal-300 whitespace-nowrap shrink-0">
                    {isOpen ? 'Examined ✓' : 'Request Record →'}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-4 pb-3.5 pt-2 border-t border-slate-200/80 dark:border-slate-700/80 bg-[#F6F2E9]/70 dark:bg-[#0F1B29] space-y-1.5 text-xs">
                    <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{item.summary}</p>
                    <p className="font-semibold text-[#10253A] dark:text-teal-200">
                      What this establishes: {item.whatItProves}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Nested Histories summary once >= 2 evidence items opened */}
      {openedEvidence.length >= 2 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F6F2E9] dark:bg-[#101C2A] p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-slate-200 font-semibold">
            <Layers className="w-4 h-4 text-[#0F766E]" />
            <span>Two Distinct Histories Inside One Stone Step</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#FCFBF7] dark:bg-[#132030] border border-slate-200 dark:border-slate-700">
              <div className="font-mono uppercase text-[10px] tracking-wider text-[#0F766E] dark:text-teal-300 font-bold">
                History 1 · ~335 Million Years Ago
              </div>
              <p className="text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
                A shallow tropical sea covered present-day southern <strong>Indiana</strong>. Crinoids, brachiopods, and rolled calcite ooids cemented into Salem Limestone.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#FCFBF7] dark:bg-[#132030] border border-slate-200 dark:border-slate-700">
              <div className="font-mono uppercase text-[10px] tracking-wider text-[#C47A14] dark:text-amber-300 font-bold">
                History 2 · 1884–1889 CE
              </div>
              <p className="text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
                Quarrymen near <strong>Bedford, Indiana</strong> cut squared blocks and shipped them ~650 km by rail to <strong>Atlanta</strong>, resting them above fossil-free Piedmont gneiss bedrock.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Conclusion & Socratic Check */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] p-4 space-y-3">
        <div className="text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-slate-200 font-semibold">
          2. State Your Verdict on the City Steps
        </div>
        <div className="grid sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            data-testid="verdict-city-underwater"
            onClick={() => setClaimedCityUnderwater(true)}
            className={`text-left p-3 rounded-lg border text-xs transition-colors cursor-pointer ${
              claimedCityUnderwater === true
                ? 'border-[#C47A14] bg-amber-50 dark:bg-amber-950/40'
                : 'border-slate-300 dark:border-slate-700 hover:border-slate-400'
            }`}
          >
            <strong className="block text-sm text-[#10253A] dark:text-slate-100">
              “Yes—the seashells prove Atlanta was underwater.”
            </strong>
            <span className="text-slate-600 dark:text-slate-300">
              Marine fossils on the Capitol steps directly prove the city stood under an ancient ocean.
            </span>
          </button>

          <button
            type="button"
            data-testid="verdict-two-histories"
            onClick={() => setClaimedCityUnderwater(false)}
            className={`text-left p-3 rounded-lg border text-xs transition-colors cursor-pointer ${
              claimedCityUnderwater === false
                ? 'border-[#0F766E] bg-teal-50 dark:bg-teal-950/40'
                : 'border-slate-300 dark:border-slate-700 hover:border-slate-400'
            }`}
          >
            <strong className="block text-sm text-[#10253A] dark:text-slate-100">
              “No—the fossils prove where the rock formed (Indiana), not where the city stood.”
            </strong>
            <span className="text-slate-600 dark:text-slate-300">
              The stone records a 335 Ma Indiana sea plus 1880s human rail transport onto Atlanta’s metamorphic bedrock.
            </span>
          </button>
        </div>

        <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-2">
          <div className="text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-slate-200 font-semibold">
            3. What evidence WOULD actually test whether Atlanta’s own region was ever under a sea?
          </div>
          <div className="space-y-2">
            {LOCAL_SEA_TEST_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                data-testid={`local-sea-test-${opt.id}`}
                onClick={() => setSelectedLocalTest(opt.id)}
                className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                  selectedLocalTest === opt.id
                    ? 'border-[#0F766E] bg-teal-50/70 dark:bg-teal-950/40'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
              >
                <div className="font-semibold text-[#10253A] dark:text-slate-100">{opt.label}</div>
                <div className="text-slate-600 dark:text-slate-300 mt-0.5">{opt.detail}</div>
              </button>
            ))}
          </div>
        </div>

        {evaluation && (
          <div
            data-testid="stone-step-evaluation"
            className={`rounded-lg p-3.5 border text-xs space-y-1.5 ${
              evaluation.isComplete
                ? 'border-teal-400 dark:border-teal-600 bg-teal-50/90 dark:bg-teal-950/40 text-[#10253A] dark:text-teal-100'
                : 'border-amber-400 dark:border-amber-600 bg-amber-50/90 dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
            }`}
          >
            {evaluation.socraticChallenge && (
              <p className="text-sm font-bold text-[#92400E] dark:text-amber-300">
                {evaluation.socraticChallenge}
              </p>
            )}
            <p className="leading-relaxed">{evaluation.feedback}</p>
          </div>
        )}
      </div>
    </div>
  );
};
