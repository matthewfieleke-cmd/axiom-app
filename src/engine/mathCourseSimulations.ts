/**
 * Pure simulation engines for Odyssey's 9 interactive Mathematics Course widgets.
 * Decoupled from React so every computation is deterministic and unit-tested.
 */

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  return Math.abs(Math.round(a * b)) / gcd(a, b);
}

export function simplifyFraction(num: number, den: number): { num: number; den: number } {
  if (den === 0) return { num: 0, den: 1 };
  const sign = den < 0 ? -1 : 1;
  const g = gcd(num, den);
  return { num: (sign * num) / g, den: Math.abs(den) / g };
}

/** Fraction strip subdivision analysis (e.g. 1/2 + 1/3 on a grid of N equal parts) */
export interface FractionGridState {
  subdivision: number;
  firstExact: boolean;
  secondExact: boolean;
  bothAlign: boolean;
  firstParts: number;
  secondParts: number;
  totalParts: number;
  exactSum: { num: number; den: number };
  decimalSum: number;
  diffFromWhole: { num: number; den: number; status: 'shortfall' | 'exact' | 'surplus' };
}

export function analyzeFractionSubdivision(
  firstNum: number,
  firstDen: number,
  secondNum: number,
  secondDen: number,
  subdivision: number,
  referenceWhole = 1
): FractionGridState {
  const firstParts = (firstNum * subdivision) / firstDen;
  const secondParts = (secondNum * subdivision) / secondDen;
  const firstExact = Math.abs(firstParts - Math.round(firstParts)) < 1e-9;
  const secondExact = Math.abs(secondParts - Math.round(secondParts)) < 1e-9;

  const exactNum = firstNum * secondDen + secondNum * firstDen;
  const exactDen = firstDen * secondDen;
  const exactSum = simplifyFraction(exactNum, exactDen);
  const decimalSum = exactSum.num / exactSum.den;

  const diffNum = exactSum.num - referenceWhole * exactSum.den;
  const simplifiedDiff = simplifyFraction(Math.abs(diffNum), exactSum.den);
  const status =
    diffNum === 0 ? 'exact' : diffNum < 0 ? 'shortfall' : 'surplus';

  return {
    subdivision,
    firstExact,
    secondExact,
    bothAlign: firstExact && secondExact,
    firstParts: Number(firstParts.toFixed(3)),
    secondParts: Number(secondParts.toFixed(3)),
    totalParts: Number((firstParts + secondParts).toFixed(3)),
    exactSum,
    decimalSum,
    diffFromWhole: {
      num: simplifiedDiff.num,
      den: simplifiedDiff.den,
      status,
    },
  };
}

/** Fixed-perimeter rectangle optimizer (shows area peaks at a square) */
export interface FixedPerimeterState {
  perimeter: number;
  width: number;
  height: number;
  area: number;
  maxArea: number;
  isSquare: boolean;
  efficiencyPct: number;
}

export function computeFixedPerimeterRectangle(
  perimeter: number,
  width: number
): FixedPerimeterState {
  const semi = perimeter / 2;
  const clampedW = Math.max(0.5, Math.min(semi - 0.5, width));
  const height = Number((semi - clampedW).toFixed(2));
  const area = Number((clampedW * height).toFixed(2));
  const maxArea = Number(((semi / 2) * (semi / 2)).toFixed(2));
  const isSquare = Math.abs(clampedW - height) < 1e-6;
  const efficiencyPct = maxArea > 0 ? Math.round((area / maxArea) * 100) : 0;

  return {
    perimeter,
    width: Number(clampedW.toFixed(2)),
    height,
    area,
    maxArea,
    isSquare,
    efficiencyPct,
  };
}

/** Mean, median, range, and IQR statistics for interactive dot plot */
export interface DataSummaryStats {
  sorted: number[];
  mean: number;
  median: number;
  min: number;
  max: number;
  range: number;
  iqr: number;
  meanMinusMedian: number;
}

function computeMedianOfSorted(sorted: number[]): number {
  const n = sorted.length;
  if (n === 0) return 0;
  const mid = Math.floor(n / 2);
  return n % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function computeDataSummary(values: number[]): DataSummaryStats {
  if (values.length === 0) {
    return { sorted: [], mean: 0, median: 0, min: 0, max: 0, range: 0, iqr: 0, meanMinusMedian: 0 };
  }
  const sorted = [...values].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);
  const mean = Number((sum / sorted.length).toFixed(2));
  const median = Number(computeMedianOfSorted(sorted).toFixed(2));
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const range = Number((max - min).toFixed(2));

  const half = Math.floor(sorted.length / 2);
  const lower = sorted.slice(0, half);
  const upper = sorted.length % 2 === 0 ? sorted.slice(half) : sorted.slice(half + 1);
  const q1 = computeMedianOfSorted(lower);
  const q3 = computeMedianOfSorted(upper);
  const iqr = Number((q3 - q1).toFixed(2));

  return {
    sorted,
    mean,
    median,
    min,
    max,
    range,
    iqr,
    meanMinusMedian: Number((mean - median).toFixed(2)),
  };
}

/** Deterministic PRNG (Mulberry32) so spinner experiments can be both lively and unit-testable */
export function runSpinnerTrials(
  winSectors: number,
  totalSectors: number,
  trials: number,
  seed: number
): { wins: number; trials: number; experimentalProb: number; theoreticalProb: number } {
  const safeTotal = Math.max(2, Math.round(totalSectors));
  const safeWin = Math.max(0, Math.min(safeTotal, Math.round(winSectors)));
  const theoreticalProb = safeWin / safeTotal;

  let s = seed >>> 0;
  let wins = 0;
  for (let i = 0; i < trials; i++) {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const rand = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    if (rand < theoreticalProb) wins++;
  }

  return {
    wins,
    trials,
    experimentalProb: trials > 0 ? wins / trials : 0,
    theoreticalProb,
  };
}

/** Big History 1-Meter Earth Timeline (0 mm = 4,540 Ma Earth formation, 1,000 mm = Today) */
export interface EarthStripEvent {
  name: string;
  millionsOfYearsAgo: number;
  positionMm: number;
  distinguishableFromPresentAt1Mm: boolean;
}

export const EARTH_AGE_MYA = 4540;

export function mapEarthHistoryToMeterStrip(millionsOfYearsAgo: number): EarthStripEvent & {
  yearsPerMm: number;
} {
  const yearsPerMm = (EARTH_AGE_MYA * 1_000_000) / 1000; // 4,540,000 years per mm
  const clamped = Math.max(0, Math.min(EARTH_AGE_MYA, millionsOfYearsAgo));
  const positionMm = Number((((EARTH_AGE_MYA - clamped) / EARTH_AGE_MYA) * 1000).toFixed(3));
  const mmFromToday = 1000 - positionMm;

  return {
    name: `${clamped} Ma`,
    millionsOfYearsAgo: clamped,
    positionMm,
    distinguishableFromPresentAt1Mm: mmFromToday >= 1,
    yearsPerMm,
  };
}

/** Factor pair generator for PlaceValue / Prime workshops */
export function getFactorPairs(n: number): [number, number][] {
  const safe = Math.max(1, Math.min(144, Math.round(n)));
  const pairs: [number, number][] = [];
  for (let d = 1; d * d <= safe; d++) {
    if (safe % d === 0) {
      pairs.push([d, safe / d]);
    }
  }
  return pairs;
}

export function isPrimeNumber(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  for (let d = 2; d * d <= n; d++) {
    if (n % d === 0) return false;
  }
  return true;
}

/** Pythagorean right triangle computation */
export function computePythagorean(a: number, b: number) {
  const a2 = Number((a * a).toFixed(2));
  const b2 = Number((b * b).toFixed(2));
  const c2 = Number((a2 + b2).toFixed(2));
  const c = Number(Math.sqrt(c2).toFixed(3));
  return { a, b, a2, b2, c2, c };
}
