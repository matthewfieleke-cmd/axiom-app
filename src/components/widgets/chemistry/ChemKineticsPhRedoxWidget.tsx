import React, { useMemo, useState } from 'react';
import type { ChemKineticsPhRedoxConfig } from '../../../types/curriculum';
import {
  evaluatePhScale,
  evaluateReactionEnergy,
} from '../../../engine/chemistryCourseSimulations';

interface Props {
  config: ChemKineticsPhRedoxConfig;
}

export const ChemKineticsPhRedoxWidget: React.FC<Props> = ({ config }) => {
  const [reactionKind, setReactionKind] = useState<'exo' | 'endo'>(config.initialReaction ?? 'exo');
  const [hasCatalyst, setHasCatalyst] = useState(false);
  const [tempC, setTempC] = useState(25);
  const [pH, setPh] = useState(config.initialPh ?? 7.0);
  const [redoxTransferred, setRedoxTransferred] = useState(false);

  const energy = useMemo(
    () => evaluateReactionEnergy(reactionKind, hasCatalyst, tempC),
    [reactionKind, hasCatalyst, tempC]
  );
  const phEval = useMemo(() => evaluatePhScale(pH), [pH]);

  // Mode 1: Energy Diagrams, Activation Energy & Catalysts
  if (config.mode === 'energy-catalyst') {
    const startY = reactionKind === 'exo' ? 62 : 96;
    const endY = reactionKind === 'exo' ? 104 : 56;
    const peakY = hasCatalyst ? 40 : 18;

    return (
      <div
        className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
        data-testid="chem-kinetics-ph-redox"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              Reaction Energy & Catalyst Pathway Workbench
            </div>
            {config.promptHint && (
              <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{config.promptHint}</p>
            )}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setReactionKind('exo')}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                reactionKind === 'exo'
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
              }`}
            >
              Exothermic (ΔH &lt; 0)
            </button>
            <button
              type="button"
              onClick={() => setReactionKind('endo')}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                reactionKind === 'endo'
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
              }`}
            >
              Endothermic (ΔH &gt; 0)
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg border border-[#E6E4DD] bg-white px-3 py-2 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
            <span className="font-semibold text-zinc-800 dark:text-zinc-200">
              Catalyst Pathway (Lowers Eₐ only)
            </span>
            <button
              type="button"
              aria-pressed={hasCatalyst}
              onClick={() => setHasCatalyst((v) => !v)}
              className={`rounded-md px-3 py-1 text-xs font-semibold ${
                hasCatalyst
                  ? 'bg-emerald-600 text-white'
                  : 'border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-200'
              }`}
            >
              {hasCatalyst ? 'Catalyst Active' : 'Add Catalyst'}
            </button>
          </div>

          <label className="rounded-lg border border-[#E6E4DD] bg-white px-3 py-2 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="flex justify-between font-semibold">
              <span>Temperature</span>
              <span className="font-mono">{tempC} °C</span>
            </div>
            <input
              type="range"
              min={10}
              max={70}
              step={5}
              value={tempC}
              onChange={(e) => setTempC(Number(e.target.value))}
              className="mt-1 w-full accent-rose-600"
            />
          </label>
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
              Energy Diagram (Uncatalyzed vs Catalyzed)
            </div>
            <svg viewBox="0 0 280 130" className="mt-1 h-32 w-full rounded bg-slate-50 dark:bg-[#0B0E14]">
              <line x1="24" y1="115" x2="265" y2="115" stroke="#94A3B8" strokeWidth="1" />
              <line x1="24" y1="10" x2="24" y2="115" stroke="#94A3B8" strokeWidth="1" />
              {/* Uncatalyzed reference */}
              <path
                d={`M 30 ${startY} L 72 ${startY} C 110 ${startY}, 115 18, 145 18 C 175 18, 185 ${endY}, 215 ${endY} L 258 ${endY}`}
                fill="none"
                stroke="#94A3B8"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              {/* Active curve */}
              <path
                d={`M 30 ${startY} L 72 ${startY} C 110 ${startY}, 115 ${peakY}, 145 ${peakY} C 175 ${peakY}, 185 ${endY}, 215 ${endY} L 258 ${endY}`}
                fill="none"
                stroke="#059669"
                strokeWidth="3"
              />
              <text x="34" y={startY - 6} fontSize="9" fill="#64748B" fontFamily="monospace">
                Reactants
              </text>
              <text x="206" y={endY - 6} fontSize="9" fill="#64748B" fontFamily="monospace">
                Products
              </text>
              <text x="145" y={peakY - 4} textAnchor="middle" fontSize="9" fill="#059669" fontWeight="bold">
                Eₐ = {energy.eaKJ} kJ
              </text>
            </svg>
          </div>
          <div className="rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
              Observable Thermal & Rate Verdict
            </div>
            <div className="mt-1 space-y-1 font-mono text-xs text-zinc-800 dark:text-zinc-200">
              <div>
                Net ΔH: <strong className="text-emerald-700 dark:text-emerald-300">{energy.deltaHKJ > 0 ? `+${energy.deltaHKJ}` : energy.deltaHKJ} kJ/mol</strong> (unchanged by catalyst!)
              </div>
              <div>
                Activation Barrier Eₐ: <strong>{energy.eaKJ} kJ/mol</strong>
              </div>
              <div>
                Relative Reaction Speed: <strong>{energy.relativeRateMultiplier}×</strong>
              </div>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
              {energy.thermalObservation}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Mode 2: Acids, Bases & Logarithmic pH Scale
  if (config.mode === 'acid-base-ph') {
    return (
      <div
        className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
        data-testid="chem-kinetics-ph-redox"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              Acid-Base & Logarithmic pH Workbench
            </div>
            {config.promptHint && (
              <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{config.promptHint}</p>
            )}
          </div>
          <span
            className="rounded-md px-2.5 py-1 font-mono text-xs font-bold text-white"
            style={{ backgroundColor: phEval.indicatorHex }}
          >
            pH {phEval.pH.toFixed(1)} · {phEval.classification}
          </span>
        </div>

        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          Solution pH (each 1-unit drop = 10× more H₃O⁺): <span className="font-mono">{phEval.pH.toFixed(1)}</span>
          <input
            type="range"
            min={1}
            max={13}
            step={0.5}
            value={pH}
            onChange={(e) => setPh(Number(e.target.value))}
            className="mt-1.5 w-full accent-emerald-600"
          />
        </label>

        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">1 · Universal Indicator</div>
            <div className="mt-2 flex items-center gap-2">
              <span
                className="inline-block h-6 w-6 rounded-full border border-black/10"
                style={{ backgroundColor: phEval.indicatorHex }}
              />
              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                {phEval.indicatorColorName}
              </span>
            </div>
          </div>
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">2 · H₃O⁺ vs OH⁻ Balance</div>
            <div className="mt-1 font-mono text-xs text-rose-700 dark:text-rose-400">
              H₃O⁺ ions: {'●'.repeat(Math.min(10, phEval.h3oCountVisual))}
            </div>
            <div className="mt-1 font-mono text-xs text-sky-700 dark:text-sky-400">
              OH⁻ ions: {'●'.repeat(Math.min(10, phEval.ohCountVisual))}
            </div>
          </div>
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">3 · Symbolic Concentration</div>
            <div className="mt-1 font-mono text-xs text-zinc-800 dark:text-zinc-200">
              [H₃O⁺] = 10^{phEval.h3oExponent.toFixed(1)} mol/L
            </div>
            <div className="mt-0.5 font-mono text-xs text-zinc-600 dark:text-zinc-400">
              pOH = {phEval.pOH.toFixed(1)} · pH + pOH = 14
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Mode 3: Redox Electron Transfer (Zn + Cu²⁺ → Zn²⁺ + Cu)
  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
      data-testid="chem-kinetics-ph-redox"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Oxidation–Reduction Electron Transfer · Zn(s) + Cu²⁺(aq) → Zn²⁺(aq) + Cu(s)
          </div>
          {config.promptHint && (
            <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{config.promptHint}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setRedoxTransferred((v) => !v)}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          {redoxTransferred ? 'Reset Before Contact' : 'Transfer 2 Electrons (Zn → Cu²⁺)'}
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">1 · Observable Beaker</div>
          <p className="mt-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
            {redoxTransferred
              ? 'Blue Cu²⁺ color fades as reddish copper metal plates onto the zinc strip while the zinc strip gradually dissolves.'
              : 'A shiny gray zinc strip sits ready to dip into bright blue copper(II) sulfate solution.'}
          </p>
        </div>
        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">2 · Electron Accounting</div>
          <p className="mt-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
            {redoxTransferred
              ? 'Each neutral Zn atom gave away 2 electrons (oxidized → Zn²⁺) directly to a Cu²⁺ ion (reduced → neutral Cu solid).'
              : 'No electrons have crossed the metal surface yet. Click transfer to follow the 2e⁻!'}
          </p>
        </div>
        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">3 · Half-Reactions</div>
          <div className="mt-1 space-y-1 font-mono text-[11px] text-zinc-800 dark:text-zinc-200">
            <div className="text-rose-700 dark:text-rose-400">Oxidation: Zn → Zn²⁺ + 2e⁻</div>
            <div className="text-sky-700 dark:text-sky-400">Reduction: Cu²⁺ + 2e⁻ → Cu</div>
            <div className="font-bold text-emerald-700 dark:text-emerald-300">Total Charge Conserved: +2 = +2</div>
          </div>
        </div>
      </div>
    </div>
  );
};
