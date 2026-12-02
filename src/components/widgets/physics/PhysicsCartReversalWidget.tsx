import React, { useEffect, useState } from 'react';
import { PhysicsCartReversalConfig } from '../../../types/curriculum';
import {
  evaluateReversingCart,
  sampleReversingCartCurve,
} from '../../../engine/physicsCourseSimulations';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Compass,
  Sliders,
} from 'lucide-react';

interface Props {
  config: PhysicsCartReversalConfig;
}

type GraphSketchChoice = 'down-linear' | 'stops-flat' | 'instant-flip';

export const PhysicsCartReversalWidget: React.FC<Props> = ({ config }) => {
  const massKg = config.massKg ?? 2;
  const v0Ms = config.initialVelocityMs ?? 3;
  const leftForceN = config.leftForceN ?? 2;

  const [activeTab, setActiveTab] = useState<'reversal-lab' | 'early-release'>(
    config.initialTab ?? 'reversal-lab'
  );

  // Tab 1: Model Lesson Prediction -> Pause at t=3.0s -> Inspect -> Resume
  const [graphPrediction, setGraphPrediction] = useState<GraphSketchChoice | null>(null);
  const [predictedTurnTimeS, setPredictedTurnTimeS] = useState<number>(3);
  const [predictionLocked, setPredictionLocked] = useState<boolean>(false);

  const [t, setT] = useState<number>(0);
  const [running, setRunning] = useState<boolean>(false);
  const [pausedAtTurn, setPausedAtTurn] = useState<boolean>(false);
  const [pauseAnswer, setPauseAnswer] = useState<'left' | 'stay' | 'right' | null>(null);
  const [inspectedEvidence, setInspectedEvidence] = useState<boolean>(false);
  const [frictionOn, setFrictionOn] = useState<boolean>(false);

  // Tab 2: Transfer Challenge — release force BEFORE the cart stops
  const [releaseTimeS, setReleaseTimeS] = useState<number>(config.defaultReleaseTimeS ?? 1.5);
  const [transferPrediction, setTransferPrediction] = useState<'constant-right' | 'still-stops' | 'reverses-left' | null>(null);
  const [tTransfer, setTTransfer] = useState<number>(0);
  const [runningTransfer, setRunningTransfer] = useState<boolean>(false);

  const maxTimeS = 6;
  const mu = frictionOn ? 0.08 : 0;

  // Animation loop for Tab 1 (auto-pauses cleanly at t = 3.0 s when frictionless)
  useEffect(() => {
    if (!running || activeTab !== 'reversal-lab') return;
    const timer = window.setInterval(() => {
      setT((prev) => {
        const next = Number((prev + 0.1).toFixed(2));
        if (!frictionOn && prev < 3.0 && next >= 3.0 && !inspectedEvidence) {
          setRunning(false);
          setPausedAtTurn(true);
          return 3.0;
        }
        if (next >= maxTimeS) {
          setRunning(false);
          return maxTimeS;
        }
        return next;
      });
    }, 65);
    return () => window.clearInterval(timer);
  }, [running, activeTab, frictionOn, inspectedEvidence]);

  // Animation loop for Tab 2 (Early Release Transfer Challenge)
  useEffect(() => {
    if (!runningTransfer || activeTab !== 'early-release') return;
    const timer = window.setInterval(() => {
      setTTransfer((prev) => {
        const next = Number((prev + 0.1).toFixed(2));
        if (next >= maxTimeS) {
          setRunningTransfer(false);
          return maxTimeS;
        }
        return next;
      });
    }, 65);
    return () => window.clearInterval(timer);
  }, [runningTransfer, activeTab]);

  const activeParams =
    activeTab === 'reversal-lab'
      ? { massKg, v0Ms, leftForceN, releaseTimeS: null, frictionCoeffMu: mu }
      : { massKg, v0Ms, leftForceN, releaseTimeS, frictionCoeffMu: 0 };

  const curTime = activeTab === 'reversal-lab' ? t : tTransfer;
  const state = evaluateReversingCart(activeParams, curTime);
  const curve = sampleReversingCartCurve(activeParams, maxTimeS, 0.2);

  // Map cart x (-2..+10 m) to SVG pixel x (40..360)
  const xMin = -2;
  const xMax = 10;
  const cartSvgX = Math.max(36, Math.min(364, 40 + ((state.x - xMin) / (xMax - xMin)) * 320));

  // Map v(t) graph: t in [0..6] -> gx [44..364], v in [-4..+4] -> gy [136..20]
  const mapT = (sec: number) => 44 + (sec / maxTimeS) * 320;
  const mapV = (vel: number) => 78 - (Math.max(-4, Math.min(4, vel)) / 4) * 56;

  const actualPathD = curve
    .filter((pt) => pt.t <= curTime + 0.001)
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${mapT(pt.t).toFixed(1)} ${mapV(pt.v).toFixed(1)}`)
    .join(' ');

  const predictedPathD =
    graphPrediction === 'down-linear'
      ? `M ${mapT(0)} ${mapV(v0Ms)} L ${mapT(predictedTurnTimeS)} ${mapV(0)} L ${mapT(6)} ${mapV(v0Ms - (v0Ms / Math.max(0.5, predictedTurnTimeS)) * 6)}`
      : graphPrediction === 'stops-flat'
        ? `M ${mapT(0)} ${mapV(v0Ms)} L ${mapT(predictedTurnTimeS)} ${mapV(0)} L ${mapT(6)} ${mapV(0)}`
        : graphPrediction === 'instant-flip'
          ? `M ${mapT(0)} ${mapV(v0Ms)} L ${mapT(0.15)} ${mapV(-v0Ms)} L ${mapT(6)} ${mapV(-v0Ms)}`
          : '';

  const handleReset = () => {
    setRunning(false);
    setRunningTransfer(false);
    if (activeTab === 'reversal-lab') {
      setT(0);
      setPausedAtTurn(false);
      setPauseAnswer(null);
      setInspectedEvidence(false);
    } else {
      setTTransfer(0);
    }
  };

  return (
    <div
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-[#28303D] dark:bg-[#161B22]"
      data-testid="phys-cart-reversal"
    >
      {/* Tabs + Reset */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-[#242B37]">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setActiveTab('reversal-lab');
              setRunningTransfer(false);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'reversal-lab'
                ? 'bg-violet-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#212836] dark:text-slate-300 dark:hover:bg-[#2B3445]'
            }`}
            data-testid="tab-cart-reversal"
          >
            1. 2 kg Cart Reversal Lab
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('early-release');
              setRunning(false);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === 'early-release'
                ? 'bg-violet-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#212836] dark:text-slate-300 dark:hover:bg-[#2B3445]'
            }`}
            data-testid="tab-cart-early-release"
          >
            2. Transfer: Release Force Early
          </button>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 dark:bg-[#212836] dark:text-slate-300 dark:hover:bg-[#2B3445]"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      {/* Step A: Prediction Panel before running (Tab 1) */}
      {activeTab === 'reversal-lab' && (
        <div className="mb-4 rounded-xl border border-violet-200 bg-violet-50/70 p-3.5 dark:border-violet-800/50 dark:bg-violet-950/25">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-violet-900 dark:text-violet-200">
              Step 1 · Predict Before Running (2 kg cart, v₀ = +3 m/s right, F = −2 N left)
            </span>
            <span className="font-mono text-[11px] text-violet-700 dark:text-violet-300">
              a = F / m = −2 / 2 = −1.0 m/s²
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            {(
              [
                ['down-linear', 'Straight line sloping down through 0 into negative v'],
                ['stops-flat', 'Slopes down to 0 and stays flat at rest'],
                ['instant-flip', 'Jumps instantly from +3 to −3 m/s'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setGraphPrediction(id);
                  setPredictionLocked(true);
                }}
                className={`rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium transition-colors ${
                  graphPrediction === id
                    ? 'border-violet-600 bg-violet-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#2C3546] dark:bg-[#0E1117] dark:text-slate-300'
                }`}
                data-testid={`predict-graph-${id}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="cart-turn-pred" className="font-medium text-slate-700 dark:text-slate-300">
              Mark when you think the cart reverses (v = 0):
            </label>
            <div className="flex items-center gap-2">
              <input
                id="cart-turn-pred"
                type="range"
                min={1}
                max={6}
                step={0.5}
                value={predictedTurnTimeS}
                onChange={(e) => {
                  setPredictedTurnTimeS(Number(e.target.value));
                  setPredictionLocked(true);
                }}
                className="w-28 accent-violet-600"
                data-testid="predict-turn-slider"
              />
              <span className="font-mono font-bold text-violet-800 dark:text-violet-200" data-testid="predict-turn-val">
                t = {predictedTurnTimeS.toFixed(1)} s
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Transfer Challenge Controls (Tab 2) */}
      {activeTab === 'early-release' && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 dark:border-amber-800/50 dark:bg-amber-950/25">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-amber-950 dark:text-amber-200">
              Transfer Challenge · Switch OFF the −2 N force BEFORE the cart stops!
            </span>
            <span className="font-mono font-semibold text-amber-800 dark:text-amber-300">
              Release at t = {releaseTimeS.toFixed(1)} s (while v = +{(v0Ms - releaseTimeS).toFixed(1)} m/s)
            </span>
          </div>
          <div className="mb-2.5 flex items-center gap-3">
            <label htmlFor="cart-release-time" className="text-xs text-slate-700 dark:text-slate-300">
              Force release time:
            </label>
            <input
              id="cart-release-time"
              type="range"
              min={0.5}
              max={2.5}
              step={0.5}
              value={releaseTimeS}
              onChange={(e) => {
                setReleaseTimeS(Number(e.target.value));
                setTTransfer(0);
                setRunningTransfer(false);
              }}
              className="flex-1 accent-amber-600"
              data-testid="release-time-slider"
            />
          </div>
          <div className="grid gap-1.5 sm:grid-cols-3">
            {(
              [
                ['constant-right', 'Keeps coasting right at constant velocity forever'],
                ['still-stops', 'Still slows down and stops at t = 3 s'],
                ['reverses-left', 'Reverses direction left once released'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTransferPrediction(id)}
                className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-medium ${
                  transferPrediction === id
                    ? 'border-amber-600 bg-amber-600 text-white'
                    : 'border-slate-200 bg-white text-slate-700 dark:border-[#2C3546] dark:bg-[#0E1117] dark:text-slate-300'
                }`}
                data-testid={`transfer-pred-${id}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Live Motion Track + Force/Velocity Arrows SVG */}
      <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-[#2C3546] dark:bg-[#0E1117]">
        <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          <span>LIVE TRACK · {frictionOn && activeTab === 'reversal-lab' ? 'Friction ON (μ = 0.08)' : 'Assumption: Frictionless Track (μ = 0)'}</span>
          <span className="font-mono text-slate-700 dark:text-slate-200" data-testid="cart-live-readout">
            t = {state.t.toFixed(1)} s · x = {state.x.toFixed(2)} m · v = {state.v >= 0 ? '+' : ''}{state.v.toFixed(2)} m/s
          </span>
        </div>
        <svg viewBox="0 0 400 94" className="h-24 w-full" role="img" aria-label="2 kg cart on horizontal track with velocity and force arrows">
          {/* Track rail */}
          <line x1="20" y1="68" x2="380" y2="68" stroke="#64748B" strokeWidth="3" />
          {/* Distance ticks */}
          {[-2, 0, 2, 4, 6, 8, 10].map((mMark) => {
            const tx = 40 + ((mMark - xMin) / (xMax - xMin)) * 320;
            return (
              <g key={mMark}>
                <line x1={tx} y1="68" x2={tx} y2="74" stroke="#94A3B8" strokeWidth="1.5" />
                <text x={tx} y="86" textAnchor="middle" className="fill-slate-500 text-[9px] font-mono">
                  {mMark}m
                </text>
              </g>
            );
          })}
          {/* Cart body */}
          <rect
            x={cartSvgX - 24}
            y="38"
            width="48"
            height="24"
            rx="5"
            fill="#7C3AED"
            stroke="#5B21B6"
            strokeWidth="2"
          />
          <text x={cartSvgX} y="53" textAnchor="middle" className="fill-white text-[10px] font-mono font-bold">
            2 kg
          </text>
          <circle cx={cartSvgX - 14} cy="64" r="4" fill="#1E293B" />
          <circle cx={cartSvgX + 14} cy="64" r="4" fill="#1E293B" />

          {/* Velocity arrow (Emerald, above cart) */}
          {Math.abs(state.v) > 0.05 ? (
            <g>
              <line
                x1={cartSvgX}
                y1="26"
                x2={cartSvgX + state.v * 18}
                y2="26"
                stroke="#10B981"
                strokeWidth="3.5"
              />
              <polygon
                points={
                  state.v > 0
                    ? `${cartSvgX + state.v * 18 + 6},26 ${cartSvgX + state.v * 18 - 2},21 ${cartSvgX + state.v * 18 - 2},31`
                    : `${cartSvgX + state.v * 18 - 6},26 ${cartSvgX + state.v * 18 + 2},21 ${cartSvgX + state.v * 18 + 2},31`
                }
                fill="#10B981"
              />
              <text x={cartSvgX} y="15" textAnchor="middle" className="fill-emerald-600 text-[10px] font-mono font-bold">
                v = {state.v > 0 ? '+' : ''}{state.v.toFixed(1)} m/s
              </text>
            </g>
          ) : (
            <text x={cartSvgX} y="19" textAnchor="middle" className="fill-amber-600 text-[10px] font-mono font-bold">
              v = 0.0 m/s (Instantaneous Stop!)
            </text>
          )}

          {/* Force arrow (Rose, left of cart when active) */}
          {Math.abs(state.netForceN) > 0.05 && (
            <g>
              <line
                x1={cartSvgX - 26}
                y1="50"
                x2={cartSvgX - 26 + state.netForceN * 18}
                y2="50"
                stroke="#F43F5E"
                strokeWidth="3.5"
              />
              <polygon
                points={
                  state.netForceN < 0
                    ? `${cartSvgX - 26 + state.netForceN * 18 - 6},50 ${cartSvgX - 26 + state.netForceN * 18 + 2},45 ${cartSvgX - 26 + state.netForceN * 18 + 2},55`
                    : `${cartSvgX - 26 + state.netForceN * 18 + 6},50 ${cartSvgX - 26 + state.netForceN * 18 - 2},45 ${cartSvgX - 26 + state.netForceN * 18 - 2},55`
                }
                fill="#F43F5E"
              />
              <text
                x={cartSvgX - 62}
                y="41"
                textAnchor="middle"
                className="fill-rose-600 text-[10px] font-mono font-bold"
              >
                F={state.netForceN.toFixed(1)}N
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* Synchronized Velocity vs Time Graph + Equation */}
      <div className="mb-4 grid gap-3 md:grid-cols-[1.35fr_0.85fr]">
        <div className="rounded-xl border border-slate-200 bg-slate-900 p-3 text-white dark:border-[#2C3546]">
          <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            <span>Velocity Graph v(t)</span>
            <span className="font-mono text-emerald-300" data-testid="cart-slope-readout">
              Slope dv/dt = {state.velocitySlopeMs2.toFixed(1)} m/s²
            </span>
          </div>
          <svg viewBox="0 0 390 154" className="h-36 w-full" role="img" aria-label="Velocity versus time graph">
            {/* Axes */}
            <line x1="44" y1="78" x2="368" y2="78" stroke="#64748B" strokeWidth="1.5" />
            <line x1="44" y1="18" x2="44" y2="140" stroke="#64748B" strokeWidth="1.5" />
            {/* Y labels */}
            {[4, 2, 0, -2, -4].map((vTick) => (
              <g key={vTick}>
                <line x1="40" y1={mapV(vTick)} x2="366" y2={mapV(vTick)} stroke="#1E293B" strokeWidth="1" />
                <text x="36" y={mapV(vTick) + 3} textAnchor="end" className="fill-slate-400 text-[9px] font-mono">
                  {vTick > 0 ? `+${vTick}` : vTick}
                </text>
              </g>
            ))}
            {/* X labels */}
            {[0, 1, 2, 3, 4, 5, 6].map((tTick) => (
              <text key={tTick} x={mapT(tTick)} y="150" textAnchor="middle" className="fill-slate-400 text-[9px] font-mono">
                {tTick}s
              </text>
            ))}

            {/* Predicted dashed sketch (Tab 1) */}
            {activeTab === 'reversal-lab' && predictedPathD && (
              <path
                d={predictedPathD}
                fill="none"
                stroke="#F59E0B"
                strokeWidth="2"
                strokeDasharray="5 4"
                opacity="0.85"
              />
            )}

            {/* Release marker (Tab 2) */}
            {activeTab === 'early-release' && (
              <line
                x1={mapT(releaseTimeS)}
                y1="18"
                x2={mapT(releaseTimeS)}
                y2="140"
                stroke="#F59E0B"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            )}

            {/* Actual measured curve */}
            {actualPathD && (
              <path d={actualPathD} fill="none" stroke="#34D399" strokeWidth="3" />
            )}

            {/* Current dot */}
            <circle cx={mapT(curTime)} cy={mapV(state.v)} r="5" fill="#A78BFA" stroke="#FFFFFF" strokeWidth="2" />
          </svg>
        </div>

        {/* Synchronized Live Evidence & Equation Box */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-[#2C3546] dark:bg-[#0E1117]">
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Synchronized Physics Evidence
            </div>
            <div className="flex justify-between font-mono">
              <span className="text-slate-600 dark:text-slate-400">Net Force F:</span>
              <span className="font-bold text-rose-600 dark:text-rose-400" data-testid="cart-force-val">
                {state.netForceN.toFixed(1)} N {state.netForceN < 0 ? '(Left)' : '(Zero)'}
              </span>
            </div>
            <div className="flex justify-between font-mono">
              <span className="text-slate-600 dark:text-slate-400">Accel a = F/m:</span>
              <span className="font-bold text-violet-700 dark:text-violet-300" data-testid="cart-accel-val">
                {state.a.toFixed(1)} m/s²
              </span>
            </div>
            <div className="flex justify-between font-mono">
              <span className="text-slate-600 dark:text-slate-400">Velocity v(t):</span>
              <span className="font-bold text-emerald-700 dark:text-emerald-300" data-testid="cart-vel-val">
                {state.v >= 0 ? '+' : ''}{state.v.toFixed(1)} m/s
              </span>
            </div>
            <div className="mt-2 rounded-lg border border-slate-200 bg-white p-2 font-mono text-[11px] text-slate-800 dark:border-[#2C3546] dark:bg-[#161B22] dark:text-slate-200">
              {activeTab === 'reversal-lab'
                ? 'v(t) = +3 + (−1)·t'
                : curTime <= releaseTimeS
                  ? 'v(t) = +3 + (−1)·t (F ON)'
                  : `v(t) = +${state.v.toFixed(1)} m/s (F OFF)`}
            </div>
          </div>

          {activeTab === 'reversal-lab' && (
            <button
              type="button"
              onClick={() => {
                setFrictionOn((f) => !f);
                setT(0);
                setRunning(false);
                setPausedAtTurn(false);
              }}
              className={`mt-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
                frictionOn
                  ? 'border-amber-400 bg-amber-100 text-amber-950 dark:border-amber-600 dark:bg-amber-950/50 dark:text-amber-200'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-[#2C3546] dark:bg-[#161B22] dark:text-slate-300'
              }`}
              data-testid="toggle-cart-friction"
            >
              <Sliders className="h-3.5 w-3.5" />
              {frictionOn ? 'Assumption Broken: Friction ON (μ=0.08)' : 'Test Assumption: Add Track Friction'}
            </button>
          )}
        </div>
      </div>

      {/* Controls: Run / Pause / Jump to t=3.0s / Scrub */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {activeTab === 'reversal-lab' ? (
          <>
            <button
              type="button"
              onClick={() => {
                if (t >= maxTimeS) setT(0);
                if (pausedAtTurn) {
                  setInspectedEvidence(true);
                  setPausedAtTurn(false);
                }
                setRunning((r) => !r);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-700"
              data-testid="cart-run-btn"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {running ? 'Pause' : pausedAtTurn ? 'Resume Past t = 3.0 s' : t > 0 ? 'Continue' : 'Run Experiment'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setT(3.0);
                setPausedAtTurn(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200"
              data-testid="cart-jump-3s"
            >
              <Compass className="h-3.5 w-3.5" /> Pause at t = 3.0 s (v = 0)
            </button>
            <input
              type="range"
              aria-label="Scrub cart time"
              min={0}
              max={maxTimeS}
              step={0.1}
              value={t}
              onChange={(e) => {
                setRunning(false);
                setT(Number(e.target.value));
              }}
              className="min-w-[120px] flex-1 accent-violet-600"
            />
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => {
                if (tTransfer >= maxTimeS) setTTransfer(0);
                setRunningTransfer((r) => !r);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
              data-testid="transfer-run-btn"
            >
              {runningTransfer ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {runningTransfer ? 'Pause' : 'Run Early-Release Test'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunningTransfer(false);
                setTTransfer(5.0);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-[#2C3546] dark:bg-[#0E1117] dark:text-slate-200"
              data-testid="transfer-jump-5s"
            >
              Inspect t = 5.0 s
            </button>
            <input
              type="range"
              aria-label="Scrub early release time"
              min={0}
              max={maxTimeS}
              step={0.1}
              value={tTransfer}
              onChange={(e) => {
                setRunningTransfer(false);
                setTTransfer(Number(e.target.value));
              }}
              className="min-w-[120px] flex-1 accent-amber-600"
            />
          </>
        )}
      </div>

      {/* Auto-Pause at t = 3.0 s Interactive Inquiry Box */}
      {activeTab === 'reversal-lab' && pausedAtTurn && (
        <div
          className="mb-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs dark:border-amber-700/60 dark:bg-amber-950/35"
          data-testid="cart-pause-prompt"
        >
          <div className="mb-2 font-bold text-amber-950 dark:text-amber-200">
            Paused at t = 3.0 s (v = 0.0 m/s): Which way will it move next, and what tells you?
          </div>
          <div className="grid gap-1.5 sm:grid-cols-3">
            {(
              [
                ['left', 'Moves LEFT — force arrow is still −2 N left & graph slope is −1 m/s²'],
                ['stay', 'Stays at REST forever because velocity reached zero'],
                ['right', 'Continues RIGHT because it started going right'],
              ] as const
            ).map(([ans, lbl]) => (
              <button
                key={ans}
                type="button"
                onClick={() => {
                  setPauseAnswer(ans);
                  if (ans === 'left') setInspectedEvidence(true);
                }}
                className={`rounded-lg border px-2.5 py-2 text-left text-[11px] font-medium ${
                  pauseAnswer === ans
                    ? ans === 'left'
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-rose-500 bg-rose-600 text-white'
                    : 'border-amber-300 bg-white text-slate-800 dark:border-amber-800 dark:bg-[#0E1117] dark:text-slate-200'
                }`}
                data-testid={`pause-choice-${ans}`}
              >
                {lbl}
              </button>
            ))}
          </div>
          {pauseAnswer && (
            <div className="mt-2 flex items-start gap-1.5 text-[11px] font-medium text-slate-800 dark:text-slate-200" data-testid="pause-feedback">
              {pauseAnswer === 'left' ? (
                <>
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    Evidence confirmed! Even though v = 0 for an instant, the red force arrow still pulls −2.0 N left and the v(t) slope stays −1.0 m/s². Click <strong>Resume Past t = 3.0 s</strong> to watch velocity turn negative!
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>
                    Look at the live red force arrow on the cart and the slope of v(t): the −2.0 N leftward force did NOT shut off at v = 0! What must a leftward net force do to a stationary cart?
                  </span>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {/* Diagnostic Summary Footer */}
      <div
        className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 dark:border-[#2C3546] dark:bg-[#0E1117] dark:text-slate-300"
        data-testid="cart-diagnostic"
      >
        {activeTab === 'reversal-lab' ? (
          predictionLocked && t >= 4 ? (
            <span>
              <strong className="text-emerald-700 dark:text-emerald-400">Evidence Check:</strong> From 0–3 s, velocity pointed right (+) while acceleration pointed left (−), so the cart slowed smoothly to 0 at t = 3.0 s, then reversed left. Same constant slope (−1 m/s²) the whole time!
            </span>
          ) : (
            <span>
              <strong>Notice the vectors:</strong> Velocity (green) tells you <em>which way the cart is moving right now</em>. Net force &amp; acceleration (red) tell you <em>which way velocity is changing</em>.
            </span>
          )
        ) : (
          <span>
            <strong className="text-amber-800 dark:text-amber-300">Early-Release Result:</strong> Because the −2 N force shut off at t = {releaseTimeS.toFixed(1)} s while v was still +{(v0Ms - releaseTimeS).toFixed(1)} m/s, net force drops to 0 N, acceleration becomes 0 m/s², and the v(t) graph turns completely flat — the cart coasts right forever without reversing!
          </span>
        )}
      </div>
    </div>
  );
};
