import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  areAlgebraicallyEquivalent,
  evaluateMathInput,
  isEquivalentAnswer,
  parseNumericValue,
  parseRatioValue,
} from './mathEquivalence';

describe('mathEquivalence — numeric expression parsing & equivalence', () => {
  it('parses integers, decimals, fractions, mixed numbers, percents, scientific notation, and ratios', () => {
    assert.equal(parseNumericValue('5/6'), 5 / 6);
    assert.equal(parseNumericValue('10/12'), 5 / 6);
    assert.equal(parseNumericValue('1 1/2'), 1.5);
    assert.equal(parseNumericValue('75%'), 0.75);
    assert.equal(parseNumericValue('4.5e9'), 4.5e9);
    assert.equal(parseRatioValue('3:2'), 1.5);
    assert.equal(parseNumericValue('1/12 m'), 1 / 12);
    assert.equal(parseNumericValue('−5'), -5);
    assert.equal(parseNumericValue('x = 7'), 7);
  });

  it('recognizes equivalent representations across forms', () => {
    assert.equal(isEquivalentAnswer('5/6', '10/12'), true);
    assert.equal(isEquivalentAnswer('3/4', '0.75'), true);
    assert.equal(isEquivalentAnswer('3/4', '75%'), true);
    assert.equal(isEquivalentAnswer('1 1/2', '3/2'), true);
    assert.equal(isEquivalentAnswer('1/12 m', '1/12'), true);
    assert.equal(isEquivalentAnswer('2/5', '5/6'), false);
  });

  it('matches algebraic equivalence across expanded and factored forms', () => {
    assert.equal(areAlgebraicallyEquivalent('2x + 6', '2(x + 3)'), true);
    assert.equal(areAlgebraicallyEquivalent('5x + 1', '6 + 5(x - 1)'), true);
    assert.equal(areAlgebraicallyEquivalent('16 - 2x', '-2x + 16'), true);
    assert.equal(areAlgebraicallyEquivalent('3x + 5', '8x'), false);
  });

  it('produces targeted misconception feedback for M2.6 adding fractions (2/5 trap)', () => {
    const q = {
      prompt: '1/2 + 1/3 =',
      acceptedAnswers: ['5/6'],
      misconceptions: [
        {
          match: '2/5',
          feedback:
            'You’d already walked half a kilometer. Where is two fifths compared with where you started the second leg?',
        },
      ],
      hint: 'Split both strips into sixths.',
      fallbackFeedback: 'Check your common denominator.',
      successFeedback: '5/6 km!',
    };

    const wrong = evaluateMathInput('2/5', q);
    assert.equal(wrong.isCorrect, false);
    assert.equal(wrong.matchedMisconception, true);
    assert.match(wrong.feedback, /already walked half a kilometer/i);

    const equivalentCorrect = evaluateMathInput('10/12 km', q);
    assert.equal(equivalentCorrect.isCorrect, true);

    const decimalCorrect = evaluateMathInput('0.83333', { ...q, tolerance: 0.005 });
    assert.equal(decimalCorrect.isCorrect, true);
  });
});
