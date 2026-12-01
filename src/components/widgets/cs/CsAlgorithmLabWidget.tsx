import React, { useMemo, useState } from 'react';
import type { CsAlgorithmLabConfig } from '../../../types/curriculum';
import {
  complexityEstimate,
  measureInsertionSort,
  measureMergeSort,
  measureSelectionSort,
} from '../../../engine/csSimulations';

interface Props {
  config: CsAlgorithmLabConfig;
  accentColor: string;
}

const INPUT_PRESETS: Record<string, { label: string; arr: number[] }> = {
  random: { label: 'Mixed', arr: [34, 12, 49, 8, 27, 19, 41, 5, 22, 14] },
  sorted: { label: 'Already Sorted', arr: [5, 8, 12, 14, 19, 22, 27, 34, 41, 49] },
  reversed: { label: 'Reversed (Worst)', arr: [49, 41, 34, 27, 22, 19, 14, 12, 8, 5] },
  duplicates: { label: 'Repeated Values', arr: [12, 5, 12, 5, 19, 5, 12, 19, 5, 12] },
};

export const CsAlgorithmLabWidget: React.FC<Props> = ({ config, accentColor }) => {
  const [n, setN] = useState<number>(config.initialN ?? 64);
  const [presetKey, setPresetKey] = useState<string>('random');

  const activeArr =
    presetKey === 'random' && config.initialArray
      ? config.initialArray
      : INPUT_PRESETS[presetKey].arr;

  const sortStats = useMemo(
    () => ({
      selection: measureSelectionSort(activeArr),
      insertion: measureInsertionSort(activeArr),
      merge: measureMergeSort(activeArr),
    }),
    [activeArr]
  );

  const growth = useMemo(() => complexityEstimate(n), [n]);

  if (config.mode === 'sort-compare') {
    const rows = [
      { name: 'Selection Sort', bigO: 'O(n²)', mem: 'O(1)', data: sortStats.selection },
      { name: 'Insertion Sort', bigO: 'O(n) to O(n²)', mem: 'O(1)', data: sortStats.insertion },
      { name: 'Merge Sort', bigO: 'O(n log n)', mem: 'O(n)', data: sortStats.merge },
    ];
    const maxOps = Math.max(
      1,
      ...rows.map((r) => r.data.comparisons + r.data.moves)
    );

    return (
      <section
        data-testid="cs-sort-compare-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="text-xs font-semibold" style={{ color: accentColor }}>
          Sorting Cost Instrument · Comparisons, Moves &amp; Memory
        </div>
        <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
          Compare How Algorithms React to Different Input Shapes
        </h3>
        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {Object.entries(INPUT_PRESETS).map(([k, p]) => (
            <button
              key={k}
              type="button"
              onClick={() => setPresetKey(k)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                presetKey === k
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="mt-3 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 font-mono text-xs text-zinc-700 dark:border-[#242B37] dark:bg-[#0E1117] dark:text-zinc-300">
          Input ({activeArr.length} items): [{activeArr.join(', ')}]
        </div>

        <div className="mt-4 space-y-2.5">
          {rows.map((row) => {
            const total = row.data.comparisons + row.data.moves;
            const pct = Math.round((total / maxOps) * 100);
            return (
              <div
                key={row.name}
                className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">
                    {row.name}{' '}
                    <span className="font-mono font-normal text-zinc-500">({row.bigO})</span>
                  </span>
                  <span className="font-mono tabular-nums text-zinc-700 dark:text-zinc-300">
                    {row.data.comparisons} compares · {row.data.moves} moves · {row.data.extraMemorySlots} extra slots ({row.mem})
                  </span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E6E4DD] dark:bg-[#242B37]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: accentColor }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    );
  }

  // Complexity / Search / Space Scaling Lab
  const bars = [
    { label: 'O(1) Direct lookup (dict/index)', ops: growth.o1 },
    { label: 'O(log n) Binary search', ops: growth.ologn },
    { label: 'O(n) Linear scan', ops: growth.on },
    { label: 'O(n log n) Merge sort', ops: growth.onlogn },
    { label: 'O(n²) Nested loops / Selection sort', ops: growth.on2 },
  ];

  return (
    <section
      data-testid="cs-complexity-lab-widget"
      className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold" style={{ color: accentColor }}>
            Scaling &amp; Complexity Observatory
          </div>
          <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
            Watch Operation Counts Explode as Input Size n Grows
          </h3>
        </div>
        <div className="font-mono text-sm font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
          n = {n.toLocaleString()}
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {[16, 64, 256, 1024, 10000].map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => setN(val)}
            className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold ${
              n === val
                ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
            }`}
          >
            n = {val.toLocaleString()}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-2.5">
        {bars.map((b) => {
          const logWidth = Math.min(100, Math.max(4, Math.round((Math.log10(b.ops + 1) / Math.log10(growth.on2 + 1)) * 100)));
          return (
            <div
              key={b.label}
              className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2.5 dark:border-[#242B37] dark:bg-[#0E1117]"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-zinc-800 dark:text-zinc-200">{b.label}</span>
                <span className="font-mono font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
                  ~{b.ops.toLocaleString()} ops
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E6E4DD] dark:bg-[#242B37]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${logWidth}%`, backgroundColor: accentColor }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-[11.5px] text-zinc-500 dark:text-zinc-400">
        Bars use a logarithmic visual scale so O(log n) remains visible beside O(n²). At n ={' '}
        {n.toLocaleString()}, O(n²) does{' '}
        <strong className="font-mono text-zinc-800 dark:text-zinc-200">
          {Math.round(growth.on2 / growth.ologn).toLocaleString()}×
        </strong>{' '}
        more work than O(log n).
      </p>
    </section>
  );
};
