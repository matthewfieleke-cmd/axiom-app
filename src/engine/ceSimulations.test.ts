import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateOhmsCircuit,
  evaluateVoltageDivider,
  classifyDigitalVoltage,
  evaluateMosfetCircuit,
  analyzeBitPattern,
  intToBitArray,
  filterConsistentGates,
  evaluateMux2To1,
  evaluateDecoder2To4,
  evaluateFullAdder,
  evaluateTwoBitAdder,
  stepBinaryCounter,
  evaluateAlu4Bit,
  createDFlipFlopState,
  setDFlipFlopInput,
  pulseDFlipFlopClock,
  pulseRegister4Bit,
  createRam8x8State,
  pulseRamClock,
} from './ceSimulations';
import { runCpuToHalt, createCpuState, stepCpuMicroPhase } from './ceCpuEngine';
import {
  temperatureToVoltage,
  voltageToAdc8Bit,
  simulateFieldStationHardware,
} from './ceFieldStationHardware';
import { CE_COURSE_LESSONS, CE_COURSE_MODULES, CE_COURSE_BY_ID } from '../data/ceCourse';
import { ALL_LESSONS, CORE_DISCOVERY_LESSONS } from '../data/lessons';

test('Module 1: Ohm’s law, voltage divider, noise margins, and MOSFET switches', () => {
  const ohm = evaluateOhmsCircuit(10, 1000);
  assert.equal(ohm.currentMa, 10);
  assert.equal(ohm.powerMw, 100);

  const div = evaluateVoltageDivider(5, 1000, 3000);
  assert.equal(div.vOut, 3.75);

  assert.equal(classifyDigitalVoltage(0.3).bit, 0);
  assert.equal(classifyDigitalVoltage(1.6).bit, null);
  assert.equal(classifyDigitalVoltage(3.9).bit, 1);

  // Series NAND outputs 0 only when both gates HIGH
  assert.equal(evaluateMosfetCircuit('nand-series', 5, 0).outputBit, 1);
  assert.equal(evaluateMosfetCircuit('nand-series', 5, 5).outputBit, 0);
  // Parallel NOR outputs 1 only when both gates LOW
  assert.equal(evaluateMosfetCircuit('nor-parallel', 0, 0).outputBit, 1);
  assert.equal(evaluateMosfetCircuit('nor-parallel', 5, 0).outputBit, 0);
});

test('Module 2: Binary, Hex, Two’s Complement, and Mystery Gate Detective', () => {
  const b4 = analyzeBitPattern(intToBitArray(15, 4));
  assert.equal(b4.binaryString, '1111');
  assert.equal(b4.hexString, '0xF');
  assert.equal(b4.unsignedValue, 15);
  assert.equal(b4.signedTwosComp, -1);

  const b8 = analyzeBitPattern(intToBitArray(0xa3, 8));
  assert.equal(b8.binaryString, '10100011');
  assert.equal(b8.hexString, '0xA3');

  // Probing (0,0)->0, (0,1)->1, (1,1)->0 uniquely identifies XOR
  const mystery = filterConsistentGates([
    { a: 0, b: 0, output: 0 },
    { a: 0, b: 1, output: 1 },
    { a: 1, b: 1, output: 0 },
  ]);
  assert.deepEqual(mystery.remaining, ['XOR']);
  assert.equal(mystery.nextDistinguishingInput, null);
});

test('Module 3 & Model Lesson CE3.5: MUX, Decoder, Full Adder, 2-bit Overflow (11+01=00, Cout=1), and Counter Sizing', () => {
  assert.equal(evaluateMux2To1(1, 0, 0).out, 1);
  assert.equal(evaluateMux2To1(1, 0, 1).out, 0);
  assert.deepEqual(evaluateDecoder2To4(1, 0), [0, 0, 1, 0]);

  const fa = evaluateFullAdder(1, 1, 1);
  assert.equal(fa.sum, 1);
  assert.equal(fa.cout, 1);

  // Model Lesson CE3.5: 11 (3) + 01 (1) -> 2-lamp sum "00", Cout=1, full3Bits="100", trueDecimalSum=4
  const overflow = evaluateTwoBitAdder(3, 1);
  assert.equal(overflow.sum2Bits, '00');
  assert.equal(overflow.bit1.cout, 1);
  assert.equal(overflow.full3Bits, '100');
  assert.equal(overflow.trueDecimalSum, 4);
  assert.equal(overflow.overflowed2Bits, true);

  // Counter design for 0..20: 4-bit rolls over at 15->0; 5-bit reaches 16 cleanly and canReachTarget=true
  const c4 = stepBinaryCounter(15, 4, 20);
  assert.equal(c4.nextValue, 0);
  assert.equal(c4.rolledOver, true);
  assert.equal(c4.canReachTarget, false);

  const c5 = stepBinaryCounter(15, 5, 20);
  assert.equal(c5.nextValue, 16);
  assert.equal(c5.rolledOver, false);
  assert.equal(c5.canReachTarget, true);

  // 4-bit ALU SUB and flags
  const subZero = evaluateAlu4Bit(6, 6, 'SUB');
  assert.equal(subZero.result, 0);
  assert.equal(subZero.zeroFlag, 1);

  const signedOv = evaluateAlu4Bit(7, 1, 'ADD');
  assert.equal(signedOv.carryOut, 0);
  assert.equal(signedOv.signedOverflow, 1);
});

test('Module 4: D Flip-Flop edge triggering, 4-bit Register Load Enable, and 8x8 RAM', () => {
  let dff = createDFlipFlopState(0, 0);
  dff = setDFlipFlopInput(dff, 1);
  assert.equal(dff.storedQ, 0); // Must NOT change before clock edge
  dff = pulseDFlipFlopClock(dff);
  assert.equal(dff.storedQ, 1);
  dff = setDFlipFlopInput(dff, 0);
  assert.equal(dff.storedQ, 1); // Still holds 1 between clock edges

  const regHold = pulseRegister4Bit({
    dataIn: 15,
    loadEnable: false,
    storedValue: 5,
    clockCycle: 0,
    lastEvent: '',
  });
  assert.equal(regHold.storedValue, 5);

  let ram = createRam8x8State();
  ram = { ...ram, address: 4, dataIn: 99, writeEnable: true };
  ram = pulseRamClock(ram);
  assert.equal(ram.cells[4], 99);
  ram = { ...ram, address: 4, dataIn: 12, writeEnable: false };
  ram = pulseRamClock(ram);
  assert.equal(ram.cells[4], 99); // Protected when WE=0
});

test('Module 5: Educational 8-bit CPU executes all 4 programs accurately', () => {
  // Micro-phase progression check
  let s = createCpuState('single-add');
  assert.equal(s.phase, 'FETCH');
  s = stepCpuMicroPhase(s);
  assert.equal(s.phase, 'DECODE');
  s = stepCpuMicroPhase(s);
  assert.equal(s.phase, 'EXECUTE');
  s = stepCpuMicroPhase(s);
  assert.equal(s.phase, 'FETCH');
  assert.equal(s.registers[0], 5);

  const p1 = runCpuToHalt('single-add');
  assert.equal(p1.halted, true);
  assert.equal(p1.registers[0], 8);

  const p2 = runCpuToHalt('load-add-store');
  assert.equal(p2.halted, true);
  assert.equal(p2.ram[2], 21);

  const p3 = runCpuToHalt('branch-zero');
  assert.equal(p3.halted, true);
  assert.equal(p3.ram[0], 1);

  const p4 = runCpuToHalt('countdown-loop');
  assert.equal(p4.halted, true);
  assert.equal(p4.registers[0], 6);
  assert.equal(p4.ram[0], 6);
});

test('Module 6 & Capstone CE6.7: Field Station ADC, pipeline verification, and 8-slot sampling tradeoff', () => {
  assert.equal(temperatureToVoltage(25), 2.5);
  assert.equal(voltageToAdc8Bit(2.5).code, 128);

  const baseCfg = {
    sensorAdcWired: true,
    samplerTimerWired: true,
    memoryLoggerWired: true,
    comparatorLedWired: true,
    thresholdC: 28,
    memorySlots: 8,
    samplingIntervalMin: 1 as const,
    interruptLatchEnabled: false,
    spikeStartMin: 6,
    spikeDurationMin: 2,
    spikePeakC: 34,
  };

  // Every 1m: 8-min history, captures spike in RAM and lights LED
  const fast = simulateFieldStationHardware(baseCfg, 32);
  assert.equal(fast.historyCapacityMinutes, 8);
  assert.equal(fast.spikeCapturedInMemory, true);
  assert.equal(fast.ledTriggeredAtLeastOnce, true);

  // Every 4m without interrupt: 32-min history, but brief spike at t=6..7 slips between t=4 and t=8!
  const slowNoInt = simulateFieldStationHardware({ ...baseCfg, samplingIntervalMin: 4 }, 32);
  assert.equal(slowNoInt.historyCapacityMinutes, 32);
  assert.equal(slowNoInt.spikeCapturedInMemory, false);
  assert.equal(slowNoInt.ledTriggeredAtLeastOnce, false);

  // Every 4m WITH hardware threshold interrupt latch: keeps 32-min history AND catches spike!
  const slowWithInt = simulateFieldStationHardware(
    { ...baseCfg, samplingIntervalMin: 4, interruptLatchEnabled: true },
    32
  );
  assert.equal(slowWithInt.historyCapacityMinutes, 32);
  assert.equal(slowWithInt.spikeCaughtByInterrupt, true);
  assert.equal(slowWithInt.ledTriggeredAtLeastOnce, true);

  // Disconnected sensor diagnostic check
  const brokenSensor = simulateFieldStationHardware({ ...baseCfg, sensorAdcWired: false }, 16);
  assert.match(brokenSensor.diagnosticHint, /TP1/);
});

test('CE Curriculum DAG integrity: 44 complete lessons across 6 modules, acyclic prerequisites, and registry sync', () => {
  assert.equal(CE_COURSE_MODULES.length, 6);
  assert.equal(CE_COURSE_LESSONS.length, 44);
  assert.equal(CORE_DISCOVERY_LESSONS.length, 16);
  assert.equal(ALL_LESSONS.length, 173);

  const seenIds = new Set<string>();
  const indexById = new Map<string, number>();

  CE_COURSE_LESSONS.forEach((lesson, idx) => {
    assert.ok(!seenIds.has(lesson.id), `Duplicate CE lesson id: ${lesson.id}`);
    seenIds.add(lesson.id);
    indexById.set(lesson.id, idx);
    assert.equal(lesson.subjectId, 'ce');
    assert.ok(lesson.steps.length >= 4, `Lesson ${lesson.id} should have at least 4 steps`);
    assert.ok(lesson.interactionSummary && lesson.interactionSummary.length > 10);
    assert.ok(lesson.observableOutcome && lesson.observableOutcome.length > 10);
  });

  // Verify every prerequisite exists and strictly precedes the lesson (acyclic topological order)
  CE_COURSE_LESSONS.forEach((lesson, idx) => {
    for (const pid of lesson.prerequisiteIds ?? []) {
      assert.ok(CE_COURSE_BY_ID[pid], `Missing prerequisite ${pid} in ${lesson.id}`);
      assert.ok(
        (indexById.get(pid) ?? 999) < idx,
        `Prerequisite ${pid} must appear before ${lesson.id}`
      );
    }
  });
});
