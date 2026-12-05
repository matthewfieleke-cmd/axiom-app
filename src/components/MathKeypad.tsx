import React, { useMemo } from 'react';
import { Delete } from 'lucide-react';
import {
  buildMathKeypadLayout,
  type KeypadAction,
} from '../engine/mathKeypadModel';

interface MathKeypadProps {
  customKeypad?: readonly string[];
  disabled?: boolean;
  onAction: (action: KeypadAction) => void;
}

const DIGIT_KEY_CLASS =
  'flex min-h-[44px] sm:min-h-[48px] items-center justify-center rounded-xl border border-[#D4C6B0] bg-[#FBF7F0] font-mono text-[18px] font-bold tabular-nums text-[#16364E] shadow-[0_1px_0_rgba(22,54,78,0.08)] transition-all duration-100 hover:border-[#225D58] hover:bg-[#F4ECE0] active:translate-y-[1px] active:bg-[#EAE0CE] disabled:opacity-50 select-none';

const OP_KEY_CLASS =
  'flex min-h-[44px] sm:min-h-[48px] items-center justify-center rounded-xl border border-[#CBBCA4] bg-[#EFE6D7] font-mono text-[16px] font-bold text-[#16364E] shadow-[0_1px_0_rgba(22,54,78,0.06)] transition-all duration-100 hover:border-[#225D58] hover:bg-[#E7DCCA] active:translate-y-[1px] active:bg-[#DFD2BC] disabled:opacity-50 select-none';

const ACTION_KEY_CLASS =
  'flex min-h-[44px] sm:min-h-[48px] items-center justify-center rounded-xl border border-[#CBBCA4] bg-[#E8DFCE] font-mono text-[14px] font-bold text-[#334E63] shadow-[0_1px_0_rgba(22,54,78,0.06)] transition-all duration-100 hover:border-[#B84316]/60 hover:bg-[#E5D7C3] hover:text-[#16364E] active:translate-y-[1px] disabled:opacity-50 select-none';

const SYMBOL_KEY_CLASS =
  'flex min-h-[38px] sm:min-h-[42px] flex-1 items-center justify-center rounded-lg border border-[#CBBCA4] bg-[#F4ECE0] px-2 font-mono text-[14px] font-bold text-[#225D58] transition-all duration-100 hover:border-[#225D58] hover:bg-[#E4EFEA] active:translate-y-[1px] disabled:opacity-50 select-none';

function formatKeyLabel(token: string): string {
  if (token === 'pi') return 'π';
  if (token === 'sqrt(') return '√(';
  if (token === '*') return '×';
  if (token === '-') return '−';
  return token;
}

/**
 * Tactile on-screen numeric and math keypad designed for effortless phone input
 * without relying on the system soft keyboard.
 */
export const MathKeypad: React.FC<MathKeypadProps> = ({
  customKeypad,
  disabled = false,
  onAction,
}) => {
  const { extraSymbols, bottomRightKey } = useMemo(
    () => buildMathKeypadLayout(customKeypad),
    [customKeypad]
  );

  const renderDigit = (digit: string) => (
    <button
      key={digit}
      type="button"
      disabled={disabled}
      data-testid={`math-key-${digit}`}
      onClick={() => onAction({ type: 'insert', token: digit })}
      className={DIGIT_KEY_CLASS}
    >
      {digit}
    </button>
  );

  const renderOperator = (token: string, ariaLabel: string) => (
    <button
      key={token}
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      data-testid={`math-key-${token === '/' ? 'div' : token === '-' ? 'minus' : token === '.' ? 'dot' : token === '+' ? 'plus' : token === '%' ? 'pct' : token}`}
      onClick={() => onAction({ type: 'insert', token })}
      className={OP_KEY_CLASS}
    >
      {formatKeyLabel(token)}
    </button>
  );

  return (
    <div
      role="group"
      aria-label="Number and math keypad"
      data-testid="math-keypad"
      className="space-y-1.5 rounded-2xl border border-[#DFD4C2] bg-[#F4ECE0]/80 p-2 sm:p-2.5"
    >
      {extraSymbols.length > 0 && (
        <div className="flex items-center gap-1.5" data-testid="math-keypad-symbols">
          {extraSymbols.map((sym) => (
            <button
              key={sym}
              type="button"
              disabled={disabled}
              aria-label={`Insert ${sym}`}
              onClick={() => onAction({ type: 'insert', token: sym })}
              className={SYMBOL_KEY_CLASS}
            >
              {formatKeyLabel(sym)}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-4 gap-1.5">
        {renderDigit('7')}
        {renderDigit('8')}
        {renderDigit('9')}
        <button
          type="button"
          disabled={disabled}
          aria-label="Backspace"
          data-testid="math-key-backspace"
          onClick={() => onAction({ type: 'backspace' })}
          className={ACTION_KEY_CLASS}
        >
          <Delete className="h-5 w-5" aria-hidden="true" />
        </button>

        {renderDigit('4')}
        {renderDigit('5')}
        {renderDigit('6')}
        {renderOperator('/', 'Fraction or divide')}

        {renderDigit('1')}
        {renderDigit('2')}
        {renderDigit('3')}
        {renderOperator('-', 'Minus or negative')}

        <button
          type="button"
          disabled={disabled}
          aria-label="Clear answer"
          data-testid="math-key-clear"
          onClick={() => onAction({ type: 'clear' })}
          className={ACTION_KEY_CLASS}
        >
          Clear
        </button>
        {renderDigit('0')}
        {renderOperator('.', 'Decimal point')}
        {renderOperator(
          bottomRightKey,
          bottomRightKey === '+' ? 'Plus' : 'Percent'
        )}
      </div>
    </div>
  );
};
