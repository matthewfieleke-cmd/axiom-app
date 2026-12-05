/**
 * Pure model for Odyssey's built-in on-screen numeric & math keypad.
 *
 * Keeps the 4×4 core calculator grid consistent across every math check while
 * elevating any lesson-specific symbolic tokens (`x`, `n`, `pi`, `sqrt(`, `(`, `)`, `10^`, etc.)
 * into a compact top strip without duplicating keys already on the main grid.
 */

export interface MathKeypadLayout {
  /** Optional lesson-specific symbolic tokens shown in a compact strip above the numpad. */
  extraSymbols: string[];
  /** Fourth key in Row 4 of the 4×4 numeric grid (`+` for algebraic checks, `%` otherwise). */
  bottomRightKey: string;
}

const CORE_GRID_KEYS = new Set(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '/', '-', '.']);
const MULTI_CHAR_TOKENS = ['sqrt(', '10^', 'pi'] as const;

/**
 * Computes the deduplicated keypad layout for a given `mathInput.keypad` specification.
 */
export function buildMathKeypadLayout(customKeypad?: readonly string[]): MathKeypadLayout {
  if (!customKeypad || customKeypad.length === 0) {
    return {
      extraSymbols: [],
      bottomRightKey: '%',
    };
  }

  const seen = new Set<string>();
  const uniqueCustom: string[] = [];
  for (const raw of customKeypad) {
    const token = raw.trim();
    if (!token || seen.has(token)) continue;
    seen.add(token);
    uniqueCustom.push(token);
  }

  // Prefer `+` in the bottom-right slot whenever the lesson uses addition; otherwise `%`.
  const bottomRightKey = seen.has('+') ? '+' : '%';
  const extraSymbols = uniqueCustom.filter(
    (token) => !CORE_GRID_KEYS.has(token) && token !== bottomRightKey
  );

  return {
    extraSymbols,
    bottomRightKey,
  };
}

export type KeypadAction =
  | { type: 'insert'; token: string }
  | { type: 'backspace' }
  | { type: 'clear' };

/**
 * Applies a keypad action to the current answer string.
 * Backspace deletes known multi-character math tokens (`sqrt(`, `10^`, `pi`) as a single unit.
 */
export function applyKeypadAction(currentValue: string, action: KeypadAction): string {
  if (action.type === 'clear') {
    return '';
  }

  if (action.type === 'insert') {
    return `${currentValue}${action.token}`;
  }

  // Backspace
  if (currentValue.length === 0) {
    return '';
  }
  for (const multi of MULTI_CHAR_TOKENS) {
    if (currentValue.endsWith(multi)) {
      return currentValue.slice(0, -multi.length);
    }
  }
  return currentValue.slice(0, -1);
}
