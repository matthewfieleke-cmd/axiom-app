import React, { useMemo, useState } from 'react';
import type { ChemAtomPeriodicConfig } from '../../../types/curriculum';
import { FIRST_18_ELEMENTS, evaluateAtom } from '../../../engine/chemistryCourseSimulations';

interface Props {
  config: ChemAtomPeriodicConfig;
}

export const ChemAtomPeriodicWidget: React.FC<Props> = ({ config }) => {
  const [protons, setProtons] = useState(config.initialProtons ?? 6);
  const [neutrons, setNeutrons] = useState(config.initialNeutrons ?? 6);
  const [electrons, setElectrons] = useState(config.initialElectrons ?? 6);

  const atom = useMemo(() => evaluateAtom(protons, neutrons, electrons), [protons, neutrons, electrons]);

  const shellRadii = [28, 48, 68, 86];

  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
      data-testid="chem-atom-periodic"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Atomic & Periodic Explorer · Protons, Neutrons, Electrons
          </div>
          {config.promptHint && (
            <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{config.promptHint}</p>
          )}
        </div>
        <span className="rounded-md bg-emerald-100 px-2.5 py-1 font-mono text-xs font-bold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
          {atom.symbolNotation} · {atom.element.name}
        </span>
      </div>

      {/* Quick Element Jump for Valence Trends Mode */}
      {config.mode === 'valence-trends' && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {FIRST_18_ELEMENTS.filter((el) => [3, 6, 8, 9, 10, 11, 12, 17, 18].includes(el.z)).map((el) => (
            <button
              key={el.z}
              type="button"
              onClick={() => {
                setProtons(el.z);
                setNeutrons(el.typicalNeutrons);
                setElectrons(el.z);
              }}
              className={`rounded-md border px-2 py-1 font-mono text-xs font-semibold ${
                protons === el.z
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
              }`}
            >
              {el.z} {el.symbol}
            </button>
          ))}
        </div>
      )}

      {/* Particle Sliders */}
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="rounded-lg border border-[#E6E4DD] bg-white p-2.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex justify-between font-semibold text-rose-700 dark:text-rose-400">
            <span>Protons (p⁺)</span>
            <span className="font-mono">{protons}</span>
          </div>
          <input
            type="range"
            min={1}
            max={18}
            value={protons}
            onChange={(e) => setProtons(Number(e.target.value))}
            className="mt-1 w-full accent-rose-600"
          />
          <div className="text-[10.5px] text-zinc-500">Sets element identity (Z)</div>
        </label>

        <label className="rounded-lg border border-[#E6E4DD] bg-white p-2.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex justify-between font-semibold text-slate-700 dark:text-slate-300">
            <span>Neutrons (n⁰)</span>
            <span className="font-mono">{neutrons}</span>
          </div>
          <input
            type="range"
            min={0}
            max={22}
            value={neutrons}
            onChange={(e) => setNeutrons(Number(e.target.value))}
            className="mt-1 w-full accent-slate-600"
          />
          <div className="text-[10.5px] text-zinc-500">Changes mass / isotope only</div>
        </label>

        <label className="rounded-lg border border-[#E6E4DD] bg-white p-2.5 text-xs dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="flex justify-between font-semibold text-sky-700 dark:text-sky-400">
            <span>Electrons (e⁻)</span>
            <span className="font-mono">{electrons}</span>
          </div>
          <input
            type="range"
            min={0}
            max={18}
            value={electrons}
            onChange={(e) => setElectrons(Number(e.target.value))}
            className="mt-1 w-full accent-sky-600"
          />
          <div className="text-[10.5px] text-zinc-500">Controls net charge & valence</div>
        </label>
      </div>

      {/* Synchronized Three-View Panel */}
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        {/* Particle Shell SVG */}
        <div className="flex flex-col items-center rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="self-start text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
            2 · Subatomic Particle Shell Model
          </div>
          <svg viewBox="0 0 200 180" className="mt-1 h-40 w-full max-w-[200px]">
            {atom.shells.map((count, sIdx) => {
              const r = shellRadii[sIdx] ?? 86;
              const isValence = sIdx === atom.shells.length - 1;
              return (
                <g key={sIdx}>
                  <circle
                    cx="100"
                    cy="90"
                    r={r}
                    fill="none"
                    stroke={isValence ? '#059669' : '#94A3B8'}
                    strokeDasharray={isValence ? undefined : '3 3'}
                    strokeWidth={isValence ? 1.6 : 1}
                  />
                  {Array.from({ length: count }, (_, eIdx) => {
                    const angle = (2 * Math.PI * eIdx) / count - Math.PI / 2;
                    const ex = 100 + r * Math.cos(angle);
                    const ey = 90 + r * Math.sin(angle);
                    return (
                      <circle
                        key={eIdx}
                        cx={ex}
                        cy={ey}
                        r={isValence ? 4.5 : 3.5}
                        fill={isValence ? '#0284C7' : '#64748B'}
                      />
                    );
                  })}
                </g>
              );
            })}
            <circle cx="100" cy="90" r="15" fill="#DC2626" opacity="0.9" />
            <text
              x="100"
              y="94"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {protons}p/{neutrons}n
            </text>
          </svg>
          <div className="font-mono text-[11px] text-zinc-600 dark:text-zinc-300">
            Shells: [{atom.shells.join(', ') || '0'}] · Outer: {atom.valenceCount} e⁻
          </div>
        </div>

        {/* Observable Chemical Behavior */}
        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
            1 · Observable Chemical Behavior
          </div>
          <div className="mt-1 font-display text-sm font-bold text-zinc-900 dark:text-zinc-50">
            {atom.element.name} ({atom.element.family})
          </div>
          <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
            Group {atom.element.group} elements share {atom.element.valenceElectrons} valence electron
            {atom.element.valenceElectrons === 1 ? '' : 's'} when neutral.{' '}
            {atom.element.commonIonCharge === 0
              ? 'Full or balanced valence shells make this element unreactive or prone to sharing electrons.'
              : atom.element.commonIonCharge > 0
              ? `Tends to lose ${atom.element.commonIonCharge} e⁻ to reach a full shell, forming a ${atom.element.commonIonCharge}+ cation.`
              : `Tends to gain ${Math.abs(atom.element.commonIonCharge)} e⁻ to complete an octet, forming a ${Math.abs(atom.element.commonIonCharge)}− anion.`}
          </p>
          <div className="mt-2 rounded bg-[#FAF9F6] px-2 py-1 text-[11px] text-zinc-700 dark:bg-[#0E1117] dark:text-zinc-300">
            Isotope: <strong>{atom.isotopeStatus}</strong>
          </div>
        </div>

        {/* Symbolic Nuclear Notation */}
        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
            3 · Symbolic & Charge Accounting
          </div>
          <div className="mt-1 flex items-baseline gap-2 font-mono">
            <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
              {atom.element.symbol}
            </span>
            <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              A = {atom.massNumber} · Z = {protons}
            </span>
          </div>
          <div className="mt-2 space-y-1 font-mono text-xs text-zinc-700 dark:text-zinc-300">
            <div>Mass # = p⁺ + n⁰ = {protons} + {neutrons} = {atom.massNumber}</div>
            <div>Net Charge = p⁺ − e⁻ = {protons} − {electrons} = {atom.chargeLabel}</div>
            <div>Species: {atom.speciesType}</div>
          </div>
        </div>
      </div>
    </div>
  );
};
