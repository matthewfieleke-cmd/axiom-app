import React, { useMemo, useState } from 'react';
import { Dna, RotateCcw } from 'lucide-react';
import type { BioEvolutionLabConfig } from '../../../types/curriculum';
import { simulateEvolutionGenerations } from '../../../engine/biologyCourseEngine';

interface Props {
  config: BioEvolutionLabConfig;
}

const SCENARIO_BASELINES: Record<
  BioEvolutionLabConfig['scenarioId'],
  { initialMean: number; initialSd: number; binLabels: string[] }
> = {
  'finch-beak': {
    initialMean: 9.4,
    initialSd: 0.7,
    binLabels: ['8.0 mm', '8.7 mm', '9.4 mm', '10.1 mm', '10.8 mm'],
  },
  'moth-camouflage': {
    initialMean: 35,
    initialSd: 14,
    binLabels: ['Pale', 'Light', 'Speckled', 'Dusky', 'Dark'],
  },
  'bacteria-antibiotic': {
    initialMean: 2.0,
    initialSd: 0.8,
    binLabels: ['Very Low', 'Low', 'Moderate', 'High', 'Resistant'],
  },
};

export const BioEvolutionLabWidget: React.FC<Props> = ({ config }) => {
  const base = SCENARIO_BASELINES[config.scenarioId];
  const [heritability, setHeritability] = useState(config.initialHeritability);
  const [selectionStrength, setSelectionStrength] = useState(config.initialSelectionStrength);
  const [populationSize, setPopulationSize] = useState(config.initialPopulationSize);
  const [activeGen, setActiveGen] = useState(0);

  const series = useMemo(
    () =>
      simulateEvolutionGenerations({
        initialMean: base.initialMean,
        initialSd: base.initialSd,
        heritability,
        selectionStrength,
        populationSize,
        generations: 10,
      }),
    [base.initialMean, base.initialSd, heritability, selectionStrength, populationSize]
  );

  const gen0 = series[0];
  const current = series[activeGen] ?? gen0;
  const maxBin = Math.max(...series.flatMap((s) => s.bins), 1);
  const deltaMean = Math.round((current.meanTrait - gen0.meanTrait) * 100) / 100;

  return (
    <div className="space-y-4" data-testid="bio-evolution-lab">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF] font-semibold">
          <Dna className="w-4 h-4" />
          <span>{config.title}</span>
        </div>
        <span className="text-[11px] font-mono text-[#42586E] dark:text-[#A5B8CB]">
          Simulated Population Model (Breeder’s Equation + Finite-Population Drift)
        </span>
      </div>

      {/* Controls */}
      <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#101C2A] p-4 grid sm:grid-cols-3 gap-4 text-xs">
        <label className="space-y-1 block">
          <div className="flex justify-between font-mono">
            <span className="text-[#10253A] dark:text-[#F3EFE6] font-semibold">Heritability (h²)</span>
            <span className="text-[#0F766E] dark:text-[#2DD4BF] font-bold">{heritability.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.95}
            step={0.05}
            value={heritability}
            data-testid="evo-heritability-slider"
            onChange={(e) => setHeritability(Number(e.target.value))}
            className="w-full accent-[#0F766E]"
          />
          <span className="text-[11px] text-[#42586E] dark:text-[#A5B8CB] block">
            0 = non-heritable (environmental); 0.8 = strongly inherited
          </span>
        </label>

        <label className="space-y-1 block">
          <div className="flex justify-between font-mono">
            <span className="text-[#10253A] dark:text-[#F3EFE6] font-semibold">Selection Pressure</span>
            <span className="text-[#C47A14] dark:text-[#F59E0B] font-bold">
              {selectionStrength >= 0 ? `+${selectionStrength.toFixed(1)}` : selectionStrength.toFixed(1)}
            </span>
          </div>
          <input
            type="range"
            min={-1.2}
            max={1.2}
            step={0.2}
            value={selectionStrength}
            data-testid="evo-selection-slider"
            onChange={(e) => setSelectionStrength(Number(e.target.value))}
            className="w-full accent-[#C47A14]"
          />
          <span className="text-[11px] text-[#42586E] dark:text-[#A5B8CB] block">
            Positive favors larger/darker/resistant; negative reverses direction
          </span>
        </label>

        <label className="space-y-1 block">
          <div className="flex justify-between font-mono">
            <span className="text-[#10253A] dark:text-[#F3EFE6] font-semibold">Population Size (N)</span>
            <span className="text-[#10253A] dark:text-[#F3EFE6] font-bold">{populationSize}</span>
          </div>
          <input
            type="range"
            min={20}
            max={500}
            step={20}
            value={populationSize}
            data-testid="evo-pop-slider"
            onChange={(e) => setPopulationSize(Number(e.target.value))}
            className="w-full accent-[#10253A]"
          />
          <span className="text-[11px] text-[#42586E] dark:text-[#A5B8CB] block">
            Small N amplifies random genetic drift alongside selection
          </span>
        </label>
      </div>

      {/* Generation Histogram & Mean Shift */}
      <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#C47A14] dark:text-[#F59E0B] font-semibold">
              Generation {activeGen} of 10 · Variation Within the Population
            </div>
            <div className="text-sm font-mono tabular-nums text-[#10253A] dark:text-[#F3EFE6] mt-0.5">
              Mean {config.traitName}: <strong>{current.meanTrait} {config.traitUnit}</strong>{' '}
              <span className="text-xs text-[#0F766E] dark:text-[#2DD4BF]">
                ({deltaMean >= 0 ? `+${deltaMean}` : deltaMean} {config.traitUnit} since Gen 0)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="evo-step-gen-btn"
              onClick={() => setActiveGen((g) => Math.min(10, g + 1))}
              className="px-3 py-1.5 rounded-lg bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Next Generation →
            </button>
            <button
              type="button"
              data-testid="evo-gen10-btn"
              onClick={() => setActiveGen(10)}
              className="px-3 py-1.5 rounded-lg border border-[#DDD5C5] dark:border-[#243A52] text-xs font-semibold text-[#10253A] dark:text-[#F3EFE6] cursor-pointer whitespace-nowrap"
            >
              Jump to Gen 10
            </button>
            <button
              type="button"
              aria-label="Reset generation to 0"
              onClick={() => setActiveGen(0)}
              className="p-1.5 rounded-lg border border-[#DDD5C5] dark:border-[#243A52] text-[#42586E] dark:text-[#A5B8CB] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 5-bin phenotype bar chart showing standing variation */}
        <div className="grid grid-cols-5 gap-2 items-end h-36 pt-4 px-2 border-b border-[#DDD5C5] dark:border-[#243A52]">
          {current.bins.map((count, idx) => {
            const pct = Math.max(4, Math.round((count / maxBin) * 100));
            return (
              <div key={idx} className="flex flex-col items-center justify-end h-full gap-1">
                <span className="text-[10px] font-mono tabular-nums text-[#42586E] dark:text-[#A5B8CB]">
                  {count}
                </span>
                <div
                  style={{ height: `${pct}%` }}
                  className="w-full max-w-[54px] rounded-t-md bg-[#0F766E] dark:bg-[#2DD4BF] transition-all duration-200"
                />
              </div>
            );
          })}
        </div>
        <div className="grid grid-cols-5 gap-2 px-2 text-center text-[11px] font-mono text-[#42586E] dark:text-[#A5B8CB]">
          {base.binLabels.map((lbl) => (
            <span key={lbl}>{lbl}</span>
          ))}
        </div>

        {/* Notice what happens when h² = 0 */}
        {heritability === 0 && activeGen > 0 && (
          <div className="rounded-lg border border-amber-400 bg-amber-50/85 dark:bg-amber-950/35 p-3 text-xs text-[#10253A] dark:text-amber-100">
            <strong>Key insight (h² = 0):</strong> Even under intense survival pressure, if a trait is NOT heritable (e.g., temporary muscle growth or dyed plumage), the next generation’s mean does not evolve! Evolution requires variation + heritability + differential reproduction.
          </div>
        )}

        {/* Explicit Model vs Field Observation box */}
        <div className="rounded-lg border border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9]/70 dark:bg-[#0F1B29] p-3 text-xs space-y-1">
          <div className="font-mono uppercase tracking-wider text-[10px] font-bold text-[#0F766E] dark:text-[#2DD4BF]">
            Comparing Model Prediction vs. Real Field Observation · {config.fieldReferenceLabel}
          </div>
          <p className="text-[#42586E] dark:text-[#A5B8CB] leading-relaxed">
            {config.fieldReferenceSummary}
          </p>
        </div>
      </div>
    </div>
  );
};
