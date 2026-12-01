import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import type { MathFractionStripConfig } from '../../../types/curriculum';
import { analyzeFractionSubdivision } from '../../../engine/mathCourseSimulations';

interface MathFractionStripWidgetProps {
  config: MathFractionStripConfig;
  accentColor: string;
}

export const MathFractionStripWidget: React.FC<MathFractionStripWidgetProps> = ({
  config,
  accentColor,
}) => {
  const [subdivision, setSubdivision] = useState(config.initialSubdivision);
  const [firstNum, setFirstNum] = useState(config.firstNum);

  const secondNum = config.secondNum ?? 0;
  const secondDen = config.secondDen ?? 1;
  const unit = config.unitLabel ?? 'unit';
  const refWhole = config.referenceWhole ?? 1;

  const grid = analyzeFractionSubdivision(
    firstNum,
    config.firstDen,
    secondNum,
    secondDen,
    subdivision,
    refWhole
  );

  const maxSpan = Math.max(refWhole, grid.decimalSum > 1 ? Math.ceil(grid.decimalSum) : 1);
  const barX = 36;
  const barW = 448;
  const toW = (fracVal: number) => (fracVal / maxSpan) * barW;

  const w1 = toW(firstNum / config.firstDen);
  const w2 = toW(secondNum / secondDen);
  const totalCells = subdivision * maxSpan;

  const quickDenominators = [2, 3, 4, 5, 6, 8, 10, 12, 16];

  return (
    <div
      className="rounded-2xl border border-[#E6E4DD] bg-white p-4 sm:p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="math-fraction-strip-widget"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
            Interactive Fraction Subdivision Lab
          </div>
          <div className="mt-0.5 font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
            {secondNum > 0 ? (
              <>
                {firstNum}/{config.firstDen} + {secondNum}/{secondDen} {unit}
              </>
            ) : (
              <>
                {firstNum}/{config.firstDen} {unit} on a 1/{subdivision} grid
              </>
            )}
          </div>
        </div>

        <span
          data-testid="fraction-alignment-badge"
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            grid.bothAlign
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
              : 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300'
          }`}
        >
          {grid.bothAlign
            ? `Exact match in ${subdivision}ths!`
            : `Not aligned in ${subdivision}ths yet`}
        </span>
      </div>

      {/* End-to-End Fraction Bars + Live Subdivision Grid */}
      <div className="mt-4 overflow-hidden rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg
          viewBox="0 0 520 175"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`Fraction strip subdivided into ${subdivision} equal parts per whole`}
        >
          {/* Whole reference ruler */}
          <text x={barX} y="20" className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400">
            0 {unit}
          </text>
          <text
            x={barX + toW(refWhole)}
            y="20"
            textAnchor="middle"
            className="fill-zinc-700 font-mono text-[10px] font-bold dark:fill-zinc-300"
          >
            {refWhole} {unit}
          </text>
          {maxSpan > refWhole && (
            <text
              x={barX + barW}
              y="20"
              textAnchor="end"
              className="fill-zinc-500 font-mono text-[10px] dark:fill-zinc-400"
            >
              {maxSpan} {unit}
            </text>
          )}

          {/* Base reference track */}
          <rect
            x={barX}
            y="30"
            width={barW}
            height="42"
            rx="8"
            fill="#E2E8F0"
            className="dark:fill-[#242B37]"
          />

          {/* First bar */}
          <rect x={barX} y="30" width={w1} height="42" rx="6" fill={accentColor} fillOpacity="0.88" />
          {w1 > 34 && (
            <text
              x={barX + w1 / 2}
              y="55"
              textAnchor="middle"
              className="fill-white font-mono text-xs font-bold"
            >
              {firstNum}/{config.firstDen}
            </text>
          )}

          {/* Second bar laid end-to-end */}
          {secondNum > 0 && (
            <g>
              <rect
                x={barX + w1}
                y="30"
                width={w2}
                height="42"
                rx="6"
                fill="#0D9488"
                fillOpacity="0.88"
              />
              {w2 > 34 && (
                <text
                  x={barX + w1 + w2 / 2}
                  y="55"
                  textAnchor="middle"
                  className="fill-white font-mono text-xs font-bold"
                >
                  {secondNum}/{secondDen}
                </text>
              )}
            </g>
          )}

          {/* Subdivision ruler bar directly underneath */}
          <rect
            x={barX}
            y="90"
            width={barW}
            height="34"
            rx="6"
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth="1.4"
            className="dark:fill-[#161B22]"
          />

          {Array.from({ length: totalCells }, (_, i) => {
            const cellW = barW / totalCells;
            const x = barX + i * cellW;
            const isInsideFirst = i + 0.001 < grid.firstParts;
            const isInsideSecond =
              secondNum > 0 && !isInsideFirst && i + 0.001 < grid.totalParts;
            return (
              <rect
                key={i}
                x={x}
                y="90"
                width={cellW}
                height="34"
                fill={
                  isInsideFirst
                    ? accentColor
                    : isInsideSecond
                      ? '#0D9488'
                      : 'transparent'
                }
                fillOpacity={isInsideFirst || isInsideSecond ? 0.25 : 0}
                stroke="#94A3B8"
                strokeWidth="1"
              />
            );
          })}

          {/* Vertical alignment guides from bar boundaries down into subdivision grid */}
          <line
            x1={barX + w1}
            y1="26"
            x2={barX + w1}
            y2="132"
            stroke={grid.firstExact ? '#059669' : '#D97706'}
            strokeWidth="2"
            strokeDasharray="3 3"
          />
          {secondNum > 0 && (
            <line
              x1={barX + w1 + w2}
              y1="26"
              x2={barX + w1 + w2}
              y2="132"
              stroke={grid.bothAlign ? '#059669' : '#D97706'}
              strokeWidth="2"
              strokeDasharray="3 3"
            />
          )}

          {/* Readout caption */}
          <text
            x="260"
            y="156"
            textAnchor="middle"
            className="fill-zinc-700 font-mono text-[11px] font-semibold dark:fill-zinc-300"
          >
            {secondNum > 0
              ? grid.bothAlign
                ? `${Math.round(grid.firstParts)}/${subdivision} + ${Math.round(grid.secondParts)}/${subdivision} = ${Math.round(grid.totalParts)}/${subdivision} ${unit}`
                : `${grid.firstParts}/${subdivision} + ${grid.secondParts}/${subdivision} — try a grid where both boundaries land on tick marks`
              : grid.firstExact
                ? `${firstNum}/${config.firstDen} = ${Math.round(grid.firstParts)}/${subdivision}`
                : `${firstNum}/${config.firstDen} ≈ ${grid.firstParts}/${subdivision} (lands between ticks)`}
          </text>
        </svg>
      </div>

      {/* Subdivision Selector Controls */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
          <span className="font-semibold">Subdivide each whole into:</span>
          <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
            {subdivision} equal parts (1/{subdivision}s)
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-label="Decrease subdivisions"
            onClick={() => setSubdivision((s) => Math.max(2, s - 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>

          {quickDenominators.map((d) => (
            <button
              key={d}
              type="button"
              data-testid={`subdiv-${d}`}
              onClick={() => setSubdivision(d)}
              style={subdivision === d ? { backgroundColor: accentColor, borderColor: accentColor } : undefined}
              className={`min-w-[34px] rounded-lg border px-2 py-1 font-mono text-xs font-semibold transition-colors ${
                subdivision === d
                  ? 'text-white'
                  : 'border-[#D8D6CE] bg-[#FAF9F6] text-zinc-700 hover:bg-zinc-100 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              {d}
            </button>
          ))}

          <button
            type="button"
            aria-label="Increase subdivisions"
            onClick={() => setSubdivision((s) => Math.min(24, s + 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#D8D6CE] bg-[#FAF9F6] text-zinc-800 dark:border-[#323B4B] dark:bg-[#0E1117] dark:text-zinc-100"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {config.allowNumeratorEdit && (
          <div className="mt-3 flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="font-semibold">Adjust numerator:</span>
            <button
              type="button"
              aria-label="Decrease numerator"
              onClick={() => setFirstNum((n) => Math.max(1, n - 1))}
              className="rounded-lg border border-[#D8D6CE] px-2 py-1 dark:border-[#323B4B]"
            >
              −
            </button>
            <span className="font-mono font-bold text-zinc-900 dark:text-zinc-100">
              {firstNum}/{config.firstDen}
            </span>
            <button
              type="button"
              aria-label="Increase numerator"
              onClick={() => setFirstNum((n) => Math.min(config.firstDen * 2, n + 1))}
              className="rounded-lg border border-[#D8D6CE] px-2 py-1 dark:border-[#323B4B]"
            >
              +
            </button>
          </div>
        )}
      </div>

      {config.promptHint && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}
    </div>
  );
};
