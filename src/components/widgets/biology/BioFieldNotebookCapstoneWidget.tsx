import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Compass, Layers, AlertTriangle } from 'lucide-react';
import type { BioFieldNotebookCapstoneConfig } from '../../../types/curriculum';
import {
  CAPSTONE_ORGANISMS,
  evaluateFieldNotebookCapstone,
  type BioCapstoneOrganismId,
  type BioScaleKey,
} from '../../../engine/biologyCourseEngine';
import { BioVisualFrame } from './bioVisuals';

interface Props {
  config: BioFieldNotebookCapstoneConfig;
}

const SCALE_LABELS: Record<BioScaleKey, string> = {
  cellular: 'Scale 1 · Cells & Molecules',
  organismal: 'Scale 2 · Whole Organism & Physiology',
  ecological: 'Scale 3 · Ecological Relationships',
};

export const BioFieldNotebookCapstoneWidget: React.FC<Props> = ({ config }) => {
  const [organismId, setOrganismId] = useState<BioCapstoneOrganismId>(
    config.defaultOrganismId ?? 'sugar-maple'
  );
  const [selectedObsIds, setSelectedObsIds] = useState<string[]>([]);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [customQuestion, setCustomQuestion] = useState('');
  const [customPlan, setCustomPlan] = useState('');
  const [hasChecked, setHasChecked] = useState(false);

  const activeOrg =
    CAPSTONE_ORGANISMS.find((o) => o.id === organismId) ?? CAPSTONE_ORGANISMS[0];

  const handleSelectOrganism = (id: BioCapstoneOrganismId) => {
    setOrganismId(id);
    setSelectedObsIds([]);
    setSelectedQuestionId(null);
    setHasChecked(false);
  };

  const toggleObs = (id: string) => {
    setHasChecked(false);
    setSelectedObsIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const evaluation = evaluateFieldNotebookCapstone(
    organismId,
    selectedObsIds,
    selectedQuestionId,
    customQuestion,
    customPlan
  );

  return (
    <div className="space-y-5" data-testid="bio-field-notebook-capstone">
      {/* 1. Choose One Ordinary Organism */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF] font-semibold">
          <BookOpen className="w-4 h-4" />
          <span>1. Choose One Familiar Organism for Your Field Notebook</span>
        </div>

        <div className="grid sm:grid-cols-2 gap-2.5">
          {CAPSTONE_ORGANISMS.map((org) => {
            const active = org.id === organismId;
            return (
              <button
                key={org.id}
                type="button"
                data-testid={`bio-capstone-org-${org.id}`}
                onClick={() => handleSelectOrganism(org.id)}
                className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#C47A14] bg-amber-50/80 dark:bg-amber-950/35'
                    : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] hover:border-[#0F766E]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-display font-bold text-[#10253A] dark:text-[#F3EFE6]">
                    {org.name}
                  </span>
                  <span className="text-[11px] italic text-[#42586E] dark:text-[#A5B8CB]">
                    {org.scientificName}
                  </span>
                </div>
                <p className="text-xs text-[#42586E] dark:text-[#A5B8CB] mt-1">
                  {org.summary}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <BioVisualFrame
        kind={activeOrg.visualKind}
        dataKind="direct-measurement"
        scaleLabel={`Field Site: ${activeOrg.fieldLocation}`}
        caption={`${activeOrg.name} (${activeOrg.scientificName}) — Connect verified evidence across cellular, organismal, and ecological scales, then frame your own unanswered question.`}
      />

      {/* 2. Connect Observations Across Three Biological Scales */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-[#F3EFE6] font-semibold">
            <Layers className="w-4 h-4 text-[#0F766E]" />
            <span>2. Log Verified Field Notes Across All 3 Scales (Skip Unsupported Claims)</span>
          </div>
          <span className="text-xs font-mono font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
            Valid Scales Linked: {evaluation.coveredScales.length} / 3
          </span>
        </div>

        <div className="space-y-2">
          {activeOrg.observations.map((obs) => {
            const checked = selectedObsIds.includes(obs.id);
            return (
              <button
                key={obs.id}
                type="button"
                data-testid={`bio-capstone-obs-${obs.id}`}
                onClick={() => toggleObs(obs.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  checked
                    ? 'border-[#0F766E] bg-teal-50/75 dark:bg-teal-950/35'
                    : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] hover:border-[#0F766E]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#C47A14] dark:text-[#F59E0B] font-semibold">
                      {SCALE_LABELS[obs.scale]}
                    </div>
                    <div className="text-sm font-semibold text-[#10253A] dark:text-[#F3EFE6] mt-0.5">
                      {obs.observation}
                    </div>
                    <div className="text-xs text-[#42586E] dark:text-[#A5B8CB] mt-1">
                      <strong>Basis:</strong> {obs.evidenceBasis}
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#0F766E] dark:text-[#2DD4BF] whitespace-nowrap shrink-0">
                    {checked ? 'Logged ✓' : '+ Log Note'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Unanswered Question & Realistic Investigation Plan */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-[#F3EFE6] font-semibold">
          <Compass className="w-4 h-4 text-[#C47A14]" />
          <span>3. Finish With an Unanswered Question &amp; Realistic Investigation Plan</span>
        </div>

        <div className="space-y-2">
          {activeOrg.questionStarters.map((starter) => {
            const active = selectedQuestionId === starter.id;
            return (
              <button
                key={starter.id}
                type="button"
                data-testid={`bio-capstone-q-${starter.id}`}
                onClick={() => {
                  setSelectedQuestionId(starter.id);
                  setHasChecked(false);
                }}
                className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#C47A14] bg-amber-50/75 dark:bg-amber-950/35'
                    : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] hover:border-[#0F766E]'
                }`}
              >
                <div className="text-sm font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                  {starter.question}
                </div>
                <div className="text-xs text-[#42586E] dark:text-[#A5B8CB] mt-1 space-y-0.5">
                  <div><strong>Comparison:</strong> {starter.controlComparison}</div>
                  <div><strong>Measure:</strong> {starter.measurementPlan}</div>
                </div>
              </button>
            );
          })}

          {/* Write Your Own Custom Question Option */}
          <div
            className={`rounded-xl border p-3.5 space-y-2.5 transition-colors ${
              selectedQuestionId === 'custom'
                ? 'border-[#C47A14] bg-amber-50/60 dark:bg-amber-950/30'
                : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234]'
            }`}
          >
            <button
              type="button"
              data-testid="bio-capstone-q-custom"
              onClick={() => {
                setSelectedQuestionId('custom');
                setHasChecked(false);
              }}
              className="w-full text-left flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="text-sm font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                Or write your own unanswered question about {activeOrg.name}
              </span>
              <span className="text-xs font-mono font-bold text-[#C47A14] dark:text-[#F59E0B] whitespace-nowrap">
                {selectedQuestionId === 'custom' ? 'Active ✓' : 'Write Own'}
              </span>
            </button>

            {selectedQuestionId === 'custom' && (
              <div className="space-y-2 pt-1">
                <label className="block text-xs">
                  <span className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                    Your unanswered biological question:
                  </span>
                  <input
                    type="text"
                    value={customQuestion}
                    onChange={(e) => {
                      setCustomQuestion(e.target.value);
                      setHasChecked(false);
                    }}
                    placeholder={`e.g., Does ${activeOrg.name.toLowerCase()} respond differently in shade vs. full sun?`}
                    className="mt-1 w-full rounded-lg border border-[#DDD5C5] dark:border-[#243A52] bg-white dark:bg-[#0B1623] px-3 py-2 text-xs text-[#10253A] dark:text-[#F3EFE6]"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                    Your realistic comparison &amp; what you would measure:
                  </span>
                  <textarea
                    rows={2}
                    value={customPlan}
                    onChange={(e) => {
                      setCustomPlan(e.target.value);
                      setHasChecked(false);
                    }}
                    placeholder="Name the control vs. test group, how many replicates you would observe, and what measurement would distinguish two explanations."
                    className="mt-1 w-full rounded-lg border border-[#DDD5C5] dark:border-[#243A52] bg-white dark:bg-[#0B1623] px-3 py-2 text-xs text-[#10253A] dark:text-[#F3EFE6]"
                  />
                </label>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Verify Field Notebook */}
      <div className="space-y-3 pt-1">
        <button
          type="button"
          data-testid="bio-capstone-verify-btn"
          onClick={() => setHasChecked(true)}
          className="px-5 py-2.5 rounded-xl bg-[#10253A] text-[#FCFBF7] dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer hover:opacity-90"
        >
          Verify My 3-Scale Field Notebook
        </button>

        {hasChecked && (
          <div
            data-testid="bio-capstone-result"
            className={`rounded-xl border p-4 text-xs space-y-1.5 ${
              evaluation.isComplete
                ? 'border-[#0F766E] bg-teal-50/90 dark:bg-teal-950/40 text-[#10253A] dark:text-teal-100'
                : 'border-amber-400 bg-amber-50/90 dark:bg-amber-950/40 text-[#10253A] dark:text-amber-100'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold text-sm">
              {evaluation.isComplete ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" />
                  <span>Field Notebook Verified (3 Biological Scales + Testable Question)</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 text-[#C47A14] dark:text-[#F59E0B]" />
                  <span>Field Notebook Needs Revision</span>
                </>
              )}
            </div>
            <ul className="list-disc pl-5 space-y-1 leading-relaxed">
              {evaluation.feedback.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};
