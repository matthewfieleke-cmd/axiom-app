import React, { useState } from 'react';
import type { CosmicTimelineConfig } from '../../types/curriculum';
import {
  COSMIC_THRESHOLDS,
  formatYearsAgo,
  getNearestThresholdIndex,
  logProgressToYearsAgo,
  yearsAgoToLogProgress,
} from '../../engine/simulations';

interface CosmicTimelineWidgetProps {
  config: CosmicTimelineConfig;
  accentColor: string;
}

export const CosmicTimelineWidget: React.FC<CosmicTimelineWidgetProps> = ({
  config,
  accentColor,
}) => {
  const initialThreshold = COSMIC_THRESHOLDS[config.initialThresholdIndex] ?? COSMIC_THRESHOLDS[0];
  const [logProgress, setLogProgress] = useState(
    yearsAgoToLogProgress(initialThreshold.yearsAgo)
  );

  const yearsAgo = logProgressToYearsAgo(logProgress);
  const activeIdx = getNearestThresholdIndex(yearsAgo);
  const activeThreshold = COSMIC_THRESHOLDS[activeIdx];

  const jumpToThreshold = (idx: number) => {
    const th = COSMIC_THRESHOLDS[idx];
    if (!th) return;
    setLogProgress(yearsAgoToLogProgress(th.yearsAgo));
  };

  return (
    <div
      className="rounded-xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="cosmic-timeline-widget"
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div className="text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-semibold text-zinc-900 dark:text-zinc-100">
            Logarithmic Cosmic Timeline (log₁₀ Scale)
          </span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-zinc-800 dark:text-zinc-200">
            {formatYearsAgo(yearsAgo)}
          </span>
        </div>
        <div className="font-mono text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
          Energy Density: <strong className="text-zinc-900 dark:text-zinc-100">{activeThreshold.energyDensity}</strong>
        </div>
      </div>

      {/* Logarithmic Threshold Track */}
      <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] p-4 dark:border-[#242B37] dark:bg-[#0E1117]">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {COSMIC_THRESHOLDS.map((th, idx) => (
            <button
              key={th.id}
              type="button"
              onClick={() => jumpToThreshold(idx)}
              className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                idx === activeIdx
                  ? 'text-white'
                  : 'border border-[#E2E0D8] bg-white text-zinc-700 hover:border-zinc-400 dark:border-[#28303D] dark:bg-[#161B22] dark:text-zinc-300'
              }`}
              style={idx === activeIdx ? { backgroundColor: accentColor } : undefined}
            >
              T{th.id}
            </button>
          ))}
        </div>

        <div className="mb-2">
          <div className="mb-1 flex items-center justify-between text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
            <label htmlFor="cosmic-log-slider">13.8B yrs ago (Big Bang)</label>
            <span>Today (Silicon Era)</span>
          </div>
          <input
            id="cosmic-log-slider"
            type="range"
            min={0}
            max={1}
            step={0.005}
            value={logProgress}
            onChange={(e) => setLogProgress(parseFloat(e.target.value))}
            style={{ '--slider-accent': accentColor } as React.CSSProperties}
            className="odyssey-slider w-full"
          />
        </div>

        {/* Active Threshold Detail Card */}
        <div className="mt-4 border-t border-[#E6E4DD] pt-4 dark:border-[#242B37]">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-100">
              {activeThreshold.name}
            </h4>
            <span className="font-mono text-xs font-medium tabular-nums text-zinc-500 dark:text-zinc-400">
              {activeThreshold.yearsAgoLabel}
            </span>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <div>
              <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Goldilocks Conditions
              </div>
              <p className="mt-1 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
                {activeThreshold.goldilocksConditions}
              </p>
            </div>
            <div>
              <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Emergent Complexity
              </div>
              <p className="mt-1 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
                {activeThreshold.newComplexity}
              </p>
            </div>
          </div>

          {config.highlightElements && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEAE4] pt-3 text-xs dark:border-[#242B37]">
              <div className="text-zinc-600 dark:text-zinc-400">
                Key elements unlocked:{' '}
                <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                  {activeThreshold.elementsAvailable.join(' · ')}
                </span>
              </div>
              <div className="text-zinc-500 dark:text-zinc-400">
                Bridges: <span className="font-medium text-zinc-800 dark:text-zinc-200">{activeThreshold.connectedSubjects.join(' / ')}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
