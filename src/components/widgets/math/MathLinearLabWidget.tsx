import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { MathLinearLabConfig } from '../../../types/curriculum';

interface MathLinearLabWidgetProps {
  config: MathLinearLabConfig;
  accentColor: string;
}

export const MathLinearLabWidget: React.FC<MathLinearLabWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [m, setM] = useState(config.initialM);
  const [b, setB] = useState(config.initialB);

  const xMin = -5;
  const xMax = 5;
  const yMin = -6;
  const yMax = 10;

  const toSvgX = (x: number) => 42 + ((x - xMin) / (xMax - xMin)) * 276;
  const toSvgY = (y: number) => 196 - ((y - yMin) / (yMax - yMin)) * 176;

  const f = (x: number) => Number((m * x + b).toFixed(2));
  const tableXs = [0, 1, 2, 3, 4];

  const signB = b === 0 ? '' : b > 0 ? ` + ${b}` : ` − ${Math.abs(b)}`;
  const ruleText = m === 0 ? `y = ${b}` : m === 1 ? `y = x${signB}` : m === -1 ? `y = −x${signB}` : `y = ${m}x${signB}`;

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="math-linear-lab-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Interactive Table · Graph · Rule Lab
          </div>
          <div className="mt-0.5 font-mono text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {ruleText}
          </div>
        </div>
        <span className="rounded-full bg-[#F4F3EE] px-3 py-1 font-mono text-xs font-semibold text-zinc-700 dark:bg-[#242B37] dark:text-zinc-200">
          slope m = {m} · intercept b = {b}
        </span>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[1.4fr_0.9fr]">
        {/* Coordinate Plane SVG */}
        <div className="overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-2.5 dark:border-[#242B37] dark:bg-[#0E1117]">
          <svg viewBox="0 0 350 216" className="h-auto w-full select-none" role="img" aria-label={`Graph of ${ruleText}`}>
            {/* Grid */}
            {[-4, -2, 0, 2, 4].map((gx) => (
              <line
                key={`gx-${gx}`}
                x1={toSvgX(gx)}
                y1="20"
                x2={toSvgX(gx)}
                y2="196"
                stroke={gx === 0 ? '#64748B' : '#E2E8F0'}
                strokeWidth={gx === 0 ? 1.8 : 1}
                className={gx === 0 ? '' : 'dark:stroke-zinc-800'}
              />
            ))}
            {[-4, 0, 4, 8].map((gy) => (
              <line
                key={`gy-${gy}`}
                x1="42"
                y1={toSvgY(gy)}
                x2="318"
                y2={toSvgY(gy)}
                stroke={gy === 0 ? '#64748B' : '#E2E8F0'}
                strokeWidth={gy === 0 ? 1.8 : 1}
                className={gy === 0 ? '' : 'dark:stroke-zinc-800'}
              />
            ))}

            {/* Optional comparison line */}
            {config.compareM !== undefined && config.compareB !== undefined && (
              <line
                x1={toSvgX(xMin)}
                y1={toSvgY(config.compareM * xMin + config.compareB)}
                x2={toSvgX(xMax)}
                y2={toSvgY(config.compareM * xMax + config.compareB)}
                stroke="#0D9488"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
            )}

            {/* Primary line */}
            <line
              x1={toSvgX(xMin)}
              y1={toSvgY(f(xMin))}
              x2={toSvgX(xMax)}
              y2={toSvgY(f(xMax))}
              stroke={accentColor}
              strokeWidth="2.8"
            />

            {/* Rise / Run triangle from x=0 to x=2 */}
            <path
              d={`M ${toSvgX(0)} ${toSvgY(f(0))} H ${toSvgX(2)} V ${toSvgY(f(2))}`}
              fill="none"
              stroke="#D97706"
              strokeWidth="2"
              strokeDasharray="3 3"
            />
            <text
              x={toSvgX(1)}
              y={toSvgY(f(0)) + 13}
              textAnchor="middle"
              className="fill-amber-700 font-mono text-[9.5px] font-bold dark:fill-amber-300"
            >
              run +2
            </text>
            <text
              x={toSvgX(2) + 5}
              y={(toSvgY(f(0)) + toSvgY(f(2))) / 2 + 3}
              className="fill-amber-700 font-mono text-[9.5px] font-bold dark:fill-amber-300"
            >
              rise {2 * m >= 0 ? `+${2 * m}` : 2 * m}
            </text>

            {/* Plotted points */}
            {[0, 1, 2, 3].map((px) => (
              <circle
                key={px}
                cx={toSvgX(px)}
                cy={toSvgY(f(px))}
                r="4.2"
                fill={accentColor}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </div>

        {/* Linked Value Table */}
        <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
          <div className="mb-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Linked Input → Output Table
          </div>
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-[#E2E0D8] text-zinc-500 dark:border-[#28303D] dark:text-zinc-400">
                <th className="py-1">{config.xLabel ?? 'x'}</th>
                <th className="py-1">{config.yLabel ?? 'y'}</th>
                <th className="py-1 text-right">Δy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE4] dark:divide-[#242B37]">
              {tableXs.map((x, idx) => (
                <tr key={x} className="text-zinc-800 dark:text-zinc-200">
                  <td className="py-1.5 font-semibold">{x}</td>
                  <td className="py-1.5 font-bold" style={{ color: accentColor }}>
                    {f(x)}
                  </td>
                  <td className="py-1.5 text-right text-zinc-500 dark:text-zinc-400">
                    {idx === 0 ? 'start' : m >= 0 ? `+${m}` : `${m}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Slope m and Intercept b Controls */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-2 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#242B37] dark:bg-[#0E1117]">
          <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Slope m</span>
          <button
            type="button"
            aria-label="Decrease slope"
            onClick={() => setM((v) => Math.max(-3, Number((v - 0.5).toFixed(1))))}
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white dark:border-[#323B4B] dark:bg-[#161B22]"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[36px] text-center font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
            {m}
          </span>
          <button
            type="button"
            aria-label="Increase slope"
            onClick={() => setM((v) => Math.min(4, Number((v + 0.5).toFixed(1))))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white dark:border-[#323B4B] dark:bg-[#161B22]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#242B37] dark:bg-[#0E1117]">
          <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">Intercept b</span>
          <button
            type="button"
            aria-label="Decrease intercept"
            onClick={() => setB((v) => Math.max(-4, v - 1))}
            className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white dark:border-[#323B4B] dark:bg-[#161B22]"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[36px] text-center font-mono text-sm font-bold text-zinc-900 dark:text-zinc-100">
            {b}
          </span>
          <button
            type="button"
            aria-label="Increase intercept"
            onClick={() => setB((v) => Math.min(6, v + 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D6CE] bg-white dark:border-[#323B4B] dark:bg-[#161B22]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
