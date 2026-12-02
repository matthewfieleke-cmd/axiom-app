import React, { useState } from 'react';
import type { ChemBondingMysteryConfig } from '../../../types/curriculum';
import {
  MOLECULE_SHAPES,
  UNKNOWN_SUBSTANCES,
  type MoleculePolaritySpec,
  type UnknownSubstanceProfile,
} from '../../../engine/chemistryCourseSimulations';

interface Props {
  config: ChemBondingMysteryConfig;
}

export const ChemBondingMysteryWidget: React.FC<Props> = ({ config }) => {
  const [molId, setMolId] = useState<MoleculePolaritySpec['id']>(
    config.initialPreset === 'co2' || config.initialPreset === 'ch4' || config.initialPreset === 'nh3'
      ? config.initialPreset
      : 'h2o'
  );
  const [sampleId, setSampleId] = useState<UnknownSubstanceProfile['id']>(
    config.mysterySampleId ?? 'sample-x'
  );
  const [testedSolidCond, setTestedSolidCond] = useState(false);
  const [testedSolubility, setTestedSolubility] = useState(false);
  const [testedAqCond, setTestedAqCond] = useState(false);
  const [testedMelt, setTestedMelt] = useState(false);
  const [guessBond, setGuessBond] = useState<string | null>(null);

  // Mode 1: Unknown Substance Property Detective Lab
  if (config.mode === 'unknown-substance-lab' || config.mode === 'bond-types') {
    const sample = UNKNOWN_SUBSTANCES[sampleId];
    const switchSample = (id: UnknownSubstanceProfile['id']) => {
      setSampleId(id);
      setTestedSolidCond(false);
      setTestedSolubility(false);
      setTestedAqCond(false);
      setTestedMelt(false);
      setGuessBond(null);
    };

    const isGuessRight = guessBond === sample.bondType;

    return (
      <div
        className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
        data-testid="chem-bonding-mystery"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
              Unknown Substance Identification Lab · Evidence → Bonding Model
            </div>
            {config.promptHint && (
              <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{config.promptHint}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-1">
            {(Object.keys(UNKNOWN_SUBSTANCES) as UnknownSubstanceProfile['id'][]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => switchSample(id)}
                className={`rounded-md border px-2 py-1 text-xs font-semibold ${
                  sampleId === id
                    ? 'border-emerald-600 bg-emerald-600 text-white'
                    : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
                }`}
              >
                {UNKNOWN_SUBSTANCES[id].codeName.replace('Unknown ', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Choose Lab Tests */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => setTestedSolidCond(true)}
            className="rounded-lg border border-[#D8D6CE] bg-white px-2.5 py-2 text-xs font-semibold text-zinc-800 hover:border-emerald-500 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
          >
            Test Solid Conductivity
          </button>
          <button
            type="button"
            onClick={() => setTestedSolubility(true)}
            className="rounded-lg border border-[#D8D6CE] bg-white px-2.5 py-2 text-xs font-semibold text-zinc-800 hover:border-emerald-500 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
          >
            Stir in Distilled Water
          </button>
          <button
            type="button"
            onClick={() => {
              setTestedSolubility(true);
              setTestedAqCond(true);
            }}
            className="rounded-lg border border-[#D8D6CE] bg-white px-2.5 py-2 text-xs font-semibold text-zinc-800 hover:border-emerald-500 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
          >
            Test Aqueous Conductivity
          </button>
          <button
            type="button"
            onClick={() => setTestedMelt(true)}
            className="rounded-lg border border-[#D8D6CE] bg-white px-2.5 py-2 text-xs font-semibold text-zinc-800 hover:border-emerald-500 hover:bg-emerald-50 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100"
          >
            Measure Melting Point
          </button>
        </div>

        {/* Evidence Table + Classification */}
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
              1 · Collected Lab Evidence ({sample.codeName})
            </div>
            <div className="mt-1.5 space-y-1 text-xs text-zinc-700 dark:text-zinc-300">
              <div>
                Appearance: <strong className="text-zinc-900 dark:text-zinc-100">{sample.appearance}</strong>
              </div>
              <div className="font-mono">
                Solid Conductivity:{' '}
                {testedSolidCond ? (sample.solidConducts ? 'HIGH (Bulb bright!)' : 'ZERO (Bulb off)') : '—'}
              </div>
              <div className="font-mono">
                Water Solubility: {testedSolubility ? sample.solubilityInWater : '—'}
              </div>
              <div className="font-mono">
                Aqueous Conductivity:{' '}
                {testedAqCond
                  ? sample.aqueousConducts === null
                    ? 'N/A (Insoluble)'
                    : sample.aqueousConducts
                    ? 'HIGH (Mobile ions!)'
                    : 'ZERO (Neutral molecules)'
                  : '—'}
              </div>
              <div className="font-mono">
                Melting Point: {testedMelt ? `${sample.meltingPointC} °C` : '—'}
              </div>
            </div>
          </div>

          <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
            <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
              2 & 3 · Diagnose Particle Structure & Bonding
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              {[
                'Ionic Lattice',
                'Polar Covalent Molecular',
                'Metallic Lattice',
                'Nonpolar Covalent Molecular',
              ].map((bType) => (
                <button
                  key={bType}
                  type="button"
                  onClick={() => setGuessBond(bType)}
                  className={`rounded-md border px-2 py-1.5 text-left text-[11px] font-semibold ${
                    guessBond === bType
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
                  }`}
                >
                  {bType}
                </button>
              ))}
            </div>

            {guessBond && (
              <div
                className={`mt-2.5 rounded-lg p-2.5 text-xs ${
                  isGuessRight
                    ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'bg-amber-50 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200'
                }`}
              >
                <div className="font-bold">
                  {isGuessRight
                    ? `Confirmed: ${sample.trueIdentity} (${sample.formula})`
                    : 'Not quite—compare solid vs. aqueous conductivity and melting point!'}
                </div>
                {isGuessRight && <p className="mt-1 leading-relaxed">{sample.particleExplanation}</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Mode 2: VSEPR Shape, Polarity & Boiling Point
  const mol = MOLECULE_SHAPES[molId];
  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-4 dark:border-[#28303D] dark:bg-[#0E1117]"
      data-testid="chem-bonding-mystery"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-400">
            Molecular Geometry, Polarity & Boiling Point Explorer
          </div>
          {config.promptHint && (
            <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">{config.promptHint}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(MOLECULE_SHAPES) as MoleculePolaritySpec['id'][]).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setMolId(id)}
              className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${
                molId === id
                  ? 'border-emerald-600 bg-emerald-600 text-white'
                  : 'border-[#D8D6CE] bg-white text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-200'
              }`}
            >
              {MOLECULE_SHAPES[id].formula}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
            1 · Observable Boiling Point
          </div>
          <div className="mt-1 font-mono text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {mol.boilingPointC} °C
          </div>
          <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-300">
            Dominant Attraction: <strong>{mol.dominantImf}</strong>
          </div>
        </div>

        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
            2 · 3D Particle Shape
          </div>
          <div className="mt-1 font-display text-sm font-bold text-zinc-900 dark:text-zinc-50">
            {mol.shape}
          </div>
          <div className="mt-1 font-mono text-xs text-emerald-700 dark:text-emerald-300">
            Bond Angle: {mol.bondAngleDeg}°
          </div>
          <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
            {mol.explanation}
          </p>
        </div>

        <div className="min-w-0 rounded-lg border border-[#E6E4DD] bg-white p-3 dark:border-[#28303D] dark:bg-[#161B22]">
          <div className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
            3 · Polarity Verdict
          </div>
          <div className="mt-1 font-mono text-xs text-zinc-700 dark:text-zinc-300">
            Individual Bonds: <strong>{mol.polarBonds ? 'Polar' : 'Nonpolar'}</strong>
          </div>
          <div className="mt-1 font-mono text-xs text-zinc-700 dark:text-zinc-300">
            Whole Molecule:{' '}
            <strong className={mol.overallPolar ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}>
              {mol.overallPolar ? 'Net Polar Dipole' : 'Symmetrically Nonpolar'}
            </strong>
          </div>
        </div>
      </div>
    </div>
  );
};
