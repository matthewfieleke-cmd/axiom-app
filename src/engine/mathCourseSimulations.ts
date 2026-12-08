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

/** 2D unit-square area model for multiplying two fractions: (rowNum/rowDen) of (colNum/colDen) */
export interface FractionMultiplyGridState {
  rowNum: number;
  rowDen: number;
  colNum: number;
  colDen: number;
  totalCells: number;
  colShadedCells: number;
  overlapCells: number;
  simplified: { num: number; den: number };
  isAlreadySimplified: boolean;
  decimalProduct: number;
  percentOfWhole: number;
  smallerThanStart: boolean;
}

export function analyzeFractionMultiplyGrid(
  rowNumInput: number,
  rowDenInput: number,
  colNumInput: number,
  colDenInput: number
): FractionMultiplyGridState {
  const rowDen = Math.max(2, Math.min(6, Math.round(rowDenInput)));
  const colDen = Math.max(2, Math.min(6, Math.round(colDenInput)));
  const rowNum = Math.max(1, Math.min(rowDen, Math.round(rowNumInput)));
  const colNum = Math.max(1, Math.min(colDen, Math.round(colNumInput)));

  const totalCells = rowDen * colDen;
  const colShadedCells = colNum * rowDen;
  const overlapCells = rowNum * colNum;
  const simplified = simplifyFraction(overlapCells, totalCells);
  const decimalProduct = overlapCells / totalCells;

  return {
    rowNum,
    rowDen,
    colNum,
    colDen,
    totalCells,
    colShadedCells,
    overlapCells,
    simplified,
    isAlreadySimplified: simplified.num === overlapCells && simplified.den === totalCells,
    decimalProduct,
    percentOfWhole: Math.round(decimalProduct * 1000) / 10,
    smallerThanStart: rowNum < rowDen,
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

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
};

function toSuperscriptInt(exp: number): string {
  return String(exp)
    .split('')
    .map((ch) => SUPERSCRIPT_DIGITS[ch] ?? ch)
    .join('');
}

export function getPrimeFactorization(n: number): { prime: number; exponent: number }[] {
  let rem = Math.max(1, Math.min(10_000, Math.round(n)));
  if (rem < 2) return [];
  const factors: { prime: number; exponent: number }[] = [];
  for (let p = 2; p * p <= rem; p++) {
    if (rem % p === 0) {
      let exponent = 0;
      while (rem % p === 0) {
        rem = Math.floor(rem / p);
        exponent++;
      }
      factors.push({ prime: p, exponent });
    }
  }
  if (rem > 1) {
    factors.push({ prime: rem, exponent: 1 });
  }
  return factors;
}

export function formatPrimeFactorization(n: number): string {
  const factors = getPrimeFactorization(n);
  if (factors.length === 0) return '1';
  return factors
    .map(({ prime, exponent }) =>
      exponent > 1 ? `${prime}${toSuperscriptInt(exponent)}` : `${prime}`
    )
    .join(' × ');
}

export interface FactorRectangleGridSpec {
  rows: number;
  cols: number;
  tileCount: number;
  maxGridWidthPx: number;
  gapPx: number;
  radiusPx: number;
}

/**
 * Computes exact non-wrapping CSS grid geometry for any `rows × cols` factor rectangle
 * so single-row prime strips (e.g. `1 × 19`, `1 × 31`) and wide factor pairs (`1 × 18`, `1 × 36`)
 * always remain in their exact `rows × cols` shape without ever wrapping onto extra lines.
 */
export function computeFactorRectangleGridSpec(
  rows: number,
  cols: number
): FactorRectangleGridSpec {
  const safeRows = Math.max(1, Math.round(rows));
  const safeCols = Math.max(1, Math.round(cols));
  const tileCount = safeRows * safeCols;

  let pitchPx = 24;
  let gapPx = 4;
  let radiusPx = 4;

  if (safeCols >= 25) {
    pitchPx = 13;
    gapPx = 1.5;
    radiusPx = 2;
  } else if (safeCols >= 19) {
    pitchPx = 15.5;
    gapPx = 2;
    radiusPx = 2.5;
  } else if (safeCols >= 13) {
    pitchPx = 17.5;
    gapPx = 2.5;
    radiusPx = 3;
  } else if (safeCols >= 9) {
    pitchPx = 21;
    gapPx = 3.5;
    radiusPx = 3.5;
  }

  const maxGridWidthPx = Math.round(safeCols * pitchPx - gapPx);

  return {
    rows: safeRows,
    cols: safeCols,
    tileCount,
    maxGridWidthPx,
    gapPx,
    radiusPx,
  };
}

/** Pythagorean right triangle computation */
export function computePythagorean(a: number, b: number) {
  const a2 = Number((a * a).toFixed(2));
  const b2 = Number((b * b).toFixed(2));
  const c2 = Number((a2 + b2).toFixed(2));
  const c = Number(Math.sqrt(c2).toFixed(3));
  return { a, b, a2, b2, c2, c };
}

/** Quadratic vertex form y = a(x - h)^2 + k converted to standard form ax^2 + bx + c + roots */
export interface QuadraticState {
  a: number;
  h: number;
  k: number;
  b: number;
  c: number;
  discriminant: number;
  rootCount: 0 | 1 | 2;
  realRoots: number[];
  complexRootText?: string;
}

export function analyzeQuadraticVertexForm(a: number, h: number, k: number): QuadraticState {
  const safeA = Math.abs(a) < 1e-6 ? 1 : a;
  // a(x - h)^2 + k = a x^2 - 2ah x + (a h^2 + k)
  const b = Number((-2 * safeA * h).toFixed(4));
  const c = Number((safeA * h * h + k).toFixed(4));
  const discriminant = Number((b * b - 4 * safeA * c).toFixed(4));

  if (Math.abs(discriminant) < 1e-6) {
    return {
      a: safeA,
      h,
      k,
      b,
      c,
      discriminant: 0,
      rootCount: 1,
      realRoots: [Number(h.toFixed(3))],
    };
  }

  if (discriminant > 0) {
    const offset = Math.sqrt(discriminant) / (2 * Math.abs(safeA));
    const r1 = Number((h - offset).toFixed(3));
    const r2 = Number((h + offset).toFixed(3));
    return {
      a: safeA,
      h,
      k,
      b,
      c,
      discriminant,
      rootCount: 2,
      realRoots: [r1, r2],
    };
  }

  const imag = Number((Math.sqrt(Math.abs(discriminant)) / (2 * Math.abs(safeA))).toFixed(3));
  const realPart = Number(h.toFixed(3));
  return {
    a: safeA,
    h,
    k,
    b,
    c,
    discriminant,
    rootCount: 0,
    realRoots: [],
    complexRootText: `${realPart} ± ${imag}i`,
  };
}

/** Unit circle & Law of Cosines computations */
export interface UnitCircleState {
  angleDeg: number;
  angleRad: number;
  cos: number;
  sin: number;
  tan: number | null;
  pythagoreanSum: number;
  quadrant: 1 | 2 | 3 | 4;
}

export function computeUnitCircleState(angleDeg: number): UnitCircleState {
  const normDeg = ((angleDeg % 360) + 360) % 360;
  const angleRad = (normDeg * Math.PI) / 180;
  const cos = Number(Math.cos(angleRad).toFixed(4));
  const sin = Number(Math.sin(angleRad).toFixed(4));
  const tan = Math.abs(cos) < 1e-4 ? null : Number((sin / cos).toFixed(4));
  const quadrant: 1 | 2 | 3 | 4 =
    normDeg < 90 ? 1 : normDeg < 180 ? 2 : normDeg < 270 ? 3 : 4;

  return {
    angleDeg: normDeg,
    angleRad: Number(angleRad.toFixed(4)),
    cos,
    sin,
    tan,
    pythagoreanSum: Number((cos * cos + sin * sin).toFixed(4)),
    quadrant,
  };
}

export function solveLawOfCosinesTriangle(a: number, b: number, angleCDeg: number) {
  const radC = (angleCDeg * Math.PI) / 180;
  const cSq = a * a + b * b - 2 * a * b * Math.cos(radC);
  const c = Math.sqrt(Math.max(1e-6, cSq));
  const sinC = Math.sin(radC);
  const area = 0.5 * a * b * sinC;
  const ratioSinOverSide = sinC / c;
  return {
    a,
    b,
    angleCDeg,
    c: Number(c.toFixed(3)),
    area: Number(area.toFixed(3)),
    sineLawRatio: Number(ratioSinOverSide.toFixed(4)),
  };
}

/** Calculus curve evaluation, exact derivatives, exact antiderivatives, and Riemann sums */
export type CalcCurveId = 'quadratic' | 'cubic' | 'sine' | 'exp';

export function evalCalcCurve(curve: CalcCurveId, x: number): number {
  switch (curve) {
    case 'quadratic':
      return 0.5 * x * x + 0.5;
    case 'cubic':
      return 0.25 * x * x * x - 0.75 * x + 1.5;
    case 'sine':
      return Math.sin(x) + 1.5;
    case 'exp':
      return Math.exp(0.45 * x);
  }
}

export function evalCalcDerivative(curve: CalcCurveId, x: number): number {
  switch (curve) {
    case 'quadratic':
      return x;
    case 'cubic':
      return 0.75 * x * x - 0.75;
    case 'sine':
      return Math.cos(x);
    case 'exp':
      return 0.45 * Math.exp(0.45 * x);
  }
}

export function evalCalcAntiderivative(curve: CalcCurveId, x: number): number {
  switch (curve) {
    case 'quadratic':
      return (x * x * x) / 6 + 0.5 * x;
    case 'cubic':
      return (x * x * x * x) / 16 - 0.375 * x * x + 1.5 * x;
    case 'sine':
      return -Math.cos(x) + 1.5 * x;
    case 'exp':
      return Math.exp(0.45 * x) / 0.45;
  }
}

export interface RiemannSumResult {
  rectangles: number;
  method: 'left' | 'midpoint' | 'right';
  dx: number;
  riemannSum: number;
  exactIntegral: number;
  absError: number;
}

export function computeRiemannSum(
  curve: CalcCurveId,
  a: number,
  b: number,
  rectangles: number,
  method: 'left' | 'midpoint' | 'right'
): RiemannSumResult {
  const n = Math.max(1, Math.min(200, Math.round(rectangles)));
  const dx = (b - a) / n;
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const sampleX =
      method === 'left'
        ? a + i * dx
        : method === 'right'
          ? a + (i + 1) * dx
          : a + (i + 0.5) * dx;
    sum += evalCalcCurve(curve, sampleX) * dx;
  }
  const exact = evalCalcAntiderivative(curve, b) - evalCalcAntiderivative(curve, a);
  return {
    rectangles: n,
    method,
    dx: Number(dx.toFixed(4)),
    riemannSum: Number(sum.toFixed(4)),
    exactIntegral: Number(exact.toFixed(4)),
    absError: Number(Math.abs(sum - exact).toFixed(4)),
  };
}

/** 2D Vectors, 2x2 Matrix Transformations, Cramer's Rule, and Bayes' Theorem */
export function computeVector2DMetrics(ux: number, uy: number, vx: number, vy: number) {
  const magU = Math.hypot(ux, uy);
  const magV = Math.hypot(vx, vy);
  const dot = ux * vx + uy * vy;
  const denom = magU * magV;
  const cosTheta = denom > 1e-9 ? Math.max(-1, Math.min(1, dot / denom)) : 1;
  const angleDeg = (Math.acos(cosTheta) * 180) / Math.PI;
  return {
    sumX: Number((ux + vx).toFixed(2)),
    sumY: Number((uy + vy).toFixed(2)),
    magU: Number(magU.toFixed(3)),
    magV: Number(magV.toFixed(3)),
    dot: Number(dot.toFixed(3)),
    angleDeg: Number(angleDeg.toFixed(1)),
  };
}

export function analyzeMatrix2x2(a: number, b: number, c: number, d: number) {
  const det = Number((a * d - b * c).toFixed(4));
  const areaScale = Number(Math.abs(det).toFixed(4));
  const orientation: 'preserved' | 'flipped' | 'collapsed' =
    Math.abs(det) < 1e-6 ? 'collapsed' : det > 0 ? 'preserved' : 'flipped';
  return {
    det,
    areaScale,
    orientation,
    iHat: [a, c] as [number, number],
    jHat: [b, d] as [number, number],
  };
}

export function solveLinearSystem2x2(
  a1: number,
  b1: number,
  c1: number,
  a2: number,
  b2: number,
  c2: number
): { status: 'unique' | 'parallel' | 'coincident'; x?: number; y?: number; det: number } {
  const det = Number((a1 * b2 - a2 * b1).toFixed(6));
  const detX = c1 * b2 - c2 * b1;
  const detY = a1 * c2 - a2 * c1;
  if (Math.abs(det) > 1e-6) {
    return {
      status: 'unique',
      x: Number((detX / det).toFixed(3)),
      y: Number((detY / det).toFixed(3)),
      det,
    };
  }
  if (Math.abs(detX) < 1e-6 && Math.abs(detY) < 1e-6) {
    return { status: 'coincident', det: 0 };
  }
  return { status: 'parallel', det: 0 };
}

export interface BayesCohortResult {
  cohortSize: number;
  baseRatePct: number;
  sensitivityPct: number;
  falsePositivePct: number;
  truePositives: number;
  falseNegatives: number;
  falsePositives: number;
  trueNegatives: number;
  posteriorPct: number;
}

export function computeBayesPosterior(
  baseRatePct: number,
  sensitivityPct: number,
  falsePositivePct: number,
  cohortSize = 1000
): BayesCohortResult {
  const pA = Math.max(0.001, Math.min(0.999, baseRatePct / 100));
  const sens = Math.max(0.01, Math.min(0.999, sensitivityPct / 100));
  const fpRate = Math.max(0.001, Math.min(0.99, falsePositivePct / 100));

  const exactPosterior = (pA * sens) / (pA * sens + (1 - pA) * fpRate);
  const sick = Math.round(cohortSize * pA);
  const healthy = cohortSize - sick;
  const truePositives = Math.round(sick * sens);
  const falseNegatives = sick - truePositives;
  const falsePositives = Math.round(healthy * fpRate);
  const trueNegatives = healthy - falsePositives;

  return {
    cohortSize,
    baseRatePct,
    sensitivityPct,
    falsePositivePct,
    truePositives,
    falseNegatives,
    falsePositives,
    trueNegatives,
    posteriorPct: Number((exactPosterior * 100).toFixed(1)),
  };
}
