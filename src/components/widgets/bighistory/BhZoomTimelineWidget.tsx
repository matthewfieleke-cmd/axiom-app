import React, { useMemo, useState } from 'react';
import { Clock, ZoomIn, CheckCircle2 } from 'lucide-react';
import type { BhTimelineBandId, BhZoomTimelineConfig } from '../../../types/curriculum';
import {
  BIG_HISTORY_TIMELINE_EVENTS,
  TIMELINE_BANDS,
  computeTimelinePosition,
  evaluateTimelinePlacement,
  formatYearsAgo,
} from '../../../engine/bigHistoryEngine';

interface Props {
  config: BhZoomTimelineConfig;
}

export const BhZoomTimelineWidget: React.FC<Props> = ({ config }) => {
  const [activeBandId, setActiveBandId] = useState<BhTimelineBandId>(config.initialBand);
  const [scaleMode, setScaleMode] = useState<'linear' | 'log'>('linear');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(
    config.highlightEventIds?.[0] ?? null
  );

  // Interactive placement challenge (predict before reveal)
  const challengeEvent = useMemo(
    () =>
      config.challengeEventId
        ? BIG_HISTORY_TIMELINE_EVENTS.find((e) => e.id === config.challengeEventId) ?? null
        : null,
    [config.challengeEventId]
  );
  const [placedPct, setPlacedPct] = useState<number>(50);
  const [checkedPlacement, setCheckedPlacement] = useState<boolean>(false);

  const activeBand = TIMELINE_BANDS.find((b) => b.id === activeBandId) ?? TIMELINE_BANDS[0];

  const visibleEvents = useMemo(() => {
    return BIG_HISTORY_TIMELINE_EVENTS.filter(
      (ev) => ev.yearsAgo <= activeBand.maxYearsAgo && ev.yearsAgo >= activeBand.minYearsAgo
    );
  }, [activeBand]);

  const selectedEvent =
    visibleEvents.find((e) => e.id === selectedEventId) ??
    BIG_HISTORY_TIMELINE_EVENTS.find((e) => e.id === selectedEventId) ??
    visibleEvents[0] ??
    null;

  const placementResult =
    challengeEvent && checkedPlacement
      ? evaluateTimelinePlacement(placedPct, challengeEvent.yearsAgo, activeBandId, scaleMode)
      : null;

  return (
    <div className="space-y-4" data-testid="bh-zoom-timeline">
      {/* Zoom Band Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#0F766E] dark:text-teal-300 font-semibold">
          <ZoomIn className="w-4 h-4" />
          <span>Multi-Scale Zoomable Timeline (13.8 Gyr → 100 yr)</span>
        </div>

        <div className="inline-flex rounded-lg border border-slate-300 dark:border-slate-700 overflow-hidden text-xs font-mono">
          <button
            type="button"
            onClick={() => {
              setScaleMode('linear');
              setCheckedPlacement(false);
            }}
            className={`px-2.5 py-1 cursor-pointer transition-colors ${
              scaleMode === 'linear'
                ? 'bg-[#10253A] text-white dark:bg-teal-600'
                : 'bg-[#FCFBF7] dark:bg-[#132030] text-slate-600 dark:text-slate-300'
            }`}
          >
            Linear
          </button>
          <button
            type="button"
            onClick={() => {
              setScaleMode('log');
              setCheckedPlacement(false);
            }}
            className={`px-2.5 py-1 cursor-pointer transition-colors ${
              scaleMode === 'log'
                ? 'bg-[#10253A] text-white dark:bg-teal-600'
                : 'bg-[#FCFBF7] dark:bg-[#132030] text-slate-600 dark:text-slate-300'
            }`}
          >
            Log₁₀
          </button>
        </div>
      </div>

      {/* 6 Scale Buttons */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
        {TIMELINE_BANDS.map((band) => {
          const isCurrent = band.id === activeBandId;
          return (
            <button
              key={band.id}
              type="button"
              data-testid={`timeline-band-${band.id}`}
              onClick={() => {
                setActiveBandId(band.id);
                setCheckedPlacement(false);
              }}
              className={`px-2 py-2 rounded-lg border text-xs font-mono font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                isCurrent
                  ? 'border-[#C47A14] bg-[#C47A14] text-white shadow-xs'
                  : 'border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] text-[#10253A] dark:text-slate-200 hover:border-slate-400'
              }`}
            >
              {band.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Active Band Header & Interactive Axis */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FCFBF7] dark:bg-[#132030] p-4 space-y-4">
        <div>
          <div className="text-sm font-serif font-bold text-[#10253A] dark:text-slate-100">
            {activeBand.label}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{activeBand.description}</p>
        </div>

        {/* Timeline Track */}
        <div className="relative pt-8 pb-6 px-2">
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 relative">
            {/* Markers for visible dated events (hide challengeEvent until checked if active) */}
            {visibleEvents.map((ev) => {
              const isHiddenChallenge =
                challengeEvent && ev.id === challengeEvent.id && !checkedPlacement;
              if (isHiddenChallenge) return null;

              const leftPct = computeTimelinePosition(ev.yearsAgo, activeBandId, scaleMode);
              const isSelected = selectedEvent?.id === ev.id;
              const isHighlighted = config.highlightEventIds?.includes(ev.id);

              return (
                <button
                  key={ev.id}
                  type="button"
                  title={`${ev.label} (${formatYearsAgo(ev.yearsAgo)})`}
                  data-testid={`timeline-event-${ev.id}`}
                  onClick={() => setSelectedEventId(ev.id)}
                  style={{ left: `${leftPct}%` }}
                  className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform cursor-pointer border-2 border-white dark:border-slate-900 ${
                    isSelected
                      ? 'w-5 h-5 bg-[#C47A14] z-20 scale-110 ring-4 ring-[#C47A14]/30'
                      : isHighlighted
                        ? 'w-4 h-4 bg-[#0F766E] z-10 hover:scale-125'
                        : 'w-3.5 h-3.5 bg-[#10253A] dark:bg-slate-300 hover:scale-125'
                  }`}
                />
              );
            })}

            {/* Learner's estimate marker when challenge is present */}
            {challengeEvent && challengeEvent.yearsAgo <= activeBand.maxYearsAgo && (
              <div
                style={{ left: `${placedPct}%` }}
                className="absolute -top-6 -translate-x-1/2 flex flex-col items-center pointer-events-none"
              >
                <span className="text-[10px] font-mono font-bold text-[#C47A14] dark:text-amber-300 whitespace-nowrap">
                  Your Pin
                </span>
                <div className="w-0.5 h-4 bg-[#C47A14]" />
              </div>
            )}
          </div>

          <div className="flex justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-2">
            <span>{formatYearsAgo(activeBand.maxYearsAgo)}</span>
            <span>{scaleMode === 'log' ? 'Logarithmic Distance' : 'Proportional Time'}</span>
            <span>Today (0 yr)</span>
          </div>
        </div>

        {/* Challenge Slider if configured and in range */}
        {challengeEvent && challengeEvent.yearsAgo <= activeBand.maxYearsAgo && (
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F2E9] dark:bg-[#0F1B29] p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-[#10253A] dark:text-slate-100">
                Predict before checking: Where does <span className="text-[#C47A14] dark:text-amber-300">“{challengeEvent.label}”</span> sit on this {activeBand.shortLabel} scale?
              </div>
              <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
                Pin: {placedPct}% from oldest
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={placedPct}
              aria-label="Place event on timeline"
              data-testid="timeline-challenge-slider"
              onChange={(e) => {
                setPlacedPct(Number(e.target.value));
                setCheckedPlacement(false);
              }}
              className="w-full accent-[#C47A14]"
            />
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-testid="timeline-check-placement"
                onClick={() => {
                  setCheckedPlacement(true);
                  setSelectedEventId(challengeEvent.id);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#0F766E] hover:bg-[#0D625B] text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                Check Placement Against Dated Anchor
              </button>
              {placementResult && (
                <span className="text-xs text-[#10253A] dark:text-slate-100 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                  {placementResult.feedback}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Selected Anchor Evidence Card */}
        {selectedEvent && (
          <div className="rounded-lg border border-slate-200/80 dark:border-slate-700 bg-[#F6F2E9]/70 dark:bg-[#0F1B29] p-3.5 space-y-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="text-sm font-serif font-bold text-[#10253A] dark:text-slate-100">
                {selectedEvent.label}
              </h4>
              <span className="text-xs font-mono font-semibold text-[#C47A14] dark:text-amber-300 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {formatYearsAgo(selectedEvent.yearsAgo)}
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              {selectedEvent.evidenceSummary}
            </p>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200/70 dark:border-slate-700/70 space-y-0.5">
              <div>
                <strong>How dated:</strong> {selectedEvent.datingMethod}
              </div>
              <div>
                <strong>Uncertainty:</strong> {selectedEvent.uncertainty}
              </div>
              <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                Source: {selectedEvent.sourceLabel}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
