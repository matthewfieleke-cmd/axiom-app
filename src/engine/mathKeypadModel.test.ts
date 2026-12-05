import test from 'node:test';
import assert from 'node:assert/strict';
import { applyKeypadAction, buildMathKeypadLayout } from './mathKeypadModel';

test('buildMathKeypadLayout produces a clean pure-numeric layout with no extra strip by default', () => {
  const layout = buildMathKeypadLayout(undefined);
  assert.deepEqual(layout.extraSymbols, []);
  assert.equal(layout.bottomRightKey, '%');
});

test('buildMathKeypadLayout promotes + to bottom-right and deduplicates core digits/operators', () => {
  const algebraic = buildMathKeypadLayout(['x', '+', '-', '(', ')']);
  assert.equal(algebraic.bottomRightKey, '+');
  assert.deepEqual(algebraic.extraSymbols, ['x', '(', ')']);

  const trig = buildMathKeypadLayout(['pi', '*', '/', '.']);
  assert.equal(trig.bottomRightKey, '%');
  assert.deepEqual(trig.extraSymbols, ['pi', '*']);

  const sciNotation = buildMathKeypadLayout(['10^', '0']);
  assert.equal(sciNotation.bottomRightKey, '%');
  assert.deepEqual(sciNotation.extraSymbols, ['10^']);
});

test('applyKeypadAction inserts tokens, clears cleanly, and backspaces multi-character tokens atomically', () => {
  let val = '';
  val = applyKeypadAction(val, { type: 'insert', token: '5' });
  val = applyKeypadAction(val, { type: 'insert', token: '0' });
  val = applyKeypadAction(val, { type: 'insert', token: '7' });
  assert.equal(val, '507');

  val = applyKeypadAction(val, { type: 'backspace' });
  assert.equal(val, '50');

  val = applyKeypadAction(val, { type: 'insert', token: 'sqrt(' });
  assert.equal(val, '50sqrt(');
  val = applyKeypadAction(val, { type: 'backspace' });
  assert.equal(val, '50');

  val = applyKeypadAction(val, { type: 'insert', token: 'pi' });
  assert.equal(val, '50pi');
  val = applyKeypadAction(val, { type: 'backspace' });
  assert.equal(val, '50');

  val = applyKeypadAction(val, { type: 'clear' });
  assert.equal(val, '');
  assert.equal(applyKeypadAction('', { type: 'backspace' }), '');
});
