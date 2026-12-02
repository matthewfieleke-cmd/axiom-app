import React, { useMemo, useState } from 'react';
import { RotateCcw, StepForward } from 'lucide-react';
import type { CsGraphTreeConfig } from '../../../types/curriculum';
import {
  runBfsShortestRoute,
  type GraphEdge,
  type GraphNode,
} from '../../../engine/csSimulations';

interface Props {
  config: CsGraphTreeConfig;
  accentColor: string;
}

const NETWORK_NODES: GraphNode[] = [
  { id: 'HQ', label: 'HQ', x: 60, y: 105 },
  { id: 'Ridge', label: 'Ridge', x: 185, y: 42 },
  { id: 'Valley', label: 'Valley', x: 185, y: 168 },
  { id: 'Relay', label: 'Relay', x: 325, y: 42 },
  { id: 'River', label: 'River', x: 325, y: 168 },
  { id: 'Summit', label: 'Summit', x: 455, y: 105 },
];

const NETWORK_EDGES: GraphEdge[] = [
  { from: 'HQ', to: 'Ridge' },
  { from: 'HQ', to: 'Valley' },
  { from: 'Ridge', to: 'Relay' },
  { from: 'Valley', to: 'River' },
  { from: 'Valley', to: 'Relay' },
  { from: 'Relay', to: 'Summit' },
  { from: 'River', to: 'Summit' },
];

interface FolderNode {
  name: string;
  sizeKb?: number;
  children?: FolderNode[];
}

const SAMPLE_TREE: FolderNode = {
  name: 'odyssey_station/',
  children: [
    {
      name: 'logs/',
      children: [
        { name: 'day1.csv', sizeKb: 12 },
        { name: 'day2.csv', sizeKb: 18 },
      ],
    },
    {
      name: 'alerts/',
      children: [{ name: 'frost.txt', sizeKb: 4 }],
    },
    { name: 'README.md', sizeKb: 2 },
  ],
};

function computeFolderTotal(node: FolderNode): number {
  if (node.sizeKb !== undefined) return node.sizeKb;
  return (node.children ?? []).reduce((acc, c) => acc + computeFolderTotal(c), 0);
}

export const CsGraphTreeWidget: React.FC<Props> = ({ config, accentColor }) => {
  const [goalNode, setGoalNode] = useState<string>(config.goalNode ?? 'Summit');
  const [bfsStep, setBfsStep] = useState<number>(1);
  const [selectedFolder, setSelectedFolder] = useState<string>('odyssey_station/');

  const startNode = config.startNode ?? 'HQ';

  const bfsResult = useMemo(
    () => runBfsShortestRoute(NETWORK_NODES, NETWORK_EDGES, startNode, goalNode),
    [startNode, goalNode]
  );

  if (config.mode === 'tree-folders') {
    const findNode = (node: FolderNode, target: string): FolderNode | null => {
      if (node.name === target) return node;
      for (const c of node.children ?? []) {
        const hit = findNode(c, target);
        if (hit) return hit;
      }
      return null;
    };

    const currentNode = findNode(SAMPLE_TREE, selectedFolder) ?? SAMPLE_TREE;
    const totalKb = computeFolderTotal(currentNode);

    const renderBranch = (node: FolderNode, depth: number) => {
      const isSelected = node.name === selectedFolder;
      return (
        <div key={node.name} style={{ marginLeft: depth * 18 }} className="mt-1.5">
          <button
            type="button"
            onClick={() => setSelectedFolder(node.name)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
              isSelected
                ? 'border-teal-600 bg-teal-600 font-bold text-white'
                : 'border-[#DDDAD0] bg-white text-zinc-800 hover:border-zinc-400 dark:border-[#2C3544] dark:bg-[#161B22] dark:text-zinc-200'
            }`}
          >
            <span>{node.children ? '▸' : '•'}</span>
            <span>{node.name}</span>
            {node.sizeKb !== undefined && <span className="opacity-75">({node.sizeKb} KB)</span>}
          </button>
          {node.children?.map((c) => renderBranch(c, depth + 1))}
        </div>
      );
    };

    return (
      <section
        data-testid="cs-tree-widget"
        className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
      >
        <div className="text-xs font-semibold" style={{ color: accentColor }}>
          Tree Hierarchy &amp; Recursive Size Lab
        </div>
        <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
          Every Subtree Follows the Exact Same Rule
        </h3>
        {config.promptHint && (
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
        )}

        <div className="mt-4 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-4 dark:border-[#242B37] dark:bg-[#0E1117]">
          {renderBranch(SAMPLE_TREE, 0)}
          <div className="mt-4 border-t border-[#E6E4DD] pt-3 font-mono text-xs text-zinc-700 dark:border-[#242B37] dark:text-zinc-300">
            total_size(<strong style={{ color: accentColor }}>"{currentNode.name}"</strong>) ={' '}
            <strong>{totalKb} KB</strong>{' '}
            {currentNode.children
              ? '(recursive case: sum of child sizes)'
              : '(base case: single file size)'}
          </div>
        </div>
      </section>
    );
  }

  // Graph BFS Shortest-Route Lab
  const activeTrace =
    bfsResult.steps[Math.min(Math.max(bfsStep - 1, 0), bfsResult.steps.length - 1)];
  const visitedSet = new Set(activeTrace?.visited ?? [startNode]);
  const isDone = bfsStep >= bfsResult.steps.length;

  const isEdgeOnPath = (a: string, b: string) => {
    if (!isDone || !bfsResult.found) return false;
    for (let i = 0; i < bfsResult.path.length - 1; i++) {
      const u = bfsResult.path[i];
      const v = bfsResult.path[i + 1];
      if ((u === a && v === b) || (u === b && v === a)) return true;
    }
    return false;
  };

  return (
    <section
      data-testid="cs-graph-bfs-widget"
      className="rounded-2xl border border-[#E6E4DD] bg-white p-5 dark:border-[#28303D] dark:bg-[#161B22]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-semibold" style={{ color: accentColor }}>
            Network Route Finder · Queue-Powered BFS
          </div>
          <h3 className="font-display text-base font-bold text-zinc-900 dark:text-zinc-50">
            Find the Fewest-Hop Route from {startNode} to {goalNode}
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          {(['Relay', 'River', 'Summit'] as const).map((target) => (
            <button
              key={target}
              type="button"
              onClick={() => {
                setGoalNode(target);
                setBfsStep(1);
              }}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                goalNode === target
                  ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                  : 'border-[#DDDAD0] bg-[#FAF9F6] text-zinc-700 dark:border-[#2C3544] dark:bg-[#0E1117] dark:text-zinc-300'
              }`}
            >
              Goal: {target}
            </button>
          ))}
        </div>
      </div>

      {config.promptHint && (
        <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">{config.promptHint}</p>
      )}

      <div className="mt-4 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-3 dark:border-[#242B37] dark:bg-[#0E1117]">
        <svg viewBox="0 0 520 210" className="h-44 w-full" role="img" aria-label="Station network graph">
          {NETWORK_EDGES.map((e, i) => {
            const u = NETWORK_NODES.find((n) => n.id === e.from)!;
            const v = NETWORK_NODES.find((n) => n.id === e.to)!;
            const onPath = isEdgeOnPath(u.id, v.id);
            return (
              <line
                key={i}
                x1={u.x}
                y1={u.y}
                x2={v.x}
                y2={v.y}
                stroke={onPath ? accentColor : '#94A3B8'}
                strokeWidth={onPath ? 4 : 2}
                strokeOpacity={onPath ? 1 : 0.65}
              />
            );
          })}
          {NETWORK_NODES.map((n) => {
            const isCurrent = activeTrace?.current === n.id;
            const isVisited = visitedSet.has(n.id);
            const isGoal = n.id === goalNode;
            return (
              <g key={n.id}>
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={24}
                  fill={isCurrent ? accentColor : isVisited ? '#CCFBF1' : '#FFFFFF'}
                  stroke={isGoal ? '#059669' : isCurrent ? accentColor : '#64748B'}
                  strokeWidth={isGoal || isCurrent ? 3 : 1.75}
                />
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  className="font-mono text-[11px] font-bold"
                  fill={isCurrent ? '#FFFFFF' : '#0F172A'}
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E4DD] pt-2.5 text-xs dark:border-[#242B37]">
          <div className="font-mono text-zinc-700 dark:text-zinc-300">
            queue: [{activeTrace?.queue.join(', ') ?? ''}]
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setBfsStep(1)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D8D6CE] bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:border-[#323B4B] dark:bg-[#161B22] dark:text-zinc-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              type="button"
              data-testid="bfs-step-btn"
              disabled={isDone}
              onClick={() => setBfsStep((s) => Math.min(s + 1, bfsResult.steps.length))}
              style={!isDone ? { backgroundColor: accentColor } : undefined}
              className="inline-flex items-center gap-1 rounded-lg bg-zinc-300 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-45 dark:bg-zinc-700"
            >
              <StepForward className="h-3.5 w-3.5" />
              Next Wave ({bfsStep}/{bfsResult.steps.length})
            </button>
          </div>
        </div>

        <p className="mt-2 text-xs text-zinc-700 dark:text-zinc-300">
          {activeTrace?.note}{' '}
          {isDone && bfsResult.found && (
            <strong className="font-mono">
              Route: {bfsResult.path.join(' → ')}
            </strong>
          )}
        </p>
      </div>
    </section>
  );
};
