import React, { useState } from 'react';
import { BarChart3, CheckCircle2, FlaskConical } from 'lucide-react';
import type { BioTrialExperimentConfig } from '../../../types/curriculum';
import { summarizeReplicates } from '../../../engine/biologyCourseEngine';
import { formatDataKindLabel } from '../bighistory/specimenVisuals';
import { BioVisualFrame } from './bioVisuals';

interface Props {
  config: BioTrialExperimentConfig;
}

export const BioTrialExperimentWidget: React.FC<Props> = ({ config }) => {
  const [predictionId, setPredictionId] = useState<string | null>(null);
  const [selectedTreatmentIds, setSelectedTreatmentIds] = useState<string[]>(
    config.treatments.slice(0, 2).map((t) => t.id)
  );
  const [ranTrials, setRanTrials] = useState(false);

  const toggleTreatment = (id: string) => {
    setSelectedTreatmentIds((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id]
    );
  };

  const activeTreatments = config.treatments.filter((t) =>
    selectedTreatmentIds.includes(t.id)
  );

  const allValues = activeTreatments.flatMap((t) => [...t.replicates, t.modelPrediction]);
  const maxVal = Math.max(...allValues, 1);
  const minVal = Math.min(...allValues, 0);
  const span = Math.max(maxVal - minVal, 1);

  const chosenPrediction = config.predictionOptions.find((p) => p.id === predictionId);
  const includesControl = activeTreatments.some((t) => t.isControl);

  return (
    <div className="space-y-4" data-testid="bio-trial-experiment">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-[#2DD4BF] font-semibold">
          <FlaskConical className="w-4 h-4" />
          <span>{config.experimentTitle}</span>
        </div>
        <span className="text-[11px] font-mono text-[#42586E] dark:text-[#A5B8CB]">
          {formatDataKindLabel(config.dataKind)} · {config.dataSourceNote}
        </span>
      </div>

      <BioVisualFrame kind={config.visualKind} dataKind={config.dataKind} />

      {/* 1. Predict Before Running */}
      <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#101C2A] p-4 space-y-2.5">
        <div className="text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-[#F3EFE6] font-semibold">
          1. Predict Before Running Trials: {config.question}
        </div>
        <div className="space-y-2">
          {config.predictionOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              data-testid={`trial-pred-${opt.id}`}
              onClick={() => setPredictionId(opt.id)}
              className={`w-full text-left p-3 rounded-lg border text-xs transition-colors cursor-pointer ${
                predictionId === opt.id
                  ? 'border-[#C47A14] bg-amber-50/85 dark:bg-amber-950/35 text-[#10253A] dark:text-amber-100'
                  : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] text-[#42586E] dark:text-[#A5B8CB] hover:border-[#0F766E]'
              }`}
            >
              <span className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Choose Comparisons & Run Multi-Replicate Trials */}
      <div className="rounded-xl border border-[#DDD5C5] dark:border-[#243A52] bg-[#FCFBF7] dark:bg-[#122234] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-mono uppercase tracking-wider text-[#10253A] dark:text-[#F3EFE6] font-semibold">
            2. Choose Comparisons to Run (Include a Control!)
          </div>
          {!includesControl && config.treatments.some((t) => t.isControl) && (
            <span className="text-[11px] font-medium text-[#C47A14] dark:text-[#F59E0B]">
              Tip: Select the Control group so you have a fair baseline!
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {config.treatments.map((t) => {
            const active = selectedTreatmentIds.includes(t.id);
            return (
              <button
                key={t.id}
                type="button"
                data-testid={`trial-treatment-${t.id}`}
                onClick={() => toggleTreatment(t.id)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                  active
                    ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#2DD4BF] dark:bg-[#2DD4BF] dark:text-[#0B1623]'
                    : 'border-[#DDD5C5] dark:border-[#243A52] bg-[#F6F2E9] dark:bg-[#0F1B29] text-[#10253A] dark:text-[#F3EFE6]'
                }`}
              >
                {t.label}
                {t.isControl ? ' (Control)' : ''}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={!predictionId}
          data-testid="run-trials-btn"
          onClick={() => setRanTrials(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#10253A] text-[#FCFBF7] dark:bg-[#2DD4BF] dark:text-[#0B1623] text-xs font-semibold cursor-pointer disabled:opacity-45"
        >
          <BarChart3 className="w-4 h-4" />
          <span>{ranTrials ? 'Replicate Trials Displayed ✓' : 'Run Replicate Trials & Compare to Model'}</span>
        </button>

        {ranTrials && (
          <div className="space-y-3 pt-2 border-t border-[#EFE9DC] dark:border-[#243A52]" data-testid="trial-results-panel">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#42586E] dark:text-[#A5B8CB]">
              <span>Metric: {config.metricLabel} ({config.unit})</span>
              <span>● Individual Replicate Trial · ◆ Model Prediction</span>
            </div>

            <div className="space-y-3">
              {activeTreatments.map((t) => {
                const stats = summarizeReplicates(t.replicates);
                const modelPct = ((t.modelPrediction - minVal) / span) * 100;
                const meanPct = ((stats.mean - minVal) / span) * 100;
                return (
                  <div
                    key={t.id}
                    className="rounded-lg border border-[#EFE9DC] dark:border-[#243A52] bg-[#F6F2E9]/60 dark:bg-[#0F1B29] p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#10253A] dark:text-[#F3EFE6]">
                        {t.label}
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-[#42586E] dark:text-[#A5B8CB]">
                        Mean: <strong className="text-[#0F766E] dark:text-[#2DD4BF]">{stats.mean} {t.unit}</strong> · Range: {stats.min}–{stats.max} · Model: <strong className="text-[#C47A14] dark:text-[#F59E0B]">{t.modelPrediction} {t.unit}</strong>
                      </span>
                    </div>

                    {/* Dot plot of replicate variation + model diamond */}
                    <div className="relative h-7 rounded bg-[#FCFBF7] dark:bg-[#122234] border border-[#DDD5C5] dark:border-[#243A52] px-3">
                      <div className="absolute left-3 right-3 top-1/2 h-0.5 bg-[#DDD5C5] dark:bg-[#243A52] -translate-y-1/2" />
                      {/* Mean tick */}
                      <div
                        style={{ left: `calc(12px + (100% - 24px) * ${meanPct / 100})` }}
                        className="absolute top-1 bottom-1 w-0.5 bg-[#0F766E] dark:bg-[#2DD4BF]"
                        title={`Observed mean: ${stats.mean} ${t.unit}`}
                      />
                      {/* Model prediction diamond */}
                      <div
                        style={{ left: `calc(12px + (100% - 24px) * ${modelPct / 100})` }}
                        className="absolute top-1/2 w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-[#C47A14] dark:bg-[#F59E0B] border border-white"
                        title={`Model prediction: ${t.modelPrediction} ${t.unit}`}
                      />
                      {/* Individual replicate dots */}
                      {t.replicates.map((val, idx) => {
                        const pct = ((val - minVal) / span) * 100;
                        return (
                          <span
                            key={idx}
                            style={{ left: `calc(12px + (100% - 24px) * ${pct / 100})` }}
                            className="absolute top-1/2 w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#10253A] dark:bg-[#F3EFE6] opacity-80"
                            title={`Trial ${idx + 1}: ${val} ${t.unit}`}
                          />
                        );
                      })}
                    </div>

                    <p className="text-[11px] text-[#42586E] dark:text-[#A5B8CB] leading-relaxed">
                      {t.interpretation}
                    </p>
                  </div>
                );
              })}
            </div>

            {chosenPrediction && (
              <div
                className={`rounded-lg p-3 border text-xs leading-relaxed flex items-start gap-2 ${
                  chosenPrediction.isSupported
                    ? 'border-[#0F766E] bg-teal-50/85 dark:bg-teal-950/35 text-[#10253A] dark:text-teal-100'
                    : 'border-amber-400 bg-amber-50/90 dark:bg-amber-950/35 text-[#10253A] dark:text-amber-100'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                <div>
                  <p className="font-semibold">
                    {chosenPrediction.isSupported
                      ? 'Your prediction matches the replicate trials!'
                      : 'Time to revise your model based on the replicate trials:'}
                  </p>
                  <p className="mt-0.5">{chosenPrediction.feedback}</p>
                  <p className="mt-1 text-[#0F766E] dark:text-[#2DD4BF] font-medium">
                    {config.revisionPrompt}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {config.analogyLimit && (
        <p className="text-xs text-[#42586E] dark:text-[#A5B8CB] px-1">
          <strong className="text-[#10253A] dark:text-[#F3EFE6]">Model &amp; analogy limit:</strong>{' '}
          {config.analogyLimit}
        </p>
      )}
    </div>
  );
};
