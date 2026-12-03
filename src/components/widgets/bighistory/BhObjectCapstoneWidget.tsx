import React, { useState } from 'react';
import { CheckCircle2, AlertTriangle, Layers, Compass } from 'lucide-react';
import type { BhObjectCapstoneConfig } from '../../../types/curriculum';
import {
  CAPSTONE_OBJECTS,
  evaluateCapstoneHistory,
  type CapstoneObjectId,
  type CapstoneTimescaleId,
} from '../../../engine/bigHistoryEngine';
import { SpecimenVisualFrame, type AnySpecimenVisualKind } from './specimenVisuals';

interface Props {
  config: BhObjectCapstoneConfig;
}

const OBJECT_VISUAL_MAP: Record<CapstoneObjectId, AnySpecimenVisualKind> = {
  'sourdough-bread': 'sourdough-photo',
  'limestone-step': 'limestone-step-photo',
  'tap-water-mug': 'rusty-nail-and-leaf',
  'smartphone-copper': 'steel-spoon-gold-ring',
};

const TIMESCALE_LABELS: Record<CapstoneTimescaleId, string> = {
  'cosmic-geo': 'Timescale 1 · Cosmic & Geological (Gyr–Myr)',
  'bio-agri': 'Timescale 2 · Biological & Agricultural (Myr–kyr)',
  'hist-ind': 'Timescale 3 · Historical & Industrial (kyr–Present)',
};

export const BhObjectCapstoneWidget: React.FC<Props> = ({ config }) => {
  const [objectId, setObjectId] = useState<CapstoneObjectId>(
    config.defaultObjectId ?? 'sourdough-bread'
  );
  const [selectedEvidenceIds, setSelectedEvidenceIds] = useState<string[]>([]);
  const [selectedGapId, setSelectedGapId] = useState<string | null>(null);
  const [hasChecked, setHasChecked] = useState<boolean>(false);

  const activeObj = CAPSTONE_OBJECTS.find((o) => o.id === objectId) ?? CAPSTONE_OBJECTS[0];

  const handleSwitchObject = (nextId: CapstoneObjectId) => {
    setObjectId(nextId);
    setSelectedEvidenceIds([]);
    setSelectedGapId(null);
    setHasChecked(false);
  };

  const toggleEvidenceId = (id: string) => {
    setHasChecked(false);
    setSelectedEvidenceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const result = evaluateCapstoneHistory(objectId, selectedEvidenceIds, selectedGapId);

  return (
    <div className="space-y-4" data-testid="bh-object-capstone">
      {/* 1. Choose Everyday Object */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-teal-300 font-semibold">
          <Compass className="w-4 h-4" />
          <span>1. Choose Your Everyday Object</span>
        </div>
        <div className="grid sm:grid-cols-2 gap-2">
          {CAPSTONE_OBJECTS.map((obj) => {
            const active = obj.id === objectId;
            return (
              <button
                key={obj.id}
                type="button"
                data-testid={`capstone-object-${obj.id}`}
                onClick={() => handleSwitchObject(obj.id)}
                className={`text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#C47A14] bg-amber-50/75 dark:bg-amber-950/35'
                    : 'border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] hover:border-slate-400'
                }`}
              >
                <div className="text-sm font-serif font-bold text-[#10253A] dark:text-slate-100">
                  {obj.title}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {obj.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <SpecimenVisualFrame
        kind={OBJECT_VISUAL_MAP[objectId]}
        dataKind="reconstruction"
        caption={`${activeObj.specimenLabel} — Select evidence-backed links across all 3 timescales, then declare one honest link you still cannot establish.`}
      />

      {/* 2. Evidence-Backed History Across 3 Timescales */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-slate-200 font-semibold">
            <Layers className="w-4 h-4 text-[#0F766E]" />
            <span>2. Select Evidence-Backed Links Across 3 Timescales (Avoid Unfounded Claims)</span>
          </div>
          <span className="text-xs font-mono text-[#0F766E] dark:text-teal-300 font-semibold">
            Valid Timescales Covered: {result.coveredTimescales.length} / 3
          </span>
        </div>

        <div className="space-y-2">
          {activeObj.evidenceOptions.map((opt) => {
            const checked = selectedEvidenceIds.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                data-testid={`capstone-evidence-${opt.id}`}
                onClick={() => toggleEvidenceId(opt.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  checked
                    ? 'border-[#0F766E] bg-teal-50/70 dark:bg-teal-950/35'
                    : 'border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] hover:border-slate-400'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#C47A14] dark:text-amber-300 font-semibold">
                      {TIMESCALE_LABELS[opt.timescale]}
                    </div>
                    <div className="text-sm font-semibold text-[#10253A] dark:text-slate-100 mt-0.5">
                      {opt.claim}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                      <strong>Evidence:</strong> {opt.evidenceRecord} ·{' '}
                      <span className="font-mono text-[11px]">{opt.datingMethod}</span>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#0F766E] dark:text-teal-300 whitespace-nowrap shrink-0">
                    {checked ? 'Selected ✓' : '+ Include'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Declare One Honest Unproven Link */}
      <div className="space-y-2">
        <div className="text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-slate-200 font-semibold">
          3. Identify One Link You Still Cannot Establish From This Evidence Alone
        </div>
        <div className="space-y-2">
          {activeObj.gapOptions.map((gap) => {
            const active = selectedGapId === gap.id;
            return (
              <button
                key={gap.id}
                type="button"
                data-testid={`capstone-gap-${gap.id}`}
                onClick={() => {
                  setSelectedGapId(gap.id);
                  setHasChecked(false);
                }}
                className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#C47A14] bg-amber-50/75 dark:bg-amber-950/35'
                    : 'border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] hover:border-slate-400'
                }`}
              >
                <div className="text-sm font-semibold text-[#10253A] dark:text-slate-100">
                  {gap.gapStatement}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  <strong>What would resolve it:</strong> {gap.whatWouldResolveIt}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Verify Capstone Rubric */}
      <div className="pt-1 space-y-3">
        <button
          type="button"
          data-testid="capstone-verify-btn"
          onClick={() => setHasChecked(true)}
          className="px-4 py-2.5 rounded-lg bg-[#10253A] hover:bg-[#1B3A57] dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-sm font-semibold cursor-pointer transition-colors"
        >
          Evaluate My Multi-Scale Object History
        </button>

        {hasChecked && (
          <div
            data-testid="capstone-evaluation"
            className={`rounded-xl p-4 border space-y-2 text-xs ${
              result.isComplete
                ? 'border-teal-400 dark:border-teal-600 bg-teal-50/90 dark:bg-teal-950/40 text-[#10253A] dark:text-teal-100'
                : 'border-amber-400 dark:border-amber-600 bg-amber-50/90 dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold text-sm">
              {result.isComplete ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                  <span>Capstone History Verified (3 Timescales + Honest Boundary)</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-[#C47A14] shrink-0" />
                  <span>Keep Refining Your Evidence Chain</span>
                </>
              )}
            </div>
            <ul className="space-y-1.5 list-disc pl-4 leading-relaxed">
              {result.feedback.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
