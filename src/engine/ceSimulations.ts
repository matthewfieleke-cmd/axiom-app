/**
 * Pure, deterministic simulation engines for Odyssey's 44-lesson Computer Engineering course
 * (Modules 1–4 + Model Lesson CE3.5: "Where did the 4 go?").
 *
 * Every engine is decoupled from React so it can be unit-tested cleanly via node:test.
 */

export type Bit = 0 | 1;

// ============================================================================
// 1. Electricity, Signals & Transistor Switch (Module 1)
// ============================================================================

export interface OhmsMeterReading {
  voltageV: number;
  resistanceOhm: number;
  currentMa: number;
  powerMw: number;
}

export function evaluateOhmsCircuit(voltageV: number, resistanceOhm: number): OhmsMeterReading {
  const safeR = Math.max(1, resistanceOhm);
  const currentA = voltageV / safeR;
  const currentMa = Number((currentA * 1000).toFixed(2));
  const powerMw = Number((voltageV * currentA * 1000).toFixed(2));
  return { voltageV, resistanceOhm: safeR, currentMa, powerMw };
}

export interface DividerReading {
  vSupply: number;
  rTop: number;
  rBottom: number;
  vOut: number;
  currentMa: number;
}

export function evaluateVoltageDivider(
  vSupply: number,
  rTop: number,
  rBottom: number
): DividerReading {
  const safeTop = Math.max(1, rTop);
  const safeBottom = Math.max(1, rBottom);
  const totalR = safeTop + safeBottom;
  const vOut = Number(((vSupply * safeBottom) / totalR).toFixed(3));
  const currentMa = Number(((vSupply / totalR) * 1000).toFixed(2));
  return { vSupply, rTop: safeTop, rBottom: safeBottom, vOut, currentMa };
}

export type LogicVoltageState = 'LOW (0)' | 'FORBIDDEN (Indeterminate)' | 'HIGH (1)';

export interface DigitalThresholdResult {
  measuredVoltageV: number;
  state: LogicVoltageState;
  bit: Bit | null;
  marginNote: string;
}

/**
 * Standard 5V TTL/CMOS-style educational thresholds:
 * LOW <= 0.8V, HIGH >= 2.4V, between 0.8V and 2.4V is the forbidden noise zone.
 */
export function classifyDigitalVoltage(voltageV: number): DigitalThresholdResult {
  const clamped = Number(Math.max(0, Math.min(5, voltageV)).toFixed(2));
  if (clamped <= 0.8) {
    return {
      measuredVoltageV: clamped,
      state: 'LOW (0)',
      bit: 0,
      marginNote: `Safely below 0.8 V LOW ceiling (${(0.8 - clamped).toFixed(2)} V noise margin).`,
    };
  }
  if (clamped >= 2.4) {
    return {
      measuredVoltageV: clamped,
      state: 'HIGH (1)',
      bit: 1,
      marginNote: `Safely above 2.4 V HIGH floor (${(clamped - 2.4).toFixed(2)} V noise margin).`,
    };
  }
  return {
    measuredVoltageV: clamped,
    state: 'FORBIDDEN (Indeterminate)',
    bit: null,
    marginNote:
      'Inside 0.8 V–2.4 V indeterminate band! Real logic gates cannot guarantee a 0 or 1 here.',
  };
}

export interface MosfetSwitchResult {
  topology: 'single-nmos' | 'inverter' | 'nand-series' | 'nor-parallel';
  gateAV: number;
  gateBV: number;
  switchAClosed: boolean;
  switchBClosed: boolean;
  pullDownConducting: boolean;
  vOutV: number;
  outputBit: Bit;
  currentMa: number;
  diagnosticNote: string;
}

export function evaluateMosfetCircuit(
  topology: 'single-nmos' | 'inverter' | 'nand-series' | 'nor-parallel',
  gateAV: number,
  gateBV = 0,
  vSupply = 5,
  rPullUp = 1000,
  vThreshold = 2.0
): MosfetSwitchResult {
  const switchAClosed = gateAV >= vThreshold;
  const switchBClosed = gateBV >= vThreshold;

  let pullDownConducting = false;
  if (topology === 'single-nmos' || topology === 'inverter') {
    pullDownConducting = switchAClosed;
  } else if (topology === 'nand-series') {
    pullDownConducting = switchAClosed && switchBClosed;
  } else if (topology === 'nor-parallel') {
    pullDownConducting = switchAClosed || switchBClosed;
  }

  const vOutV = pullDownConducting ? 0.1 : vSupply;
  const outputBit: Bit = pullDownConducting ? 0 : 1;
  const currentMa = pullDownConducting ? Number((((vSupply - 0.1) / rPullUp) * 1000).toFixed(2)) : 0;

  let diagnosticNote = '';
  if (topology === 'single-nmos' || topology === 'inverter') {
    diagnosticNote = switchAClosed
      ? `Gate A (${gateAV.toFixed(1)} V >= ${vThreshold} V) closes the NMOS channel -> output pulled to GND (0.1 V, logic 0).`
      : `Gate A (${gateAV.toFixed(1)} V < ${vThreshold} V) keeps NMOS open -> pull-up resistor holds output at ${vSupply} V (logic 1).`;
  } else if (topology === 'nand-series') {
    diagnosticNote = pullDownConducting
      ? 'Both series NMOS transistors are closed -> continuous path to GND pulls output LOW (0).'
      : 'At least one series NMOS switch is open -> no path to GND, so pull-up holds output HIGH (1).';
  } else {
    diagnosticNote = pullDownConducting
      ? 'At least one parallel NMOS transistor is closed -> output drains to GND (0).'
      : 'Both parallel NMOS switches are open -> pull-up holds output HIGH (1).';
  }

  return {
    topology,
    gateAV,
    gateBV,
    switchAClosed,
    switchBClosed,
    pullDownConducting,
    vOutV,
    outputBit,
    currentMa,
    diagnosticNote,
  };
}

// ============================================================================
// 2. Bits, Representations & Mystery Gate Detective (Module 2)
// ============================================================================

export interface BitRepresentation {
  bitWidth: 4 | 8;
  bits: Bit[];
  binaryString: string;
  hexString: string;
  unsignedValue: number;
  signedTwosComp: number;
  unsignedMax: number;
}

export function analyzeBitPattern(bits: Bit[]): BitRepresentation {
  const bitWidth: 4 | 8 = bits.length <= 4 ? 4 : 8;
  const normalized: Bit[] = Array.from({ length: bitWidth }, (_, i) => bits[i] ?? 0);
  const unsignedValue = normalized.reduce<number>((acc, b) => acc * 2 + b, 0);
  const unsignedMax = Math.pow(2, bitWidth) - 1;
  const signBit = normalized[0];
  const signedTwosComp =
    signBit === 1 ? unsignedValue - Math.pow(2, bitWidth) : unsignedValue;
  const binaryString = normalized.join('');
  const hexDigits = bitWidth === 4 ? 1 : 2;
  const hexString = `0x${unsignedValue.toString(16).toUpperCase().padStart(hexDigits, '0')}`;

  return {
    bitWidth,
    bits: normalized,
    binaryString,
    hexString,
    unsignedValue,
    signedTwosComp,
    unsignedMax,
  };
}

export function intToBitArray(value: number, width: number): Bit[] {
  const mask = (1 << width) - 1;
  const v = ((Math.floor(value) % (mask + 1)) + (mask + 1)) % (mask + 1);
  const out: Bit[] = [];
  for (let i = width - 1; i >= 0; i--) {
    out.push(((v >> i) & 1) as Bit);
  }
  return out;
}

export type GateKind = 'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR';
export const ALL_MYSTERY_GATES: GateKind[] = ['AND', 'OR', 'XOR', 'NAND', 'NOR'];

export function evaluateGate(gate: GateKind, a: Bit, b: Bit): Bit {
  switch (gate) {
    case 'AND':
      return a === 1 && b === 1 ? 1 : 0;
    case 'OR':
      return a === 1 || b === 1 ? 1 : 0;
    case 'XOR':
      return a !== b ? 1 : 0;
    case 'NAND':
      return a === 1 && b === 1 ? 0 : 1;
    case 'NOR':
      return a === 0 && b === 0 ? 1 : 0;
  }
}

export interface GateProbeObservation {
  a: Bit;
  b: Bit;
  output: Bit;
}

/**
 * Given observed (A, B) -> Y probes on a black-box gate, returns which gate types remain
 * consistent and suggests a distinguishing input pair if more than one gate still matches.
 */
export function filterConsistentGates(observations: GateProbeObservation[]): {
  remaining: GateKind[];
  nextDistinguishingInput: { a: Bit; b: Bit; reason: string } | null;
} {
  const remaining = ALL_MYSTERY_GATES.filter((g) =>
    observations.every((obs) => evaluateGate(g, obs.a, obs.b) === obs.output)
  );

  if (remaining.length <= 1) {
    return { remaining, nextDistinguishingInput: null };
  }

  const allInputs: [Bit, Bit][] = [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
  ];

  for (const [a, b] of allInputs) {
    const outputs = new Set(remaining.map((g) => evaluateGate(g, a, b)));
    if (outputs.size > 1) {
      return {
        remaining,
        nextDistinguishingInput: {
          a,
          b,
          reason: `Try probing A=${a}, B=${b}: ${remaining
            .map((g) => `${g} gives ${evaluateGate(g, a, b)}`)
            .join(', ')}.`,
        },
      };
    }
  }

  return { remaining, nextDistinguishingInput: null };
}

// ============================================================================
// 3. Circuits That Compute + Model Lesson CE3.5 ("Where did the 4 go?")
// ============================================================================

export interface Mux2To1Trace {
  d0: Bit;
  d1: Bit;
  sel: Bit;
  notSel: Bit;
  topAnd: Bit;
  bottomAnd: Bit;
  out: Bit;
}

export function evaluateMux2To1(d0: Bit, d1: Bit, sel: Bit): Mux2To1Trace {
  const notSel: Bit = sel === 0 ? 1 : 0;
  const topAnd: Bit = d0 === 1 && notSel === 1 ? 1 : 0;
  const bottomAnd: Bit = d1 === 1 && sel === 1 ? 1 : 0;
  const out: Bit = topAnd === 1 || bottomAnd === 1 ? 1 : 0;
  return { d0, d1, sel, notSel, topAnd, bottomAnd, out };
}

export function evaluateDecoder2To4(a1: Bit, a0: Bit): [Bit, Bit, Bit, Bit] {
  const idx = a1 * 2 + a0;
  return [
    idx === 0 ? 1 : 0,
    idx === 1 ? 1 : 0,
    idx === 2 ? 1 : 0,
    idx === 3 ? 1 : 0,
  ];
}

export interface FullAdderTrace {
  a: Bit;
  b: Bit;
  cin: Bit;
  xorAB: Bit;
  andAB: Bit;
  andCinXor: Bit;
  sum: Bit;
  cout: Bit;
}

export function evaluateFullAdder(a: Bit, b: Bit, cin: Bit): FullAdderTrace {
  const xorAB: Bit = a !== b ? 1 : 0;
  const andAB: Bit = a === 1 && b === 1 ? 1 : 0;
  const sum: Bit = xorAB !== cin ? 1 : 0;
  const andCinXor: Bit = xorAB === 1 && cin === 1 ? 1 : 0;
  const cout: Bit = andAB === 1 || andCinXor === 1 ? 1 : 0;
  return { a, b, cin, xorAB, andAB, andCinXor, sum, cout };
}

export interface TwoBitAdderTrace {
  a: number; // 0..3
  b: number; // 0..3
  aBits: [Bit, Bit]; // [A1, A0]
  bBits: [Bit, Bit]; // [B1, B0]
  bit0: FullAdderTrace;
  bit1: FullAdderTrace;
  sum2Bits: string; // e.g. "00"
  full3Bits: string; // e.g. "100"
  visibleSumDecimal: number; // 0..3
  trueDecimalSum: number; // 0..6
  overflowed2Bits: boolean;
}

/**
 * Model Lesson CE3.5 ("Where did the 4 go?") core engine:
 * Evaluates a 2-bit unsigned ripple-carry adder (Bit 0 -> C1 -> Bit 1 -> Cout).
 * For 11 (3) + 01 (1): sum2Bits = "00", cout = 1, full3Bits = "100", trueDecimalSum = 4!
 */
export function evaluateTwoBitAdder(a: number, b: number): TwoBitAdderTrace {
  const safeA = Math.max(0, Math.min(3, Math.floor(a)));
  const safeB = Math.max(0, Math.min(3, Math.floor(b)));
  const a1 = ((safeA >> 1) & 1) as Bit;
  const a0 = (safeA & 1) as Bit;
  const b1 = ((safeB >> 1) & 1) as Bit;
  const b0 = (safeB & 1) as Bit;

  const bit0 = evaluateFullAdder(a0, b0, 0);
  const bit1 = evaluateFullAdder(a1, b1, bit0.cout);

  const sum2Bits = `${bit1.sum}${bit0.sum}`;
  const full3Bits = `${bit1.cout}${bit1.sum}${bit0.sum}`;
  const visibleSumDecimal = bit1.sum * 2 + bit0.sum;
  const trueDecimalSum = bit1.cout * 4 + visibleSumDecimal;

  return {
    a: safeA,
    b: safeB,
    aBits: [a1, a0],
    bBits: [b1, b0],
    bit0,
    bit1,
    sum2Bits,
    full3Bits,
    visibleSumDecimal,
    trueDecimalSum,
    overflowed2Bits: bit1.cout === 1,
  };
}

export interface CounterStepResult {
  bitWidth: number;
  previousValue: number;
  nextValue: number;
  bits: Bit[];
  binaryString: string;
  maxRepresentable: number;
  rolledOver: boolean;
  canReachTarget: boolean;
}

export function stepBinaryCounter(
  currentValue: number,
  bitWidth: number,
  targetMax = 20
): CounterStepResult {
  const safeWidth = Math.max(2, Math.min(8, Math.floor(bitWidth)));
  const modulus = Math.pow(2, safeWidth);
  const maxRepresentable = modulus - 1;
  const prev = ((Math.floor(currentValue) % modulus) + modulus) % modulus;
  const rawNext = prev + 1;
  const rolledOver = rawNext >= modulus;
  const nextValue = rawNext % modulus;
  const bits = intToBitArray(nextValue, safeWidth);

  return {
    bitWidth: safeWidth,
    previousValue: prev,
    nextValue,
    bits,
    binaryString: bits.join(''),
    maxRepresentable,
    rolledOver,
    canReachTarget: maxRepresentable >= targetMax,
  };
}

export type AluOp = 'ADD' | 'SUB' | 'AND' | 'OR' | 'XOR' | 'SLT';

export interface Alu4BitResult {
  op: AluOp;
  a: number; // 0..15
  b: number; // 0..15
  aBits: string;
  bBits: string;
  result: number; // 0..15
  resultBits: string;
  signedA: number;
  signedB: number;
  signedResult: number;
  carryOut: Bit;
  zeroFlag: Bit;
  negativeFlag: Bit;
  signedOverflow: Bit;
  wireSummary: string;
}

export function evaluateAlu4Bit(a: number, b: number, op: AluOp): Alu4BitResult {
  const ua = ((Math.floor(a) % 16) + 16) % 16;
  const ub = ((Math.floor(b) % 16) + 16) % 16;
  const signedA = ua >= 8 ? ua - 16 : ua;
  const signedB = ub >= 8 ? ub - 16 : ub;

  let result = 0;
  let carryOut: Bit = 0;
  let signedOverflow: Bit = 0;
  let wireSummary = '';

  if (op === 'ADD') {
    const raw = ua + ub;
    result = raw & 0xf;
    carryOut = raw > 15 ? 1 : 0;
    const rawSigned = signedA + signedB;
    signedOverflow = rawSigned < -8 || rawSigned > 7 ? 1 : 0;
    wireSummary = `Ripple-carry adder computed ${ua} + ${ub} = ${raw} (low 4 bits = ${result}, Cout = ${carryOut}).`;
  } else if (op === 'SUB') {
    // Two's complement: A + (~B) + 1
    const invB = (~ub) & 0xf;
    const raw = ua + invB + 1;
    result = raw & 0xf;
    carryOut = raw > 15 ? 1 : 0;
    const rawSigned = signedA - signedB;
    signedOverflow = rawSigned < -8 || rawSigned > 7 ? 1 : 0;
    wireSummary = `Inverted B to ~B=${intToBitArray(invB, 4).join('')} and injected Cin=1: ${ua} - ${ub} -> 4-bit result ${intToBitArray(result, 4).join('')}.`;
  } else if (op === 'AND') {
    result = ua & ub;
    wireSummary = `Bitwise AND gate bank kept only bit positions that are 1 in both A and B.`;
  } else if (op === 'OR') {
    result = ua | ub;
    wireSummary = `Bitwise OR gate bank set bit positions where either A or B is 1.`;
  } else if (op === 'XOR') {
    result = ua ^ ub;
    wireSummary = `Bitwise XOR gate bank set bit positions where A and B differ.`;
  } else {
    result = signedA < signedB ? 1 : 0;
    wireSummary = `Compared signed ${signedA} < ${signedB} -> output ${result}.`;
  }

  const signedResult = result >= 8 ? result - 16 : result;
  const zeroFlag: Bit = result === 0 ? 1 : 0;
  const negativeFlag: Bit = (result & 0x8) !== 0 ? 1 : 0;

  return {
    op,
    a: ua,
    b: ub,
    aBits: intToBitArray(ua, 4).join(''),
    bBits: intToBitArray(ub, 4).join(''),
    result,
    resultBits: intToBitArray(result, 4).join(''),
    signedA,
    signedB,
    signedResult,
    carryOut,
    zeroFlag,
    negativeFlag,
    signedOverflow,
    wireSummary,
  };
}

// ============================================================================
// 4. Circuits That Remember: D Flip-Flop, Register & 8x8 RAM (Module 4)
// ============================================================================

export interface DFlipFlopState {
  dInput: Bit;
  storedQ: Bit;
  clockCycle: number;
  history: { cycle: number; d: Bit; q: Bit; event: string }[];
}

export function createDFlipFlopState(initialD: Bit = 1, initialQ: Bit = 0): DFlipFlopState {
  return {
    dInput: initialD,
    storedQ: initialQ,
    clockCycle: 0,
    history: [{ cycle: 0, d: initialD, q: initialQ, event: 'Initial state (between clock edges)' }],
  };
}

export function setDFlipFlopInput(state: DFlipFlopState, nextD: Bit): DFlipFlopState {
  return {
    ...state,
    dInput: nextD,
    history: [
      ...state.history.slice(-7),
      {
        cycle: state.clockCycle,
        d: nextD,
        q: state.storedQ,
        event: `Changed D to ${nextD} between edges -> Q stayed ${state.storedQ}`,
      },
    ],
  };
}

export function pulseDFlipFlopClock(state: DFlipFlopState): DFlipFlopState {
  const nextCycle = state.clockCycle + 1;
  const nextQ = state.dInput;
  return {
    dInput: state.dInput,
    storedQ: nextQ,
    clockCycle: nextCycle,
    history: [
      ...state.history.slice(-7),
      {
        cycle: nextCycle,
        d: state.dInput,
        q: nextQ,
        event: `Rising clock edge ↑ latched D=${state.dInput} into Q=${nextQ}`,
      },
    ],
  };
}

export interface Register4BitState {
  dataIn: number; // 0..15
  loadEnable: boolean;
  storedValue: number; // 0..15
  clockCycle: number;
  lastEvent: string;
}

export function pulseRegister4Bit(state: Register4BitState): Register4BitState {
  const nextCycle = state.clockCycle + 1;
  if (state.loadEnable) {
    return {
      ...state,
      storedValue: state.dataIn & 0xf,
      clockCycle: nextCycle,
      lastEvent: `Clock ↑ with Load=1 latched ${intToBitArray(state.dataIn & 0xf, 4).join('')} (${state.dataIn & 0xf}).`,
    };
  }
  return {
    ...state,
    clockCycle: nextCycle,
    lastEvent: `Clock ↑ with Load=0 ignored Data-In; register held ${intToBitArray(state.storedValue, 4).join('')} (${state.storedValue}).`,
  };
}

export interface Ram8x8State {
  cells: number[]; // 8 addresses, each 0..255
  address: number; // 0..7
  dataIn: number; // 0..255
  writeEnable: boolean;
  clockCycle: number;
  lastEvent: string;
}

export function createRam8x8State(): Ram8x8State {
  return {
    cells: [18, 20, 22, 0, 0, 0, 0, 0],
    address: 3,
    dataIn: 42,
    writeEnable: true,
    clockCycle: 0,
    lastEvent: 'Select an address (0..7), toggle Write Enable, and pulse the clock.',
  };
}

export function pulseRamClock(state: Ram8x8State): Ram8x8State {
  const addr = Math.max(0, Math.min(7, state.address));
  const nextCycle = state.clockCycle + 1;
  if (!state.writeEnable) {
    return {
      ...state,
      clockCycle: nextCycle,
      lastEvent: `Read Mode (WE=0): Addr[${addr}] outputs ${state.cells[addr]} (0x${state.cells[addr].toString(16).toUpperCase().padStart(2, '0')}).`,
    };
  }
  const nextCells = [...state.cells];
  const val = ((Math.floor(state.dataIn) % 256) + 256) % 256;
  nextCells[addr] = val;
  return {
    ...state,
    cells: nextCells,
    clockCycle: nextCycle,
    lastEvent: `Write Mode (WE=1) on Clock ↑: Stored ${val} (0x${val.toString(16).toUpperCase().padStart(2, '0')}) into RAM[${addr}].`,
  };
}
