import React, { useState } from 'react';
import { Calendar, Minus, Plus } from 'lucide-react';
import type { CosmicCalendarConfig } from '../../../types/curriculum';
import {
  COSMIC_CALENDAR_MILESTONES,
  computeCosmicCalendarState,
} from '../../../engine/explorerSimulations';

interface CosmicCalendarWidgetProps {
  config: CosmicCalendarConfig;
  accentColor: string;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const CosmicCalendarWidget: React.FC<CosmicCalendarWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [dayOfYear, setDayOfYear] = useState(config.initialDayOfYear);
  const state = computeCosmicCalendarState(dayOfYear);

  const stepDay = (delta: number) => {
    setDayOfYear((prev) => Math.max(1, Math.min(365, prev + delta)));
  };

  // Approximate current month index 0..11
  const currentMonthIdx = Math.min(11, Math.floor(((dayOfYear - 1) / 365) * 12));

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="cosmic-calendar-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Mission Toy · 13.8-Billion-Year Cosmic Calendar
          </div>
          <div className="mt-0.5 flex items-center gap-2 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
            <Calendar className="h-4 w-4" style={{ color: accentColor }} />
            <span>
              {state.monthDay} · {state.yearsAgoFormatted}
            </span>
          </div>
        </div>
        <span className="font-mono text-xs font-semibold text-zinc-500 dark:text-zinc-400">
          Day {state.dayOfYear} / 365
        </span>
      </div>

      {/* 12-Month Cosmic Calendar Bar */}
      <div className="mt-4 grid grid-cols-6 gap-1.5 sm:grid-cols-12">
        {MONTHS.map((m, idx) => {
          const isActive = idx === currentMonthIdx;
          const isPast = idx < currentMonthIdx;
          return (
            <button
              key={m}
              type="button"
              onClick={() => setDayOfYear(Math.min(365, Math.round(idx * 30.5) + 1))}
              style={isActive ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}
              className={`rounded-lg border py-2 text-center font-mono text-[11px] font-semibold transition-colors ${
                isActive
                  ? 'text-white'
                  : isPast
                    ? 'border-[#DDDAD0] bg-[#F4F3EE] text-zinc-800 dark:border-[#323B4B] dark:bg-[#1E2530] dark:text-zinc-200'
                    : 'border-[#ECEAE4] bg-[#FAF9F6] text-zinc-500 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-400'
              }`}
            >
              {m}
            </button>
          );
        })}
      </div>

      {/* Active Milestone Card */}
      <div className="mt-4 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-4 dark:border-[#242B37] dark:bg-[#0E1117]">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            className="font-mono font-bold"
            style={{ color: state.activeMilestone.accent }}
          >
            Nearest Cosmic Event · {state.activeMilestone.calendarLabel}
          </span>
          <span className="font-mono text-zinc-500 dark:text-zinc-400">
            {state.activeMilestone.realTimeAgo}
          </span>
        </div>
        <div
          data-testid="cosmic-milestone-title"
          className="mt-1 font-display text-base font-bold text-zinc-900 dark:text-zinc-50"
        >
          {state.activeMilestone.title}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
          {state.activeMilestone.detail}
        </p>
      </div>

      {/* Touch-friendly +/- & Scrubber */}
      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          aria-label="Step backward in Cosmic Year"
          onClick={() => stepDay(-10)}
          disabled={dayOfYear <= 1}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
        >
          <Minus className="h-4 w-4" />
        </button>

        <div className="flex-1">
          <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
            <span>Jan 1 (Big Bang)</span>
            <span>Dec 31 (Today)</span>
          </div>
          <input
            type="range"
            min={1}
            max={365}
            step={1}
            value={dayOfYear}
            aria-label="Day of the Cosmic Calendar year"
            onChange={(e) => setDayOfYear(Number(e.target.value))}
            className="mt-1.5 w-full accent-orange-600"
          />
        </div>

        <button
          type="button"
          aria-label="Step forward in Cosmic Year"
          onClick={() => stepDay(10)}
          disabled={dayOfYear >= 365}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 hover:bg-zinc-100 disabled:opacity-40 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Quick Jump Milestones */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {COSMIC_CALENDAR_MILESTONES.map((m) => (
          <button
            key={m.title}
            type="button"
            onClick={() => setDayOfYear(m.dayOfYear)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              dayOfYear === m.dayOfYear
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
            }`}
          >
            {m.calendarLabel.split(' · ')[0]}
          </button>
        ))}
      </div>
    </div>
  );
};
