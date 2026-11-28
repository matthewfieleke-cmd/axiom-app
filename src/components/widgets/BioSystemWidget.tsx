import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { BioSystemConfig } from '../../types/curriculum';
import {
  transcribeDNATemplateToMRNA,
  translateMRNA,
} from '../../engine/simulations';

interface BioSystemWidgetProps {
  config: BioSystemConfig;
  accentColor: string;
}

const BASES = ['A', 'T', 'C', 'G'] as const;

export const BioSystemWidget: React.FC<BioSystemWidgetProps> = ({ config }) => {
  const [dna, setDna] = useState(config.initialDna.toUpperCase());

  const mrna = transcribeDNATemplateToMRNA(dna);
  const translation = translateMRNA(mrna);

  const cycleBase = (index: number) => {
    if (!config.allowMutation) return;
    const chars = dna.split('');
    const currIdx = BASES.indexOf(chars[index] as (typeof BASES)[number]);
    chars[index] = BASES[(currIdx + 1) % BASES.length];
    setDna(chars.join(''));
  };

  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="bio-system-widget"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            DNA → mRNA → Protein Folding Translator
          </span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span
            className={`font-semibold ${
              translation.foldingState === 'Functional Globular Fold'
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {translation.foldingState}
          </span>
        </div>

        {config.allowMutation && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDna('TACCATTTACTG')}
              className="rounded-md border border-[#E6E4DD] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:border-zinc-400 dark:border-[#28303D] dark:bg-[#0E1117] dark:text-zinc-300"
            >
              Simulate Sickle Mutation (Glu→Val)
            </button>
            <button
              type="button"
              onClick={() => setDna(config.initialDna.toUpperCase())}
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        )}
      </div>

      {/* Codon Pipeline Grid */}
      <div className="space-y-3 rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] p-3.5 dark:border-[#242B37] dark:bg-[#0E1117]">
        {/* Row 1: DNA Template Strand */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
            <span className="font-medium">DNA Template Strand (3′ → 5′)</span>
            {config.allowMutation && <span>Click any base to mutate</span>}
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((codonIdx) => (
              <div key={codonIdx} className="grid grid-cols-3 gap-1">
                {[0, 1, 2].map((offset) => {
                  const baseIdx = codonIdx * 3 + offset;
                  const base = dna[baseIdx] ?? 'A';
                  const isChanged = base !== config.initialDna[baseIdx];
                  const isTargetHint =
                    config.allowMutation && config.highlightMutantIndex === baseIdx;
                  return (
                    <button
                      key={baseIdx}
                      type="button"
                      disabled={!config.allowMutation}
                      onClick={() => cycleBase(baseIdx)}
                      aria-label={`DNA base ${baseIdx + 1}, currently ${base}${config.allowMutation ? ', click to mutate' : ''}`}
                      className={`flex h-9 items-center justify-center rounded-md border font-mono text-xs font-bold transition-colors ${
                        isChanged
                          ? 'border-rose-600 bg-rose-600 text-white'
                          : isTargetHint
                            ? 'border-amber-500 bg-amber-50 text-amber-900 dark:border-amber-400 dark:bg-amber-950/50 dark:text-amber-200'
                            : 'border-[#D8D6CE] bg-white text-zinc-900 hover:border-zinc-500 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-100'
                      } disabled:cursor-default`}
                    >
                      {base}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Row 2: Transcribed mRNA Codons */}
        <div>
          <div className="mb-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Transcribed mRNA Codons (5′ → 3′)
          </div>
          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: 4 }, (_, codonIdx) => {
              const codon = mrna.slice(codonIdx * 3, codonIdx * 3 + 3);
              return (
                <div
                  key={codonIdx}
                  className="rounded-md border border-[#E6E4DD] bg-white py-1.5 text-center font-mono text-xs font-semibold tracking-widest text-zinc-800 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-200"
                >
                  {codon}
                </div>
              );
            })}
          </div>
        </div>

        {/* Row 3: Translated Amino Acid Chain */}
        <div>
          <div className="mb-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
            Translated Polypeptide Chain
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {translation.aminoAcids.map((aa, idx) => (
              <div
                key={idx}
                className="rounded-lg border px-2.5 py-2 text-center"
                style={{
                  borderColor: `${aa.colorHex}55`,
                  backgroundColor: `${aa.colorHex}14`,
                }}
              >
                <div className="font-mono text-sm font-bold" style={{ color: aa.colorHex }}>
                  {aa.code}
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-zinc-700 dark:text-zinc-300">
                  {aa.property}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Visual Folding Representation */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2.5 dark:border-[#242B37] dark:bg-[#0E1117]">
        <div className="text-xs text-zinc-700 dark:text-zinc-300">
          {translation.foldingState === 'Functional Globular Fold' && (
            <span>
              Balanced charged/hydrophilic exterior keeps this peptide soluble and folded cleanly in water.
            </span>
          )}
          {translation.foldingState === 'Misfolded / Sticky Patch' && (
            <span>
              Exposed hydrophobic residues clump together to escape water—mirroring sickle-cell polymerization.
            </span>
          )}
          {translation.foldingState === 'Truncated Peptide' && (
            <span>
              A premature STOP codon halted the ribosome early, leaving an incomplete, non-functional protein fragment.
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400">
          <span>Amber: hydrophobic</span>
          <span aria-hidden="true">·</span>
          <span>Blue: charged</span>
          <span aria-hidden="true">·</span>
          <span>Green: hydrophilic</span>
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
