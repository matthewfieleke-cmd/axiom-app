import React, { useState } from 'react';
import { Minus, Plus, ShieldCheck } from 'lucide-react';
import type { CreatureEvoConfig } from '../../../types/curriculum';
import { simulateIceAgeEvolution } from '../../../engine/explorerSimulations';

interface CreatureEvoWidgetProps {
  config: CreatureEvoConfig;
  accentColor: string;
}

const CAMO_SWATCHES = ['#451A03', '#78350F', '#A8A29E', '#E2E8F0', '#F8FAFC'];
const CAMO_LABELS = ['Dark Brown', 'Bark', 'Ash Gray', 'Frost', 'Snow White'];

export const CreatureEvoWidget: React.FC<CreatureEvoWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [fur, setFur] = useState(config.initialFur);
  const [size, setSize] = useState(config.initialSize);
  const [camo, setCamo] = useState(config.initialCamo);

  const sim = simulateIceAgeEvolution(fur, size, camo);

  // Build SVG polyline for 6 generations (x: 46..478, y: 150..28)
  const pointsStr = sim.generations
    .map((g, idx) => {
      const x = 46 + (idx / 5) * 432;
      const y = 150 - (Math.min(180, g.population) / 180) * 118;
      return `${x},${y}`;
    })
    .join(' ');

  const renderTraitControl = (
    label: string,
    value: number,
    display: string,
    onChange: (next: number) => void
  ) => (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2.5 dark:border-[#242B37] dark:bg-[#0E1117]">
      <div>
        <div className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{label}</div>
        <div className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">{display}</div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          disabled={value <= 1}
          onClick={() => onChange(Math.max(1, value - 1))}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-5 text-center font-mono text-xs font-bold text-zinc-900 dark:text-zinc-100">
          {value}
        </span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          disabled={value >= 5}
          onClick={() => onChange(Math.min(5, value + 1))}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="creature-evo-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Mission Toy · Ice Age Survival Lab
          </div>
          <div className="mt-0.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
            Gen 5 Herd: {sim.finalPopulation} creatures
          </div>
        </div>

        <div
          data-testid="creature-status-pill"
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            sim.survived
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
          }`}
        >
          {sim.survived && <ShieldCheck className="h-3.5 w-3.5" />}
          <span>{sim.survived ? 'ICE AGE SURVIVOR!' : 'AT RISK (< 70)'}</span>
        </div>
      </div>

      {/* Population Curve + Creature Preview */}
      <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg
          viewBox="0 0 520 190"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Ice Age survival curve across 5 generations ending at ${sim.finalPopulation} creatures`}
        >
          {/* Survival Threshold Line (70 creatures) */}
          <line x1="46" y1={150 - (70 / 180) * 118} x2="484" y2={150 - (70 / 180) * 118} stroke="#10B981" strokeWidth="1.4" strokeDasharray="4 4" />
          <text x="484" y={150 - (70 / 180) * 118 - 4} textAnchor="end" className="fill-emerald-700 font-mono text-[9.5px] font-semibold dark:fill-emerald-400">
            Safe Survival Line (70)
          </text>

          {/* Axes */}
          <line x1="46" y1="28" x2="46" y2="150" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="46" y1="150" x2="484" y2="150" stroke="#94A3B8" strokeWidth="1.5" />

          {/* Population Line */}
          <polyline
            fill="none"
            stroke={sim.survived ? '#059669' : accentColor}
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={pointsStr}
          />

          {/* Generation Points + Temperature Labels */}
          {sim.generations.map((g, idx) => {
            const x = 46 + (idx / 5) * 432;
            const y = 150 - (Math.min(180, g.population) / 180) * 118;
            return (
              <g key={g.generation}>
                <circle cx={x} cy={y} r="5" fill={sim.survived ? '#059669' : accentColor} />
                <text x={x} y={y - 9} textAnchor="middle" className="fill-zinc-800 font-mono text-[10px] font-bold dark:fill-zinc-200">
                  {g.population}
                </text>
                <text x={x} y="167" textAnchor="middle" className="fill-zinc-600 font-mono text-[9.5px] dark:fill-zinc-400">
                  Gen {g.generation}
                </text>
                <text x={x} y="181" textAnchor="middle" className="fill-sky-700 font-mono text-[9px] dark:fill-sky-400">
                  {g.tempC}°C
                </text>
              </g>
            );
          })}
        </svg>

        {/* Live Creature Badge Preview */}
        <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#ECEAE4] pt-2.5 text-xs dark:border-[#242B37]">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-5 w-5 rounded-full border border-zinc-400"
              style={{ backgroundColor: CAMO_SWATCHES[camo - 1] }}
              aria-hidden="true"
            />
            <span className="font-medium text-zinc-700 dark:text-zinc-300">
              Coat: <strong>{CAMO_LABELS[camo - 1]}</strong> · Fur Lv.{fur} · Size Lv.{size}
            </span>
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs font-medium text-zinc-700 dark:text-zinc-300">
        {sim.primaryFeedback}
      </p>

      {/* 3 Trait Controls */}
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {renderTraitControl('Fur Coat', fur, `Insulation ${fur}/5`, setFur)}
        {renderTraitControl('Body Size', size, `Heat Mass ${size}/5`, setSize)}
        {renderTraitControl('Snow Camo', camo, CAMO_LABELS[camo - 1], setCamo)}
      </div>
    </div>
  );
};
