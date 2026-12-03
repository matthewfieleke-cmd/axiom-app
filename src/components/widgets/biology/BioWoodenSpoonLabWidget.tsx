import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Microscope, FlaskConical, Recycle, ZoomIn } from 'lucide-react';
import type { BioWoodenSpoonLabConfig } from '../../../types/curriculum';
import {
  ISOTOPE_TREE_DATA,
  SAPLING_MASS_BALANCE_TRIALS,
  WOODEN_SPOON_ZOOM_LEVELS,
  evaluateDecomposerReturn,
  evaluateMassBalanceFilter,
  evaluateWoodenSpoonCarbonSource,
  summarizeReplicates,
  type CarbonSourceOptionId,
  type DecomposerStepId,
} from '../../../engine/biologyCourseEngine';
import { BioVisualFrame } from './bioVisuals';

interface Props {
  config: BioWoodenSpoonLabConfig;
}

const CARBON_SOURCE_CHOICES: { id: CarbonSourceOptionId; label: string; detail: string }[] = [
  { id: 'soil', label: 'Soil (dirt & humus)', detail: 'Roots sit in soil—maybe the tree pulls solid carbon upward from the ground.' },
  { id: 'water', label: 'Water (H₂O)', detail: 'Trees drink hundreds of liters of water—maybe water builds the wood.' },
  { id: 'air-co2', label: 'Air (CO₂ gas)', detail: 'Air seems weightless, yet carbon dioxide molecules carry carbon atoms.' },
  { id: 'sunlight', label: 'Sunlight', detail: 'Trees need bright sun to grow wood—maybe sunlight turns into carbon atoms.' },
];

const DECOMPOSER_STEPS: { id: DecomposerStepId; label: string; detail: string }[] = [
  {
    id: 'fungal-enzymes',
    label: 'Wood-decay fungus secretes extracellular enzymes onto the fallen branch',
    detail: 'Cellulases and lignin peroxidases break giant insoluble cellulose & lignin polymers outside the fungal cells.',
  },
  {
    id: 'absorb-sugars',
    label: 'Fungal hyphae absorb the broken-down glucose molecules',
    detail: 'Soluble 6-carbon sugars pass across the fungal cell membrane into living hyphae.',
  },
  {
    id: 'fungal-respiration',
    label: 'Fungal cellular respiration oxidizes glucose and releases ¹³CO₂ to the air',
    detail: 'Mitochondria harvest ATP from the sugar’s bonds, returning the original carbon atoms to the atmosphere as CO₂ gas.',
  },
  {
    id: 'sunlight-evaporates-wood',
    label: 'Direct sunlight evaporates solid wood straight into CO₂ gas without any organisms',
    detail: 'UV bleaches surface fibers slowly, but cannot respire solid cellulose into atmospheric CO₂.',
  },
  {
    id: 'soil-absorbs-intact-wood',
    label: 'Mineral soil absorbs intact cellulose fibers and turns them back into pure air',
    detail: 'Abiotic clay and sand particles cannot enzymatically digest cellulose without living microbes or fungi.',
  },
];

export const BioWoodenSpoonLabWidget: React.FC<Props> = ({ config }) => {
  // Mode 1: Zoom & Sapling Mass Balance
  const [zoomIdx, setZoomIdx] = useState<number>(0);
  const [prediction, setPrediction] = useState<CarbonSourceOptionId | null>(null);
  const [narrowedOut, setNarrowedOut] = useState<CarbonSourceOptionId[]>([]);
  const [leftOpen, setLeftOpen] = useState<CarbonSourceOptionId[]>([]);
  const [checkedFilter, setCheckedFilter] = useState(false);

  // Mode 2: Isotope Trace
  const [isotopePred, setIsotopePred] = useState<'none' | 'leaf-only' | 'leaf-and-wood' | null>(null);
  const [revealedIsotope, setRevealedIsotope] = useState(false);
  const [finalSource, setFinalSource] = useState<CarbonSourceOptionId | null>(null);

  // Mode 3: Decomposer Return
  const [selectedDecompSteps, setSelectedDecompSteps] = useState<DecomposerStepId[]>([]);
  const [checkedDecomp, setCheckedDecomp] = useState(false);

  const toggleNarrowed = (id: CarbonSourceOptionId) => {
    setCheckedFilter(false);
    setLeftOpen((prev) => prev.filter((x) => x !== id));
    setNarrowedOut((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleLeftOpen = (id: CarbonSourceOptionId) => {
    setCheckedFilter(false);
    setNarrowedOut((prev) => prev.filter((x) => x !== id));
    setLeftOpen((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  if (config.mode === 'zoom-and-mass') {
    const activeZoom = WOODEN_SPOON_ZOOM_LEVELS[zoomIdx];
    const predEval = prediction ? evaluateWoodenSpoonCarbonSource(prediction) : null;
    const filterEval = checkedFilter ? evaluateMassBalanceFilter(narrowedOut, leftOpen) : null;

    return (
      <div className="space-y-4" data-testid="bio-wooden-spoon-zoom">
        {/* Scale Zoom Controls */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF] font-semibold">
              <ZoomIn className="w-4 h-4" />
              <span>1. Zoom Inside a Wooden Spoon (3 Biological Scales)</span>
            </div>
            <span className="text-xs font-mono text-[#42586E] dark:text-[#A5B8CB]">
              {activeZoom.scaleLabel}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {WOODEN_SPOON_ZOOM_LEVELS.map((lvl, idx) => (
              <button
                key={lvl.id}
                type="button"
                data-testid={`spoon-zoom-${lvl.id}`}
                onClick={() => setZoomIdx(idx)}
                className={`px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                  zoomIdx === idx
                    ? 'border-[#C47A14] bg-[#FEF7EC] dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
                    : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] text-[#42586E] dark:text-[#A5B8CB] hover:border-[#0F766E]'
                }`}
              >
                <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#C47A14] dark:text-[#F59E0B]">
                  Step {idx + 1}
                </div>
                <div className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6] mt-0.5">
                  {idx === 0 ? 'Wooden Spoon' : idx === 1 ? 'Growth Ring' : 'Cellulose Wall'}
                </div>
              </button>
            ))}
          </div>

          {zoomIdx === 0 ? (
            <BioVisualFrame
              kind="wooden-spoon-photo"
              dataKind="direct-measurement"
              scaleLabel={activeZoom.scaleLabel}
              caption={activeZoom.caption}
            />
          ) : zoomIdx === 1 ? (
            <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#0F1B29] overflow-hidden">
              <div className="px-3.5 py-2 border-b border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#132030] flex items-center justify-between text-[11px] font-mono uppercase text-[#10253A] dark:text-slate-200 font-semibold">
                <span>Microscopic Tissue Cross-Section · Annual Xylem Rings</span>
                <span className="text-[#0F766E] dark:text-[#2DD4BF]">40× Magnification</span>
              </div>
              <svg viewBox="0 0 640 240" className="w-full aspect-[16/6] bg-[#F6F2E9]" role="img" aria-label="40x view of maple annual growth rings showing wide springwood vessels and dense latewood fibers">
                {[30, 56, 86, 120, 158, 198, 240].map((r, i) => (
                  <circle key={r} cx="320" cy="240" r={r} fill="none" stroke={i % 2 === 0 ? '#92400E' : '#C4A46C'} strokeWidth={i % 2 === 0 ? 4 : 2} opacity="0.85" />
                ))}
                {[210, 250, 290, 330, 370, 410, 445].map((x) => (
                  <circle key={x} cx={x} cy="150" r="8" fill="#FCFBF7" stroke="#78350F" strokeWidth="2.5" />
                ))}
                <text x="320" y="34" textAnchor="middle" fill="#10253A" fontSize="13" fontWeight="700" fontFamily="monospace">ANNUAL GROWTH RING BOUNDARY · HOLLOW XYLEM CELL WALLS</text>
                <text x="320" y="54" textAnchor="middle" fill="#475569" fontSize="11" fontFamily="monospace">Wide springwood pores (fast water flow) + dense summerwood walls = solid wood grain</text>
              </svg>
            </div>
          ) : (
            <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#0F1B29] overflow-hidden">
              <div className="px-3.5 py-2 border-b border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#132030] flex items-center justify-between text-[11px] font-mono uppercase text-[#10253A] dark:text-slate-200 font-semibold">
                <span>Molecular Scale · Cellulose Microfibril (C₆H₁₀O₅)ₙ</span>
                <span className="text-[#0F766E] dark:text-[#2DD4BF]">100,000× Scale</span>
              </div>
              <svg viewBox="0 0 640 240" className="w-full aspect-[16/6] bg-[#0D1B2A]" role="img" aria-label="Cellulose microfibril chain of linked 6-carbon glucose rings">
                <text x="320" y="32" textAnchor="middle" fill="#FDE68A" fontSize="13" fontWeight="700" fontFamily="monospace">CELLULOSE CHAIN · LINKED 6-CARBON GLUCOSE RINGS (C₆H₁₀O₅)ₙ</text>
                {[90, 210, 330, 450, 550].map((cx, i) => (
                  <g key={cx}>
                    <polygon
                      points={`${cx - 34},118 ${cx - 17},88 ${cx + 17},88 ${cx + 34},118 ${cx + 17},148 ${cx - 17},148`}
                      fill="#134E4A"
                      stroke="#2DD4BF"
                      strokeWidth="3"
                    />
                    <text x={cx} y="123" textAnchor="middle" fill="#FCFBF7" fontSize="13" fontWeight="700" fontFamily="monospace">C₆</text>
                    {i < 4 && <line x1={cx + 34} y1="118" x2={cx + 66} y2="118" stroke="#F59E0B" strokeWidth="3" />}
                  </g>
                ))}
                <text x="320" y="196" textAnchor="middle" fill="#CBD5E1" fontSize="12" fontFamily="monospace">Every wooden spoon is a braided cable of carbon-backbone glucose polymers (~50% carbon by dry mass)</text>
              </svg>
            </div>
          )}

          <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-3.5 text-xs space-y-1">
            <div className="font-semibold text-[#10253A] dark:text-[#F3EFE6] text-sm">{activeZoom.title}</div>
            <p className="text-[#42586E] dark:text-[#A5B8CB] leading-relaxed">{activeZoom.observation}</p>
            <p className="text-[#0F766E] dark:text-[#2DD4BF] font-medium">{activeZoom.matterFact}</p>
          </div>
        </div>

        {/* Step 1b: Predict carbon source BEFORE seeing mass data */}
        <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#101C2A] p-4 space-y-3">
          <div className="text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-[#F3EFE6] font-semibold">
            2. Predict First: Where Did the Maple Tree Obtain the Carbon Atoms in That Cellulose?
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {CARBON_SOURCE_CHOICES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                data-testid={`spoon-pred-${opt.id}`}
                onClick={() => setPrediction(opt.id)}
                className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                  prediction === opt.id
                    ? 'border-[#C47A14] bg-amber-50/85 dark:bg-amber-950/40'
                    : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] hover:border-[#0F766E]'
                }`}
              >
                <div className="text-sm font-semibold text-[#10253A] dark:text-[#F3EFE6]">{opt.label}</div>
                <div className="text-xs text-[#42586E] dark:text-[#A5B8CB] mt-0.5">{opt.detail}</div>
              </button>
            ))}
          </div>

          {predEval?.socraticChallenge && (
            <div
              data-testid="spoon-sunlight-socratic"
              className="rounded-lg border border-amber-400 dark:border-amber-600 bg-amber-50/90 dark:bg-amber-950/40 p-3.5 text-xs space-y-1 text-[#10253A] dark:text-amber-100"
            >
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-[#C47A14] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#92400E] dark:text-amber-300">
                    {predEval.socraticChallenge}
                  </p>
                  <p className="mt-1 leading-relaxed">
                    Keep your prediction in mind as you inspect the potted-sapling dry-mass trials below and the ¹³C isotope experiment on Step 2! Notice whether light carries atoms or energy.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Step 1c: Potted Sapling Dry-Mass Balance & Pause/Filter */}
        {prediction && (
          <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-4 space-y-3" data-testid="spoon-mass-balance-panel">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF] font-semibold">
                3. Observation · Potted Maple Sapling Dry-Mass Trials (3 Years)
              </div>
              <span className="text-[11px] font-mono text-[#42586E] dark:text-[#A5B8CB]">
                Simulated Data (modeled on van Helmont 1648 &amp; greenhouse dry-mass assays)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-[#DDD5C5] dark:border-[#243A52] text-[#42586E] dark:text-[#A5B8CB]">
                    <th className="py-1.5 pr-3">Replicate</th>
                    <th className="py-1.5 px-3">Sapling Dry-Mass Gain</th>
                    <th className="py-1.5 px-3">Dry Soil Mass Change</th>
                    <th className="py-1.5 pl-3">Water Added</th>
                  </tr>
                </thead>
                <tbody className="text-[#10253A] dark:text-[#F3EFE6]">
                  {SAPLING_MASS_BALANCE_TRIALS.map((row) => (
                    <tr key={row.replicate} className="border-b border-[#EFE9DC] dark:border-[#1D3045]">
                      <td className="py-1.5 pr-3 font-sans font-medium">{row.replicate}</td>
                      <td className="py-1.5 px-3 text-[#0F766E] dark:text-[#2DD4BF] font-semibold">+{row.saplingDryMassGainG} g</td>
                      <td className="py-1.5 px-3 text-[#C47A14] dark:text-[#F59E0B]">{row.soilDryMassChangeG.toFixed(1)} g</td>
                      <td className="py-1.5 pl-3">{row.waterAddedKg} kg</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pt-2 space-y-2">
              <p className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                Pause here: Classify which possibilities this dry-mass observation narrows down (rules out as main carbon source) and which it still leaves open.
              </p>
              <div className="grid sm:grid-cols-2 gap-2">
                {CARBON_SOURCE_CHOICES.map((opt) => {
                  const isOut = narrowedOut.includes(opt.id);
                  const isOpen = leftOpen.includes(opt.id);
                  return (
                    <div
                      key={opt.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9]/70 dark:bg-[#0F1B29]"
                    >
                      <span className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                        {opt.label}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          data-testid={`filter-out-${opt.id}`}
                          onClick={() => toggleNarrowed(opt.id)}
                          className={`px-2 py-1 rounded text-[11px] font-mono font-semibold cursor-pointer border ${
                            isOut
                              ? 'bg-[#C47A14] text-white border-[#C47A14]'
                              : 'bg-[#FCFBF7] dark:bg-[#122234] text-[#42586E] dark:text-[#A5B8CB] border-[#DDD5C5] dark:border-[#243A52]'
                          }`}
                        >
                          Ruled Out
                        </button>
                        <button
                          type="button"
                          data-testid={`filter-open-${opt.id}`}
                          onClick={() => toggleLeftOpen(opt.id)}
                          className={`px-2 py-1 rounded text-[11px] font-mono font-semibold cursor-pointer border ${
                            isOpen
                              ? 'bg-[#0F766E] text-white border-[#0F766E]'
                              : 'bg-[#FCFBF7] dark:bg-[#122234] text-[#42586E] dark:text-[#A5B8CB] border-[#DDD5C5] dark:border-[#243A52]'
                          }`}
                        >
                          Still Open
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                data-testid="check-mass-filter-btn"
                onClick={() => setCheckedFilter(true)}
                className="px-4 py-2 rounded-lg bg-[#10253A] text-[#FCFBF7] dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer hover:opacity-90"
              >
                Check Which Possibilities Remain Open
              </button>

              {filterEval && (
                <div
                  data-testid="mass-filter-feedback"
                  className={`rounded-lg p-3 border text-xs leading-relaxed ${
                    filterEval.isComplete
                      ? 'border-[#0F766E] bg-teal-50/80 dark:bg-teal-950/40 text-[#10253A] dark:text-teal-100'
                      : 'border-amber-400 bg-amber-50/85 dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
                  }`}
                >
                  {filterEval.feedback}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (config.mode === 'isotope-trace') {
    const finalEval = finalSource ? evaluateWoodenSpoonCarbonSource(finalSource) : null;

    return (
      <div className="space-y-4" data-testid="bio-wooden-spoon-isotope">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF] font-semibold">
            <FlaskConical className="w-4 h-4" />
            <span>Controlled ¹³CO₂ Isotope Tracing Experiment (4 Replicate Trees per Chamber)</span>
          </div>
          <span className="text-[11px] font-mono text-[#42586E] dark:text-[#A5B8CB]">
            Simulated Dataset (modeled on ¹³CO₂ pulse-chase forestry trials)
          </span>
        </div>

        {/* Two Side-by-Side Chamber Cards */}
        <div className="grid sm:grid-cols-2 gap-3">
          {ISOTOPE_TREE_DATA.map((grp) => {
            const leafStats = summarizeReplicates(grp.leafSugar13CPct);
            const woodStats = summarizeReplicates(grp.newWoodCellulose13CPct);
            return (
              <div
                key={grp.group}
                className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-4 space-y-2.5"
              >
                <div className="text-xs font-mono uppercase tracking-wider font-bold text-[#0F766E] dark:text-[#2DD4BF]">
                  {grp.group === 'control-ordinary-air' ? 'Control Chamber' : 'Experimental Chamber'}
                </div>
                <div className="text-sm font-serif font-bold text-[#10253A] dark:text-[#F3EFE6]">
                  {grp.label}
                </div>
                <ul className="text-xs text-[#42586E] dark:text-[#A5B8CB] space-y-1">
                  <li><strong>Air:</strong> {grp.airInput}</li>
                  <li><strong>Water:</strong> {grp.waterInput}</li>
                  <li><strong>Light:</strong> {grp.lightInput}</li>
                </ul>

                {revealedIsotope ? (
                  <div className="pt-2 border-t border-[#EFE9DC] dark:border-[#243A52] space-y-1.5 text-xs font-mono tabular-nums">
                    <div>
                      <span className="text-[#42586E] dark:text-[#A5B8CB]">Leaf Sugars ¹³C: </span>
                      <strong className="text-[#10253A] dark:text-[#F3EFE6]">
                        {leafStats.mean}%
                      </strong>{' '}
                      <span className="text-[11px] text-[#42586E] dark:text-[#A5B8CB]">
                        (trials: {grp.leafSugar13CPct.join('%, ')}%)
                      </span>
                    </div>
                    <div>
                      <span className="text-[#42586E] dark:text-[#A5B8CB]">New Wood Cellulose ¹³C: </span>
                      <strong className="text-[#C47A14] dark:text-[#F59E0B]">
                        {woodStats.mean}%
                      </strong>{' '}
                      <span className="text-[11px] text-[#42586E] dark:text-[#A5B8CB]">
                        (trials: {grp.newWoodCellulose13CPct.join('%, ')}%)
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-[#EFE9DC] dark:border-[#243A52] text-xs italic text-[#42586E] dark:text-[#A5B8CB]">
                    Make your prediction below to reveal measured mass-spectrometry readings from leaf sugars and new wood.
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Predict where the label will appear BEFORE revealing */}
        <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#101C2A] p-4 space-y-3">
          <div className="text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-[#F3EFE6] font-semibold">
            1. Predict Before Revealing: Where Will the Heavy ¹³C Label Appear in the Experimental Tree?
          </div>
          <div className="grid sm:grid-cols-3 gap-2">
            {[
              { id: 'none' as const, label: 'Nowhere—air gas cannot become solid wood' },
              { id: 'leaf-only' as const, label: 'Only briefly in leaves, not in woody trunk rings' },
              { id: 'leaf-and-wood' as const, label: 'First in leaf sugars, then built into new wood cellulose' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                data-testid={`isotope-pred-${opt.id}`}
                onClick={() => setIsotopePred(opt.id)}
                className={`text-left p-2.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                  isotopePred === opt.id
                    ? 'border-[#0F766E] bg-teal-50/80 dark:bg-teal-950/40 text-[#10253A] dark:text-teal-100'
                    : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] text-[#42586E] dark:text-[#A5B8CB]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={!isotopePred}
            data-testid="reveal-isotope-btn"
            onClick={() => setRevealedIsotope(true)}
            className="px-4 py-2 rounded-lg bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer disabled:opacity-45"
          >
            {revealedIsotope ? 'Isotope Data Revealed ✓' : 'Reveal Leaf Sugar & New Wood Readings'}
          </button>
        </div>

        {/* Conclude Carbon Source (with Sunlight Socratic Check) */}
        {revealedIsotope && (
          <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-4 space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-[#F3EFE6] font-semibold">
              2. Based on the Control vs. ¹³CO₂ Data, Which Input Supplied the Carbon Atoms in the Wooden Spoon?
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CARBON_SOURCE_CHOICES.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-testid={`isotope-source-${opt.id}`}
                  onClick={() => setFinalSource(opt.id)}
                  className={`p-2.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    finalSource === opt.id
                      ? 'border-[#C47A14] bg-amber-50 dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
                      : 'border-[#DDD5C5] dark:border-[#243A52] text-[#10253A] dark:text-[#F3EFE6] hover:border-[#0F766E]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {finalEval && (
              <div
                data-testid="isotope-source-feedback"
                className={`rounded-lg p-3.5 border text-xs space-y-1.5 ${
                  finalEval.isCorrect
                    ? 'border-[#0F766E] bg-teal-50/85 dark:bg-teal-950/40 text-[#10253A] dark:text-teal-100'
                    : 'border-amber-400 bg-amber-50/90 dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
                }`}
              >
                {finalEval.socraticChallenge && (
                  <p className="text-sm font-bold text-[#92400E] dark:text-amber-300">
                    {finalEval.socraticChallenge}
                  </p>
                )}
                <p className="leading-relaxed">{finalEval.feedback}</p>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Mode 3: Fallen Branch & Decomposer Carbon Return
  const toggleDecomp = (id: DecomposerStepId) => {
    setCheckedDecomp(false);
    setSelectedDecompSteps((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };
  const decompEval = checkedDecomp ? evaluateDecomposerReturn(selectedDecompSteps) : null;

  return (
    <div className="space-y-4" data-testid="bio-wooden-spoon-decomposer">
      <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF] font-semibold">
        <Recycle className="w-4 h-4" />
        <span>Fallen Branch Investigation · Closing the Carbon Loop</span>
      </div>

      <BioVisualFrame
        kind="bracket-fungus-photo"
        dataKind="direct-measurement"
        scaleLabel="Field Specimen"
        caption="A fallen maple branch colonized by turkey-tail bracket fungi (Trametes versicolor) and white mycelial threads."
      />

      <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-4 space-y-3">
        <h4 className="font-display text-base font-bold text-[#10253A] dark:text-[#F3EFE6]">
          By what route could one of those carbon atoms return to the air?
        </h4>
        <p className="text-xs text-[#42586E] dark:text-[#A5B8CB]">
          Select the 3 biological steps that physically move a ¹³C atom from solid fallen-branch cellulose back into atmospheric CO₂ gas (leave out unsupported explanations).
        </p>

        <div className="space-y-2">
          {DECOMPOSER_STEPS.map((st) => {
            const active = selectedDecompSteps.includes(st.id);
            return (
              <button
                key={st.id}
                type="button"
                data-testid={`decomp-step-${st.id}`}
                onClick={() => toggleDecomp(st.id)}
                className={`w-full text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#0F766E] bg-teal-50/75 dark:bg-teal-950/35'
                    : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9]/50 dark:bg-[#0F1B29] hover:border-[#0F766E]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                    {st.label}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-[#0F766E] dark:text-[#2DD4BF] whitespace-nowrap shrink-0">
                    {active ? 'Selected ✓' : '+ Select'}
                  </span>
                </div>
                <p className="text-[11px] text-[#42586E] dark:text-[#A5B8CB] mt-1">{st.detail}</p>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="test-decomposer-btn"
          onClick={() => setCheckedDecomp(true)}
          className="px-4 py-2 rounded-lg bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer"
        >
          Test Decomposer Explanation Against Respirometry Trials
        </button>

        {decompEval && (
          <div
            data-testid="decomposer-feedback"
            className={`rounded-lg p-3.5 border text-xs space-y-2 ${
              decompEval.isComplete
                ? 'border-[#0F766E] bg-teal-50/90 dark:bg-teal-950/40 text-[#10253A] dark:text-teal-100'
                : 'border-amber-400 bg-amber-50/90 dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
            }`}
          >
            <div className="flex items-start gap-2">
              {decompEval.isComplete ? (
                <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
              ) : (
                <Microscope className="w-4 h-4 text-[#C47A14] shrink-0 mt-0.5" />
              )}
              <p className="leading-relaxed">{decompEval.feedback}</p>
            </div>

            {decompEval.isComplete && (
              <div className="pt-2 border-t border-teal-200 dark:border-teal-800 font-mono text-[11px] grid sm:grid-cols-2 gap-2">
                <div>
                  <strong>Sterile Branch Control (24 wk):</strong> 0.4% dry mass lost · 0.1 mg ¹³CO₂
                </div>
                <div>
                  <strong>Trametes Fungus Branch (24 wk):</strong> 42.3% dry mass lost · 38.6 mg ¹³CO₂
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
