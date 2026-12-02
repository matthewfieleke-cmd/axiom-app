import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { ChemMatterSeparationConfig } from '../../../types/curriculum';
import {
  DENSITY_SAMPLES,
  INITIAL_MIXTURE_STATE,
  applySeparationTool,
  computeDensity,
  evaluateWaterPhase,
  type MixtureComponentState,
  type SeparationTool,
} from '../../../engine/chemistryCourseSimulations';

interface Props {
  config: ChemMatterSeparationConfig;
}

export const ChemMatterSeparationWidget: React.FC<Props> = ({ config }) => {
  const [tempC, setTempC] = useState(config.initialTempC ?? 25);
  const [mixState, setMixState] = useState<MixtureComponentState>(INITIAL_MIXTURE_STATE);
  const [stepLog, setStepLog] = useState<string[]>([
    'Beaker contains a dry gray-and-white mixture: Iron filings (Fe), Sand (SiO₂), and Table Salt (NaCl).',
  ]);
  const [lastParticleNote, setLastParticleNote] = useState(
    'Three distinct kinds of particles sit side-by-side without chemically bonding.'
  );
  const [lastSymbolNote, setLastSymbolNote] = useState('Fe(s) + SiO₂(s) + NaCl(s) · Physical Mixture');
  const [selectedSampleId, setSelectedSampleId] = useState(DENSITY_SAMPLES[0].id);
  const [measuredMass, setMeasuredMass] = useState(false);
  const [measuredVol, setMeasuredVol] = useState(false);
  const [droppedInWater, setDroppedInWater] = useState(false);

  const phaseEval = useMemo(() => evaluateWaterPhase(tempC), [tempC]);
  const sample = useMemo(
    () => DENSITY_SAMPLES.find((s) => s.id === selectedSampleId) ?? DENSITY_SAMPLES[0],
    [selectedSampleId]
  );

  const handleSeparation = (tool: SeparationTool) => {
    const res = applySeparationTool(mixState, tool);
    setMixState(res.nextState);
    setStepLog((prev) => [...prev.slice(-3), res.observation]);
    setLastParticleNote(res.particleExplanation);
    setLastSymbolNote(res.symbolicNote);
  };

  const resetMixture = () => {
    setMixState(INITIAL_MIXTURE_STATE);
    setStepLog([
      'Beaker reset: dry Iron filings (Fe), Sand (SiO₂), and Table Salt (NaCl). Plan your tool order!',
    ]);
    setLastParticleNote('Three distinct kinds of particles sit side-by-side without chemically bonding.');
    setLastSymbolNote('Fe(s) + SiO₂(s) + NaCl(s) · Physical Mixture');
  };

  // Mode 1: Macroscopic / Particle / Symbolic Triplet Phases
  if (config.mode === 'triplet-phases') {
    const molecules = Array.from({ length: 12 }, (_, idx) => {
      if (phaseEval.phase === 'solid') {
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        return { x: 64 + col * 42 + (row % 2) * 14, y: 40 + row * 36 };
      }
      if (phaseEval.phase === 'liquid') {
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        return {
          x: 48 + col * 46 + ((idx * 17) % 15),
          y: 66 + row * 28 + ((idx * 11) % 9),
        };
      }
      return {
        x: 34 + ((idx * 53) % 210),
        y: 22 + ((idx * 37) % 116),
      };
    });

    return (
      <div
        className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
        data-testid="chem-matter-separation"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              Three-View Chemistry Workbench · Phases of Water
            </div>
            {config.promptHint && (
              <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{config.promptHint}</p>
            )}
          </div>
          <span className="rounded-md bg-emerald-100 px-2.5 py-1 font-mono text-xs font-bold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
            {phaseEval.symbolNotation} · {tempC} °C
          </span>
        </div>

        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
          Temperature: <span className="font-mono">{tempC} °C</span>
          <input
            type="range"
            min={-30}
            max={140}
            step={5}
            value={tempC}
            onChange={(e) => setTempC(Number(e.target.value))}
            className="mt-1.5 w-full accent-emerald-600"
          />
        </label>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {/* View 1: Observable */}
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
              1 · What I Observe
            </div>
            <div className="mt-1 font-display text-sm font-bold capitalize text-zinc-900 dark:text-zinc-50">
              {phaseEval.phase} Water
            </div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
              {phaseEval.macroscopicSummary}
            </p>
          </div>

          {/* View 2: Particles */}
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
              2 · What Particles Are Doing
            </div>
            <svg viewBox="0 0 280 150" className="mt-1.5 h-28 w-full rounded bg-slate-50 dark:bg-[#0B0E14]">
              <rect
                x="10"
                y="10"
                width="260"
                height="130"
                rx="8"
                fill="none"
                stroke="#94A3B8"
                strokeWidth="1.5"
              />
              {molecules.map((m, i) => (
                <g key={i} transform={`translate(${m.x}, ${m.y})`}>
                  <circle cx="0" cy="0" r="6" fill="#EF4444" />
                  <circle cx="-6" cy="5" r="3.5" fill="#CBD5E1" stroke="#475569" strokeWidth="0.8" />
                  <circle cx="6" cy="5" r="3.5" fill="#CBD5E1" stroke="#475569" strokeWidth="0.8" />
                  {phaseEval.phase === 'gas' && (
                    <line x1="8" y1="-4" x2="18" y2="-10" stroke="#10B981" strokeWidth="1.5" />
                  )}
                </g>
              ))}
            </svg>
            <p className="mt-1 text-[11px] text-zinc-600 dark:text-zinc-300">
              {phaseEval.spacingLabel}
            </p>
          </div>

          {/* View 3: Symbols */}
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
              3 · Symbols & Measurement
            </div>
            <div className="mt-1 font-mono text-lg font-bold text-emerald-700 dark:text-emerald-300">
              {phaseEval.symbolNotation}
            </div>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
              Notice the formula <span className="font-mono font-semibold">H₂O</span> stays identical across solid, liquid, and gas—phase changes are physical, not chemical.
            </p>
            <div className="mt-2 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              Relative particle speed: {phaseEval.particleSpeedScore} / 10
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Mode 2: Mixture Separation with Limited Tools
  if (config.mode === 'mixture-separation') {
    const allDone = mixState.ironCollected && mixState.sandCollected && mixState.saltCollected;

    return (
      <div
        className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
        data-testid="chem-matter-separation"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              Separation Lab · Limited Toolkit (Fe + SiO₂ + NaCl)
            </div>
            {config.promptHint && (
              <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{config.promptHint}</p>
            )}
          </div>
          <button
            type="button"
            onClick={resetMixture}
            className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Beaker
          </button>
        </div>

        {/* Tool Buttons */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => handleSeparation('magnet')}
            className="rounded-lg border border-[#D8D6CE] bg-white px-3 py-2 text-xs font-semibold text-zinc-800 hover:border-emerald-500 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100 dark:hover:bg-emerald-950/40"
          >
            1. Pass Magnet
          </button>
          <button
            type="button"
            onClick={() => handleSeparation('water-dissolve')}
            className="rounded-lg border border-[#D8D6CE] bg-white px-3 py-2 text-xs font-semibold text-zinc-800 hover:border-emerald-500 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100 dark:hover:bg-emerald-950/40"
          >
            2. Add Water & Stir
          </button>
          <button
            type="button"
            onClick={() => handleSeparation('filter')}
            className="rounded-lg border border-[#D8D6CE] bg-white px-3 py-2 text-xs font-semibold text-zinc-800 hover:border-emerald-500 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100 dark:hover:bg-emerald-950/40"
          >
            3. Filter Paper
          </button>
          <button
            type="button"
            onClick={() => handleSeparation('evaporate')}
            className="rounded-lg border border-[#D8D6CE] bg-white px-3 py-2 text-xs font-semibold text-zinc-800 hover:border-emerald-500 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100 dark:hover:bg-emerald-950/40"
          >
            4. Evaporate Water
          </button>
        </div>

        {/* Collected Trays Status */}
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div
            className={`rounded-lg border p-2 ${
              mixState.ironCollected
                ? 'border-emerald-500/60 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                : 'border-[#E6E4DD] bg-white text-zinc-500 dark:border-[#28303D] dark:bg-[#161B22]'
            }`}
          >
            <div className="font-semibold">Iron · Fe(s)</div>
            <div className="font-mono text-[11px]">
              {mixState.ironCollected ? 'Pure Tray ✓' : 'Still in Beaker'}
            </div>
          </div>
          <div
            className={`rounded-lg border p-2 ${
              mixState.sandCollected
                ? 'border-emerald-500/60 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                : 'border-[#E6E4DD] bg-white text-zinc-500 dark:border-[#28303D] dark:bg-[#161B22]'
            }`}
          >
            <div className="font-semibold">Sand · SiO₂(s)</div>
            <div className="font-mono text-[11px]">
              {mixState.sandCollected ? 'Filter Residue ✓' : 'Still in Beaker'}
            </div>
          </div>
          <div
            className={`rounded-lg border p-2 ${
              mixState.saltCollected
                ? 'border-emerald-500/60 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200'
                : 'border-[#E6E4DD] bg-white text-zinc-500 dark:border-[#28303D] dark:bg-[#161B22]'
            }`}
          >
            <div className="font-semibold">Salt · NaCl(s)</div>
            <div className="font-mono text-[11px]">
              {mixState.saltCollected
                ? 'Evap Dish ✓'
                : mixState.saltDissolved
                ? 'Dissolved (aq)'
                : 'Still in Beaker'}
            </div>
          </div>
        </div>

        {/* 3 Synchronized Views */}
        <div className="mt-3 grid gap-2.5 md:grid-cols-3">
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
              1 · Observable Result
            </div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-800 dark:text-zinc-200">
              {stepLog[stepLog.length - 1]}
            </p>
          </div>
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
              2 · Particle Mechanism
            </div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
              {lastParticleNote}
            </p>
          </div>
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
              3 · Symbolic Record
            </div>
            <div className="mt-1 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              {lastSymbolNote}
            </div>
            {allDone && (
              <div className="mt-2 rounded bg-emerald-100 px-2 py-1 text-[11px] font-bold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
                All 3 substances isolated purely by physical properties!
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Mode 3: Density Mystery Lab
  const densityVal = computeDensity(sample.massG, sample.volumeCm3);
  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
      data-testid="chem-matter-separation"
    >
      <div className="mb-3">
        <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
          Density Identification Workbench · ρ = m / V
        </div>
        {config.promptHint && (
          <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{config.promptHint}</p>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {DENSITY_SAMPLES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              setSelectedSampleId(s.id);
              setMeasuredMass(false);
              setMeasuredVol(false);
              setDroppedInWater(false);
            }}
            className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
              selectedSampleId === s.id
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setMeasuredMass(true)}
          className="rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
        >
          Measure Mass on Scale
        </button>
        <button
          type="button"
          onClick={() => setMeasuredVol(true)}
          className="rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
        >
          Measure Volume (Displacement)
        </button>
        <button
          type="button"
          onClick={() => setDroppedInWater(true)}
          className="rounded-lg border border-[#D8D6CE] bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
        >
          Test in Water (1.00 g/cm³)
        </button>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">1 · Lab Measurements</div>
          <div className="mt-1 space-y-1 font-mono text-xs text-zinc-800 dark:text-zinc-200">
            <div>Mass: {measuredMass ? `${sample.massG.toFixed(1)} g` : 'Not weighed yet'}</div>
            <div>Volume: {measuredVol ? `${sample.volumeCm3.toFixed(1)} cm³` : 'Not measured'}</div>
            <div>
              Water Tank:{' '}
              {droppedInWater ? (sample.sinksInWater ? 'Sinks rapidly' : 'Floats!') : 'Untested'}
            </div>
          </div>
        </div>
        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">2 · Particle Packing</div>
          <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
            {densityVal > 5
              ? 'Heavy atoms packed tightly into a dense metallic crystal lattice.'
              : densityVal > 1
              ? 'Moderately massive atoms packed closer than liquid water molecules.'
              : 'Open structure or lighter atoms pack less mass into each cubic centimeter than liquid water.'}
          </p>
        </div>
        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">3 · Intensive Property</div>
          {measuredMass && measuredVol ? (
            <>
              <div className="mt-1 font-mono text-sm font-bold text-emerald-700 dark:text-emerald-300">
                ρ = {sample.massG} / {sample.volumeCm3} = {densityVal} g/cm³
              </div>
              <div className="mt-1 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                Matches: {sample.identity}
              </div>
            </>
          ) : (
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Collect both mass and volume to compute ρ = m / V and identify the substance.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
