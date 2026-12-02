import type { Lesson } from '../../types/curriculum';
import { buildCsCourseLesson } from './lessonFactory';

export const CS_MODULE_2_LESSONS: Lesson[] = [
  buildCsCourseLesson({
    id: 'cs-c-2-1',
    courseCode: 'CS2.1',
    unitId: 'cs-m2',
    title: 'Bits & Binary: Counting Everything with Two Symbols',
    centralQuestion: 'How can switches that only know OFF (0) and ON (1) represent any whole number?',
    interactionSummary: 'Toggle 8 binary place-value switches to construct target integers in base-2.',
    observableOutcome: 'Convert between 8-bit binary patterns and base-10 integers and explain why each extra bit doubles capacity.',
    prerequisiteIds: ['cs-c-1-4'],
    prerequisites: ['CS1.4 Inputs & Outputs'],
    standardsTag: 'CSTA 2-DA-07 · Binary Representation',
    tryFirst: {
      title: 'How Many Patterns Fit in 4 Switches?',
      prompt:
        'Suppose you have 4 light switches in a row, and each switch can be OFF (0) or ON (1). How many distinct patterns can those 4 switches represent?',
      quiz: {
        prompt: 'How many distinct 4-bit patterns exist?',
        allowRetry: true,
        options: [
          {
            id: '8',
            label: '8 patterns (4 × 2)',
            isCorrect: false,
            feedback: 'Each new switch DOUBLES the number of patterns rather than adding 2: 1 bit = 2, 2 bits = 4, 3 bits = 8, 4 bits = 16.',
          },
          {
            id: '16',
            label: '16 patterns (2⁴, representing 0 through 15)',
            isCorrect: true,
            feedback: 'Exactly! Each bit doubles the number of distinct states: 2 × 2 × 2 × 2 = 16.',
          },
          {
            id: '4',
            label: '4 patterns',
            isCorrect: false,
            feedback: 'Even 2 switches make 4 patterns (00, 01, 10, 11). Each extra switch doubles all previous combinations!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Build 42 in 8-Bit Binary',
      prompt:
        'Toggle the 8 power-of-2 switches below (128, 64, 32, 16, 8, 4, 2, 1) to make the decimal value equal 42. Notice there is only ONE combination of bits that sums to 42!',
      widget: {
        type: 'cs-binary-logic',
        mode: 'bits',
        initialNumber: 13,
        targetNumber: 42,
        promptHint: 'Turn on 32 + 8 + 2 to construct 42 = 00101010₂.',
      },
    },
    whyItWorks: {
      title: 'Place Value Works in Base-2 Just Like Base-10',
      prompt:
        'Base-10 uses powers of 10 (1, 10, 100). Binary uses powers of 2 (1, 2, 4, 8, 16, 32, 64, 128) because hardware transistors distinguish two clean voltage levels reliably.',
      formulaReveal: {
        equation: '00101010₂ = 32 + 8 + 2 = 42₁₀',
        caption: 'With k bits, unsigned integers span 0 to 2ᵏ − 1 (so 8 bits = 1 byte = 0..255).',
      },
      workedExample: {
        title: 'Converting 25 to Binary by Greedy Powers of 2',
        problem: 'Write 25 as a 5-bit binary number.',
        steps: [
          { expression: 'Largest power of 2 ≤ 25 is 16 → bit 16 = 1 (remainder 9)', explanation: '32 is too big, so start at 16.' },
          { expression: 'Next power 8 ≤ 9 → bit 8 = 1 (remainder 1)', explanation: 'Subtract 8 from 9.' },
          { expression: 'Powers 4 and 2 > 1 → bits 4 and 2 = 0; bit 1 = 1', explanation: 'Result: 11001₂ = 16 + 8 + 1 = 25.' },
        ],
        takeaway: 'Every whole number has a unique binary representation, just like a unique sum of binary weights.',
      },
      goDeeper: {
        title: 'Why Fixed-Width Integers Overflow',
        body: 'In an 8-bit unsigned counter, 255 is 11111111₂. Adding 1 rolls over to 00000000₂ (0) if the carry bit is discarded — the classic integer overflow bug in embedded systems.',
      },
    },
    yourTurn: {
      title: 'Decode a Binary Pattern',
      prompt: 'What base-10 integer does the binary number `00010101₂` represent?',
      mathInput: {
        prompt: 'Enter the decimal value of 00010101₂:',
        placeholder: 'e.g. 21',
        acceptedAnswers: ['21'],
        hint: 'Add the active place values from right to left: 1 + 4 + 16.',
        misconceptions: [
          { match: '3', feedback: 'You counted how many 1s appeared instead of summing their place values (16 + 4 + 1).' },
          { match: '10101', feedback: 'That is the binary string itself — add the powers of 2 where each 1 sits: 16 + 4 + 1.' },
        ],
        fallbackFeedback: 'Check which columns have a 1: 16s column, 4s column, and 1s column.',
        successFeedback: 'Spot on! 16 + 4 + 1 = 21.',
      },
    },
    applyIt: {
      title: 'How Many Bits for 500 Field Stations?',
      prompt:
        'Odyssey plans to assign every weather station a unique binary ID from 0 to 499 (500 distinct IDs). What is the minimum number of bits needed?',
      quiz: {
        prompt: 'Choose the smallest bit width that holds at least 500 distinct IDs:',
        allowRetry: true,
        options: [
          {
            id: '8',
            label: '8 bits',
            isCorrect: false,
            feedback: '8 bits hold 2⁸ = 256 IDs (0..255) — not enough for 500 stations.',
          },
          {
            id: '9',
            label: '9 bits (2⁹ = 512 distinct IDs)',
            isCorrect: true,
            feedback: 'Right! 8 bits cap out at 256, and adding 1 more bit doubles capacity to 512.',
          },
          {
            id: '10',
            label: '10 bits',
            isCorrect: false,
            feedback: '10 bits (1,024 IDs) work, but 9 bits (512 IDs) already fit 500 — check for the MINIMUM.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Binary Addition in Silicon',
        bridgeTitle: 'Computer Engineering: Adding Bits with Logic Gates',
        explanation: 'See how hardware wires XOR and AND gates to add these exact binary digits.',
        targetLessonId: 'ce-half-adder',
      },
      {
        targetSubjectId: 'cs',
        targetConcept: 'Text & Data Encoding',
        bridgeTitle: 'Next: Representing Text, Colors & Structured Values',
        explanation: 'Use numbers to encode letters, symbols, and strings.',
        targetLessonId: 'cs-c-2-2',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-2-2',
    courseCode: 'CS2.2',
    unitId: 'cs-m2',
    title: 'Representing Text, Colors & Structured Values',
    centralQuestion: 'If computer memory only stores bits, how does it know whether `01000001` means 65 or the letter "A"?',
    interactionSummary: 'Inspect live ASCII/UTF-8 character codes and binary bytes as you type custom strings.',
    observableOutcome: 'Explain how data types and encoding tables give the same bits completely different meanings.',
    prerequisiteIds: ['cs-c-2-1'],
    prerequisites: ['CS2.1 Bits & Binary'],
    standardsTag: 'CSTA 2-DA-07 · Encoding & Types',
    tryFirst: {
      title: 'Why "12" + "3" Is Not 15',
      prompt:
        'In Python, what happens when you add two text strings `"12" + "3"` versus two numbers `12 + 3`?',
      quiz: {
        prompt: 'What does `"12" + "3"` evaluate to in Python?',
        allowRetry: true,
        options: [
          {
            id: '15',
            label: '15',
            isCorrect: false,
            feedback: 'Quotes tell Python the value is text (str), not an integer! Joining two strings glues their characters side by side.',
          },
          {
            id: '123',
            label: '"123" (string concatenation)',
            isCorrect: true,
            feedback: 'Exactly! Type determines interpretation: `+` adds integers numerically, but concatenates strings.',
          },
          {
            id: 'err',
            label: 'SyntaxError',
            isCorrect: false,
            feedback: 'Adding two strings is valid in Python — it joins them into one longer string.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Inspect Letters as Numbers in Memory',
      prompt:
        'Type different words (try "ABC", "abc", and "123") into the ASCII lab below. Notice how uppercase "A" (65) and lowercase "a" (97) have different codes — and the character "1" is code 49, NOT the integer 1!',
      widget: {
        type: 'cs-binary-logic',
        mode: 'ascii',
        initialText: 'Odyssey',
        promptHint: 'Compare "A" vs "a" and notice how "0" starts at code 48.',
      },
    },
    whyItWorks: {
      title: 'Bits + Type = Meaning',
      prompt:
        'The same 8 bits `01000001` mean the integer 65, the ASCII character `"A"`, or a dark shade of red in an image — the program’s data type tells the computer which decoding table to apply.',
      workedExample: {
        title: 'Converting CSV Text to Numbers in Python',
        problem: 'A file line gives `temp_str = "18.6"`. Prepare it for arithmetic.',
        steps: [
          { expression: 'type("18.6") → str', explanation: 'File input always arrives as text characters first.' },
          { expression: 'temp = float("18.6") → 18.6', explanation: 'float() parses the characters into a numeric value.' },
          { expression: 'temp + 1.4 → 20.0', explanation: 'Now arithmetic works accurately instead of gluing strings.' },
        ],
        takeaway: 'Whenever data enters from a user or file, check its type and convert strings to int/float before doing math.',
      },
      goDeeper: {
        title: 'From ASCII (128 chars) to UTF-8 (1.1M+ code points)',
        body: 'ASCII used 7 bits for English characters. Modern Python strings use Unicode (encoded as UTF-8 on disk), preserving ASCII compatibility while encoding global scripts, math symbols, and emoji.',
      },
    },
    yourTurn: {
      title: 'Spot the Type Divergence',
      prompt:
        'A program reads `raw = "25"` from a sensor file and computes `double = raw * 2`. What does `double` actually become?',
      quiz: {
        prompt: 'What is stored in `double`?',
        allowRetry: true,
        options: [
          {
            id: '50',
            label: '50',
            isCorrect: false,
            feedback: 'Because `raw` is still the string `"25"` (not `int("25")`), Python repeats the string twice instead of multiplying numbers!',
          },
          {
            id: '2525',
            label: '"2525" — multiplying a string by 2 repeats the text!',
            isCorrect: true,
            feedback: 'Catch! Converting `int(raw) * 2` fixes the divergence and yields 50.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Why "9" > "12" Is True in String Order',
      prompt:
        'If a programmer sorts timestamp strings `["10", "2", "12", "9"]` WITHOUT converting them to integers first, why does `"9"` come AFTER `"12"`?',
      quiz: {
        prompt: 'Why does string sorting put "12" before "9"?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Strings compare character-by-character from the left: "1" (code 49) comes before "9" (code 57).',
            isCorrect: true,
            feedback: 'Exactly! Alphabetical (lexicographical) comparison is why timestamps must be parsed as integers before sorting.',
          },
          {
            id: 'b',
            label: 'Python’s sorted() function always puts two-digit strings first.',
            isCorrect: false,
            feedback: 'Length isn’t checked first — `"9"` comes after `"12"` purely because the first character `"1"` < `"9"`.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Variables & Assignment',
        bridgeTitle: 'Next: Variables & Assignment',
        explanation: 'Bind names to values in memory and trace how assignments update state.',
        targetLessonId: 'cs-c-2-3',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-2-3',
    courseCode: 'CS2.3',
    unitId: 'cs-m2',
    title: 'Variables & Assignment: Names Pointing to Values',
    centralQuestion: 'Why does `x = x + 1` make total sense in Python even though it is false in algebra?',
    interactionSummary: 'Pause a live Python program mid-run, predict which variable changes next, and verify in memory.',
    observableOutcome: 'Trace sequential assignments and explain the difference between assignment (=) and equality (==).',
    prerequisiteIds: ['cs-c-2-2'],
    prerequisites: ['CS2.2 Types & Encoding'],
    standardsTag: 'CSTA 2-AP-11 · Variables & State',
    tryFirst: {
      title: 'Does Changing `a` Change `b`?',
      prompt:
        'Trace these 3 lines of Python:\n```python\na = 10\nb = a\na = 25\n```\nWhat is `b` at the end?',
      quiz: {
        prompt: 'What is the final value of `b`?',
        allowRetry: true,
        options: [
          {
            id: '10',
            label: '10 — `b = a` copied the current value (10), not a live link to `a`.',
            isCorrect: true,
            feedback: 'Right! Assignment evaluates the right-hand side NOW and binds the result to the name on the left.',
          },
          {
            id: '25',
            label: '25 — because `b` was set equal to `a`, so when `a` changes, `b` follows.',
            isCorrect: false,
            feedback: 'Spreadsheet formulas stay linked, but Python `b = a` only stores the value `a` held at line 2 (10). Line 3 only rebinds `a`.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Pause & Predict Variable Changes Live',
      prompt:
        'Step through this Python snippet one line at a time. The tracer will pause right before `score = score + bonus` so you can predict the exact value stored in memory!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `score = 12
bonus = 5
score = score + bonus
bonus = 0
print(score, bonus)`,
        pauseBeforeStep: 2,
        predictQuestion: 'Before line 3 (`score = score + bonus`) runs, score is 12 and bonus is 5. Which variable changes and to what value?',
        predictOptions: [
          {
            id: 's17',
            label: 'score becomes 17; bonus stays 5',
            isCorrect: true,
            feedback: 'Exactly! Python computes the right side (12 + 5 = 17) first, then updates score.',
          },
          {
            id: 'b17',
            label: 'bonus becomes 17; score stays 12',
            isCorrect: false,
            feedback: 'Look at which name sits on the LEFT of `=`: `score` is the target being reassigned.',
          },
          {
            id: 's12',
            label: 'score stays 12 because score cannot equal score + 5',
            isCorrect: false,
            feedback: 'In Python `=` means "assign", not "algebraic equality"! It replaces old score (12) with 17.',
          },
        ],
        promptHint: 'Click Step Forward twice to reach the pause point before line 3.',
      },
    },
    whyItWorks: {
      title: 'Evaluate Right First, Bind Left Second',
      prompt:
        'Every assignment `name = expression` follows two strict steps: (1) evaluate the right-hand expression using current variable values; (2) point `name` to that new value.',
      workedExample: {
        title: 'Swapping Two Variables Safely',
        problem: 'Swap `left = 4` and `right = 9`.',
        steps: [
          { expression: 'temp = left  # temp=4, left=4, right=9', explanation: 'Save left before overwriting it.' },
          { expression: 'left = right # temp=4, left=9, right=9', explanation: 'Now left has 9, and 4 is safely preserved in temp.' },
          { expression: 'right = temp # temp=4, left=9, right=4', explanation: 'Swap complete! In Python you can also write `left, right = right, left`.' },
        ],
        takeaway: 'Never read `=` as "is permanently equal to" — read it as "gets the new value of".',
      },
      goDeeper: {
        title: 'Equality (==) vs Assignment (=)',
        body: 'Because `=` performs an action (binding a name), Python uses double equals `==` to ask a True/False question ("do these two expressions have equal values?").',
      },
    },
    yourTurn: {
      title: 'Predict the Final Value',
      prompt:
        'Trace:\n```python\nx = 3\ny = x * 2\nx = y - 1\ny = x + y\n```\nWhat is `y` at the end?',
      mathInput: {
        prompt: 'Enter the final value of y:',
        placeholder: 'e.g. 11',
        acceptedAnswers: ['11'],
        hint: 'Write down (x, y) after each line: (3, ?) → (3, 6) → (5, 6) → (5, ?).',
        misconceptions: [
          { match: '9', feedback: 'Check line 3: y was 6, so x became 6 - 1 = 5 (not 3). Then line 4 adds 5 + 6.' },
          { match: '10', feedback: 'Check line 4: x is 5 and y is 6, so x + y = 11.' },
        ],
        fallbackFeedback: 'Trace each line in order: x=3, then y=6, then x=5, then y=x+y.',
        successFeedback: 'Clean trace! (3, 6) → (5, 6) → y = 5 + 6 = 11.',
      },
    },
    applyIt: {
      title: 'Fix the Broken Counter Update',
      prompt:
        'A programmer wants `steps` to increase by 1, but writes `steps + 1` on a line by itself without `steps =`. What happens when the program runs?',
      quiz: {
        prompt: 'What happens to `steps`?',
        allowRetry: true,
        options: [
          {
            id: 'unchanged',
            label: '`steps` stays unchanged — computing `steps + 1` without assigning it throws the result away.',
            isCorrect: true,
            feedback: 'Yes! Expressions calculate a value, but only assignment (`steps = steps + 1` or `steps += 1`) stores it back.',
          },
          {
            id: 'inc',
            label: '`steps` automatically increases by 1.',
            isCorrect: false,
            feedback: 'Without `=`, Python calculates the sum and immediately discards it.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Arithmetic & Modulo',
        bridgeTitle: 'Next: Numbers, Division & Precision Pitfalls',
        explanation: 'Master integer division (//), remainder (%), and floating-point rounding.',
        targetLessonId: 'cs-c-2-4',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-2-4',
    courseCode: 'CS2.4',
    unitId: 'cs-m2',
    title: 'Numbers, Division & Precision Pitfalls',
    centralQuestion: 'Why does Python have TWO division operators (`/` and `//`), and what is `%` good for?',
    interactionSummary: 'Write and test a Python minutes-to-hours formatter using integer division `//` and modulo `%`.',
    observableOutcome: 'Choose between `/`, `//`, and `%` accurately and avoid floating-point equality traps.',
    prerequisiteIds: ['cs-c-2-3'],
    prerequisites: ['CS2.3 Variables & Assignment'],
    standardsTag: 'CSTA 2-AP-11 · Numeric Operators',
    tryFirst: {
      title: 'Splitting 135 Minutes into Hours & Minutes',
      prompt:
        'A field station has been running for `135` minutes. Which Python expressions give `hours = 2` and `rem_minutes = 15`?',
      quiz: {
        prompt: 'Choose the pair of Python expressions that produces (2, 15):',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'hours = 135 // 60  and  rem_minutes = 135 % 60',
            isCorrect: true,
            feedback: 'Exactly! `//` gives the whole quotient (2) and `%` gives the remainder (15).',
          },
          {
            id: 'b',
            label: 'hours = 135 / 60  and  rem_minutes = 135 - 60',
            isCorrect: false,
            feedback: '`135 / 60` gives `2.25` (a float), and `135 - 60` gives `75` instead of 15.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Build a Minutes-to-Clock Helper in Python',
      prompt:
        'Fix `split_minutes(total_min)` below so it returns `[hours, rem_minutes]` using `//` and `%`, then run the test suite (including 0 minutes and exact hour multiples!).',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def split_minutes(total_min):
    # Replace 0, 0 with integer division (//) and remainder (%)
    hours = 0
    rem = 0
    return [hours, rem]`,
        editorHint: 'Set hours = total_min // 60 and rem = total_min % 60.',
        functionTest: {
          fnName: 'split_minutes',
          cases: [
            { label: '135 minutes → [2, 15]', args: [135], expected: [2, 15] },
            { label: '60 minutes → [1, 0]', args: [60], expected: [1, 0] },
            { label: '0 minutes → [0, 0]', args: [0], expected: [0, 0] },
            { label: '45 minutes → [0, 45]', args: [45], expected: [0, 45] },
          ],
        },
        promptHint: 'Edit hours and rem, then press Run & Check Tests.',
      },
    },
    whyItWorks: {
      title: 'Exact Integers vs. Binary Floating-Point Approximations',
      prompt:
        'For any integer `n` and positive `d`, Python guarantees `n == (n // d) * d + (n % d)`. Meanwhile, decimals like `0.1` repeat forever in binary, so `0.1 + 0.2 == 0.30000000000000004`!',
      workedExample: {
        title: 'Using `//` for Binary Search Midpoints & `%` for Even/Odd',
        problem: 'Find the midpoint index between low=3 and high=8, and test whether 14 is even.',
        steps: [
          { expression: 'mid = (3 + 8) // 2 → 5', explanation: 'Array indices must be integers; `/` would give 5.5 and crash indexing!' },
          { expression: '14 % 2 == 0 → True', explanation: 'Modulo 2 cleanly distinguishes even (0) from odd (1).' },
          { expression: 'abs((0.1 + 0.2) - 0.3) < 1e-9 → True', explanation: 'Compare floats with a tolerance (or round), not raw `==`.' },
        ],
        takeaway: 'Use `//` whenever you need an integer index (like binary search!), `%` for wrap-around/divisibility, and tolerance checks for floats.',
      },
      goDeeper: {
        title: 'IEEE-754 Binary Fractions',
        body: 'Just as 1/3 = 0.3333... never terminates in base-10, 1/10 = 0.0001100110011...₂ never terminates in base-2. That is why financial software stores cents as exact integers.',
      },
    },
    yourTurn: {
      title: 'Predict Wrap-Around with Modulo',
      prompt: 'On a 24-hour clock, if it is hour 22 now, what does `(22 + 5) % 24` equal?',
      mathInput: {
        prompt: 'Enter the result of (22 + 5) % 24:',
        placeholder: 'e.g. 3',
        acceptedAnswers: ['3'],
        hint: '22 + 5 = 27; divide 27 by 24 and keep the remainder.',
        misconceptions: [
          { match: '27', feedback: '27 is before applying `% 24` — wrap past 24 by taking the remainder!' },
          { match: '1', feedback: '1 is `27 // 24` (the quotient), whereas `%` gives the remainder.' },
        ],
        fallbackFeedback: 'Subtract 24 from 27 to get the remainder.',
        successFeedback: 'Exactly! 27 % 24 = 3 (3:00 AM). Modulo powers clocks, circular buffers, and Caesar ciphers!',
      },
    },
    applyIt: {
      title: 'Spot the Index Crash',
      prompt:
        'A student writes `mid = (low + high) / 2` in Python and then accesses `cards[mid]`. What happens when `low = 0` and `high = 30`?',
      quiz: {
        prompt: 'Why does `cards[mid]` raise TypeError in Python 3?',
        allowRetry: true,
        options: [
          {
            id: 'float',
            label: '`/` always produces a float (15.0), and list indices must be int (`//` gives 15).',
            isCorrect: true,
            feedback: 'Even when evenly divisible, `30 / 2` is `15.0` (float)! Always use `//` for integer indices.',
          },
          {
            id: 'oob',
            label: '15 is out of bounds for 31 cards.',
            isCorrect: false,
            feedback: 'Index 15 is right in the middle of 0..30 — the error is the float type `15.0`, not the value!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Boolean Logic',
        bridgeTitle: 'Next: Boolean Logic & Comparisons',
        explanation: 'Combine comparisons with `and`, `or`, and `not` to express precise rules.',
        targetLessonId: 'cs-c-2-5',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-2-5',
    courseCode: 'CS2.5',
    unitId: 'cs-m2',
    title: 'Boolean Logic & Comparisons (`and`, `or`, `not`)',
    centralQuestion: 'How do programs combine multiple simple checks into one airtight decision?',
    interactionSummary: 'Toggle Boolean inputs A and B in the Truth Table Lab and test compound conditions.',
    observableOutcome: 'Evaluate compound Boolean expressions using truth tables and apply De Morgan’s insight to avoid logic bugs.',
    prerequisiteIds: ['cs-c-2-3'],
    prerequisites: ['CS2.3 Variables & Assignment'],
    standardsTag: 'CSTA 2-AP-12 · Boolean Expressions',
    tryFirst: {
      title: 'The Trap of English "or"',
      prompt:
        'A weather alarm should fire ONLY if `temp < 0` OR `temp > 40`. A programmer writes `temp < 0 and temp > 40`. When does that alarm fire?',
      quiz: {
        prompt: 'When is `temp < 0 and temp > 40` True?',
        allowRetry: true,
        options: [
          {
            id: 'never',
            label: 'NEVER! No single number can be simultaneously less than 0 and greater than 40.',
            isCorrect: true,
            feedback: 'Exact catch! For outside-a-range checks, you need `or`; for inside-a-range checks (`0 <= temp and temp <= 40`), you need `and`.',
          },
          {
            id: 'both',
            label: 'Whenever temp is -5 or 45.',
            isCorrect: false,
            feedback: 'Test temp = -5: `-5 < 0` is True, `-5 > 40` is False, and `True and False` is False!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Explore `A and (not B)` in the Truth Lab',
      prompt:
        'Suppose `A` means "battery_ok" and `B` means "storm_lock". Toggle A and B below to see the ONLY combination where `A and (not B)` allows a drone launch.',
      widget: {
        type: 'cs-binary-logic',
        mode: 'boolean',
        booleanOp: 'A_AND_NOT_B',
        promptHint: 'Flip A and B through all 4 rows of the truth table.',
      },
    },
    whyItWorks: {
      title: 'Every Decision Reduces to True or False',
      prompt:
        'Comparisons (`<`, `<=`, `==`, `!=`, `>`, `>=`) produce a Boolean (`True` or `False`). Logical operators combine them: `and` requires BOTH True; `or` requires AT LEAST ONE True; `not` flips True ↔ False.',
      workedExample: {
        title: 'Checking an Inclusive Time Interval',
        problem: 'Check whether `minute` lies inside `[start_min, end_min]`.',
        steps: [
          { expression: 'minute >= start_min and minute <= end_min', explanation: 'Both lower and upper boundary checks must hold at the same time.' },
          { expression: 'Test minute=10 on [10, 15]: True and True → True', explanation: 'Lower boundary included.' },
          { expression: 'Test minute=16 on [10, 15]: True and False → False', explanation: 'Outside the upper boundary.' },
        ],
        takeaway: 'Inside an interval uses `and`; outside an interval uses `or`.',
      },
      goDeeper: {
        title: 'Short-Circuit Evaluation & Safety Guards',
        body: 'In `len(xs) > 0 and xs[0] > 5`, Python stops immediately if `len(xs) > 0` is False — it never even evaluates `xs[0]`, preventing an IndexError!',
      },
    },
    yourTurn: {
      title: 'Evaluate a Compound Guard',
      prompt: 'If `items = []`, why does `len(items) > 0 and items[0] == 10` evaluate cleanly to `False` instead of crashing?',
      quiz: {
        prompt: 'Why is there no IndexError?',
        allowRetry: true,
        options: [
          {
            id: 'sc',
            label: '`len(items) > 0` is False, so `and` short-circuits and never evaluates `items[0]`.',
            isCorrect: true,
            feedback: 'Yes! Putting the safety check on the LEFT of `and` protects the right side.',
          },
          {
            id: 'none',
            label: 'Python returns 0 whenever you index an empty list.',
            isCorrect: false,
            feedback: 'Indexing `[][0]` raises IndexError! Short-circuiting is the only reason it did not crash.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Flip a Condition with De Morgan’s Law',
      prompt:
        'A sensor reading is valid when `temp >= -50 and temp <= 60`. Which expression accurately flags an INVALID reading?',
      quiz: {
        prompt: 'Pick the logical opposite of `temp >= -50 and temp <= 60`:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'temp < -50 or temp > 60',
            isCorrect: true,
            feedback: 'De Morgan’s Law in action: `not (A and B)` becomes `(not A) or (not B)`!',
          },
          {
            id: 'b',
            label: 'temp < -50 and temp > 60',
            isCorrect: false,
            feedback: 'Negating `and` flips it to `or` — no number can be both < -50 and > 60.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Branching Control Flow',
        bridgeTitle: 'Next: Branching with if, elif, and else',
        explanation: 'Route execution down mutually exclusive paths without overlapping bugs.',
        targetLessonId: 'cs-c-2-6',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-2-6',
    courseCode: 'CS2.6',
    unitId: 'cs-m2',
    title: 'Branching with `if`, `elif`, and `else`',
    centralQuestion: 'Why does the ORDER of `if` and `elif` branches matter so much?',
    interactionSummary: 'Trace a multi-branch temperature classifier and catch a shadowed branch bug.',
    observableOutcome: 'Order `if/elif/else` chains properly and distinguish mutually exclusive `elif` from independent `if` statements.',
    prerequisiteIds: ['cs-c-2-5'],
    prerequisites: ['CS2.5 Boolean Logic'],
    standardsTag: 'CSTA 2-AP-12 · Multi-Way Selection',
    tryFirst: {
      title: 'The Unreachable "Extreme Heat" Alert',
      prompt:
        'Look at:\n```python\nif temp >= 25:\n    label = "warm"\nelif temp >= 35:\n    label = "extreme"\n```\nWhat happens when `temp = 40`?',
      quiz: {
        prompt: 'What does `label` become when `temp = 40`?',
        allowRetry: true,
        options: [
          {
            id: 'warm',
            label: '"warm" — because 40 >= 25 is checked FIRST, so the elif is skipped!',
            isCorrect: true,
            feedback: 'Caught! In an `if/elif` chain, Python takes the FIRST True branch and skips all remaining ones. Put the stricter check (`>= 35`) first!',
          },
          {
            id: 'extreme',
            label: '"extreme" — Python picks the most specific matching branch.',
            isCorrect: false,
            feedback: 'Python never looks ahead at later `elif` branches; it stops at the very first True condition.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Pause & Predict Which Branch Runs Next',
      prompt:
        'Step through this classifier on `temp = 38`. Pause at line 2 to predict which exact line executes next!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `temp = 38
if temp >= 35:
    alert = "extreme"
elif temp >= 25:
    alert = "warm"
else:
    alert = "mild"
print(alert)`,
        pauseBeforeStep: 2,
        predictQuestion: 'Line 2 (`if temp >= 35:`) just evaluated to True. After line 3 sets `alert = "extreme"`, which line runs next?',
        predictOptions: [
          {
            id: 'l8',
            label: 'Line 8 (`print(alert)`) — all elif/else branches are skipped!',
            isCorrect: true,
            feedback: 'Correct! Once one branch in an `if/elif/else` chain runs, execution jumps straight past the whole block.',
          },
          {
            id: 'l4',
            label: 'Line 4 (`elif temp >= 25:`) because 38 is also >= 25.',
            isCorrect: false,
            feedback: 'Only independent `if` statements keep checking; `elif` means "otherwise, if..." and is skipped once the `if` succeeds.',
          },
        ],
        promptHint: 'Step forward and watch how execution jumps directly from line 3 to line 8.',
      },
    },
    whyItWorks: {
      title: 'Mutually Exclusive Chains vs. Independent Checks',
      prompt:
        'Use `if / elif / else` when exactly ONE outcome should fire (like a letter grade or heat tier). Use separate `if` statements when multiple independent warnings can fire together (like "frost" AND "low battery").',
      workedExample: {
        title: 'Ordering Thresholds Cleanly',
        problem: 'Classify `temp`: `< 0` → "freeze", `0..25` → "normal", `> 25` → "hot".',
        steps: [
          { expression: 'if temp < 0: return "freeze"', explanation: 'Handles everything strictly below 0.' },
          { expression: 'elif temp <= 25: return "normal"', explanation: 'We only reach here if temp >= 0, so this covers 0..25.' },
          { expression: 'else: return "hot"', explanation: 'Catches everything strictly above 25 with zero gaps.' },
        ],
        takeaway: 'Check from one end of the number line to the other so every number lands in exactly one bucket.',
      },
      goDeeper: {
        title: 'Partitioning the Input Domain',
        body: 'A bug-free `if/elif/else` chain partitions the domain into disjoint sets whose union covers every possible input, including exact boundary values.',
      },
    },
    yourTurn: {
      title: 'Spot the Difference: Two `if`s vs `elif`',
      prompt:
        'If `n = 10`:\n```python\nif n > 5:\n    n = n + 2\nif n > 11:\n    n = n + 3\n```\nWhat is `n` at the end?',
      mathInput: {
        prompt: 'Enter the final value of n:',
        placeholder: 'e.g. 15',
        acceptedAnswers: ['15'],
        hint: 'These are two separate `if` statements! Line 2 changes n from 10 to 12 BEFORE line 3 tests `n > 11`.',
        misconceptions: [
          { match: '12', feedback: 'Notice line 3 is `if`, not `elif` — and `n` is ALREADY 12 when line 3 runs!' },
        ],
        fallbackFeedback: 'Trace line 2 (n becomes 12), then evaluate line 3 with the new n = 12.',
        successFeedback: 'Sharp trace! 10 → 12 → (12 > 11 is True!) → 15.',
      },
    },
    applyIt: {
      title: 'Independent Safety Alarms',
      prompt:
        'A satellite must log BOTH `"low_power"` (if battery < 20) AND `"high_temp"` (if temp > 50) when both happen simultaneously. Should the second check be `if` or `elif`?',
      quiz: {
        prompt: 'Choose the right structure:',
        allowRetry: true,
        options: [
          {
            id: 'if',
            label: 'Two separate `if` statements — so a low battery never silences a high-temperature alarm.',
            isCorrect: true,
            feedback: 'Critical engineering distinction! Using `elif` would hide the overheating emergency whenever battery is low.',
          },
          {
            id: 'elif',
            label: '`if` followed by `elif`',
            isCorrect: false,
            feedback: 'If battery is 10 and temp is 60, `elif` would skip logging `"high_temp"`!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'For Loops & Accumulators',
        bridgeTitle: 'Next: Counted Loops with for & Accumulators',
        explanation: 'Process entire collections of readings using accumulator patterns.',
        targetLessonId: 'cs-c-2-7',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-2-7',
    courseCode: 'CS2.7',
    unitId: 'cs-m2',
    title: 'Counted Loops with `for` & Accumulators',
    centralQuestion: 'How does one tiny loop compute sums, counts, minimums, and filtered lists over a million items?',
    interactionSummary: 'Pause an accumulator loop mid-execution to predict the running total, then write a maximum finder.',
    observableOutcome: 'Implement sum, count, and best-so-far accumulator loops in Python and trace their loop invariants.',
    prerequisiteIds: ['cs-c-2-6'],
    prerequisites: ['CS2.6 Branching'],
    standardsTag: 'CSTA 2-AP-12 · Iteration & Accumulators',
    tryFirst: {
      title: 'Initializing Best-So-Far',
      prompt:
        'You need to find the highest temperature in `readings = [-8, -3, -12]`. Why is initializing `best = readings[0]` safer than `best = 0`?',
      quiz: {
        prompt: 'Why does `best = readings[0]` beat `best = 0`?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Every element in `[-8, -3, -12]` is below 0, so `best = 0` falsely returns 0 instead of -3.',
            isCorrect: true,
            feedback: 'Exactly! Starting from an actual element guarantees `best` is always a real reading from the list.',
          },
          {
            id: 'b',
            label: 'Python cannot compare negative numbers to 0.',
            isCorrect: false,
            feedback: 'Python compares `-3 > 0` cleanly (False) — the problem is that 0 was never in the list!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Pause & Predict Inside a `for` Accumulator',
      prompt:
        'Step through this loop counting positive gains. Notice how `total` updates only when the `if` condition passes.',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `changes = [4, -2, 7, -1, 3]
total = 0
for delta in changes:
    if delta > 0:
        total += delta
print(total)`,
        pauseBeforeStep: 7,
        predictQuestion: 'After processing 4, -2, and 7, what is `total` before checking -1?',
        predictOptions: [
          {
            id: '11',
            label: 'total is 11 (4 + 7; -2 was skipped)',
            isCorrect: true,
            feedback: 'Exact! The guard `if delta > 0` filtered out -2 before adding to total.',
          },
          {
            id: '9',
            label: 'total is 9 (4 - 2 + 7)',
            isCorrect: false,
            feedback: 'Look at line 4: when delta was -2, `delta > 0` was False, so line 5 did not execute.',
          },
        ],
        promptHint: 'Step until delta reaches 7, then verify total before continuing.',
      },
    },
    whyItWorks: {
      title: 'The 3-Part Accumulator Pattern',
      prompt:
        'Nearly every data-processing loop follows three steps: (1) initialize an accumulator BEFORE the loop, (2) update it cleanly INSIDE the loop, (3) return/use it AFTER the loop.',
      workedExample: {
        title: 'Four Classic Accumulators',
        problem: 'See how one pattern answers four different questions.',
        steps: [
          { expression: 'Sum: total = 0 → total += x', explanation: 'Identity element for addition is 0.' },
          { expression: 'Count: count = 0 → if cond: count += 1', explanation: 'Start at 0, increment on matches.' },
          { expression: 'Filter: kept = [] → if cond: kept.append(x)', explanation: 'Start with empty list, collect matching items.' },
          { expression: 'Max: best = xs[0] → if x > best: best = x', explanation: 'Guard empty list first, then start at xs[0].' },
        ],
        takeaway: 'Every accumulator has a loop invariant: after k items, the variable holds the exact answer for the first k items.',
      },
      goDeeper: {
        title: 'Fold / Reduce Abstraction',
        body: 'In functional programming, every accumulator loop is an instance of a single higher-order operation called `reduce` (or `fold`).',
      },
    },
    yourTurn: {
      title: 'Write `count_above(temps, limit)` in Python',
      prompt:
        'Complete the Python function below so it returns how many values in `temps` are strictly greater than `limit` — including empty and repeated inputs!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def count_above(temps, limit):
    count = 0
    for t in temps:
        # Update count when t is strictly greater than limit
        pass
    return count`,
        editorHint: 'Replace `pass` with:\n        if t > limit:\n            count += 1',
        functionTest: {
          fnName: 'count_above',
          cases: [
            { label: '[10, 22, 18, 25], limit 20 → 2', args: [[10, 22, 18, 25], 20], expected: 2 },
            { label: 'Boundary [20, 20], limit 20 → 0', args: [[20, 20], 20], expected: 0 },
            { label: 'Empty [], limit 0 → 0', args: [[], 0], expected: 0 },
          ],
        },
        promptHint: 'Replace pass with an if check, then press Run & Check Tests.',
      },
      quiz: {
        prompt: 'What does `count_above([20, 20, 21], 20)` return when strictly greater (`>`) is used?',
        allowRetry: true,
        options: [
          {
            id: '1',
            label: '1 (only 21 is strictly greater than 20)',
            isCorrect: true,
            feedback: 'Right! Checking exact boundary 20 confirms `>` vs `>=`.',
          },
          {
            id: '3',
            label: '3',
            isCorrect: false,
            feedback: '20 is equal to 20, not strictly greater (`20 > 20` is False).',
          },
        ],
      },
    },
    applyIt: {
      title: 'Watch `range(start, stop)` Endpoints',
      prompt: 'How many numbers does `for m in range(10, 15):` visit, and what is the last value of `m`?',
      quiz: {
        prompt: 'What does `range(10, 15)` generate?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '5 numbers: 10, 11, 12, 13, 14 (15 is excluded — use range(10, 16) to include 15!).',
            isCorrect: true,
            feedback: 'Crucial Python detail! Remember this for our Field Station Capstone when checking inclusive minute periods `[start_min, end_min]` with `range(start_min, end_min + 1)`.',
          },
          {
            id: 'b',
            label: '6 numbers: 10 through 15 inclusive.',
            isCorrect: false,
            feedback: 'Python’s `range(a, b)` stops right BEFORE `b`! You must write `range(10, 15 + 1)` to include 15.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'While Loops & Termination',
        bridgeTitle: 'Next: Condition Loops with while & Termination',
        explanation: 'Learn loops where you don’t know the iteration count ahead of time — like binary search!',
        targetLessonId: 'cs-c-2-8',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-2-8',
    courseCode: 'CS2.8',
    unitId: 'cs-m2',
    title: 'Condition Loops with `while` & Termination',
    centralQuestion: 'How do you prove a `while` loop will actually finish instead of running forever?',
    interactionSummary: 'Trace a halving `while` loop and diagnose what causes an infinite loop.',
    observableOutcome: 'Identify a loop’s progress measure (variant) that guarantees termination in a `while` loop.',
    prerequisiteIds: ['cs-c-2-7'],
    prerequisites: ['CS2.7 For Loops'],
    standardsTag: 'CSTA 2-AP-12 · While Loops & Termination',
    tryFirst: {
      title: 'When `for` Isn’t Enough',
      prompt:
        'Suppose you repeatedly cut a 31-card deck in half until at most 1 card remains (`while cards > 1: cards = cards // 2`). Why is `while` more natural than `for` here?',
      quiz: {
        prompt: 'When should you choose a `while` loop over a `for` loop?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'When you want to repeat until a condition becomes False rather than stepping through a fixed list.',
            isCorrect: true,
            feedback: 'Yes! `while` shines whenever stopping depends on changing state — like shrinking a search interval until `low > high`.',
          },
          {
            id: 'b',
            label: 'Because `while` loops can never cause infinite loops.',
            isCorrect: false,
            feedback: 'Actually the opposite: `while` loops require YOU to ensure the condition eventually becomes False!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Trace a Halving `while` Loop',
      prompt:
        'Step through this halving loop on `n = 31` and count how many times `steps` increments before `n > 1` turns False.',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `n = 31
steps = 0
while n > 1:
    n = n // 2
    steps += 1
print(steps)`,
        pauseBeforeStep: 7,
        predictQuestion: 'n has dropped from 31 → 15 → 7. How many MORE times will the loop run before n <= 1?',
        predictOptions: [
          {
            id: '2',
            label: '2 more times: 7 → 3 → 1, then 1 > 1 is False (total steps = 4)',
            isCorrect: true,
            feedback: 'Spot on! 31 → 15 → 7 → 3 → 1 is 4 halvings (and checking the last 1 card is the 5th reveal in binary search!).',
          },
          {
            id: '3',
            label: '3 more times because it also runs when n == 1',
            isCorrect: false,
            feedback: 'Check line 3: the condition is strictly `n > 1`, so when `n` reaches 1, `1 > 1` is False and the loop stops.',
          },
        ],
        promptHint: 'Step through the halving progression 31 → 15 → 7 → 3 → 1.',
      },
    },
    whyItWorks: {
      title: 'Every Safe `while` Loop Needs a Progress Measure',
      prompt:
        'To prove a `while` loop halts, point to a number that moves strictly closer to the stopping condition on EVERY single iteration.',
      workedExample: {
        title: 'Spotting an Infinite Loop Before Running',
        problem: 'Compare `low = mid` vs `low = mid + 1` in binary search when `low = 4, high = 5`.',
        steps: [
          { expression: 'mid = (4 + 5) // 2 = 4', explanation: 'mid equals low!' },
          { expression: 'Buggy update: low = mid → low stays 4!', explanation: 'Interval [4, 5] did NOT shrink → infinite loop!' },
          { expression: 'Safe update: low = mid + 1 → low becomes 5', explanation: 'Window width strictly shrinks every step → guaranteed termination.' },
        ],
        takeaway: 'Always check the 2-element and 1-element edge cases to verify your `while` loop shrinks strictly.',
      },
      goDeeper: {
        title: 'Loop Variants & The Halting Problem',
        body: 'In formal verification, a decreasing non-negative integer called a "loop variant" proves termination. Remarkably, Alan Turing proved in 1936 that no single program can automatically decide whether every arbitrary program halts!',
      },
    },
    yourTurn: {
      title: 'Find the Infinite Loop',
      prompt:
        'Look at:\n```python\nx = 10\nwhile x > 0:\n    if x % 2 == 0:\n        x = x - 2\n```\nWhich starting value of `x` causes an infinite loop?',
      quiz: {
        prompt: 'Which starting value traps this loop forever?',
        allowRetry: true,
        options: [
          {
            id: '9',
            label: 'x = 9 (odd) — `x % 2 == 0` is False, so x never changes and stays 9 forever!',
            isCorrect: true,
            feedback: 'Great counterexample! On odd inputs, the loop makes zero progress toward x <= 0.',
          },
          {
            id: '10',
            label: 'x = 10',
            isCorrect: false,
            feedback: '10 is even, so it counts down cleanly: 10 → 8 → 6 → 4 → 2 → 0 and stops.',
          },
          {
            id: '0',
            label: 'x = 0',
            isCorrect: false,
            feedback: '0 > 0 is False immediately, so the loop exits in 0 iterations.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Halving a Billion',
      prompt: 'If `n = 1024`, how many times does `while n > 1: n = n // 2` execute?',
      mathInput: {
        prompt: 'Enter the number of loop iterations for n = 1024:',
        placeholder: 'e.g. 10',
        acceptedAnswers: ['10'],
        hint: '1024 is a power of 2: count how many times you divide 1024 by 2 to reach 1.',
        misconceptions: [
          { match: '512', feedback: '512 is `n // 2` after just ONE step! Each iteration halves again: 512, 256, 128, 64, 32, 16, 8, 4, 2, 1.' },
        ],
        fallbackFeedback: 'Since 2¹⁰ = 1024, dividing by 2 ten times reaches 1.',
        successFeedback: 'Exactly 10 iterations! Repeated halving turns 1,024 into 10 steps — the heart of O(log n).',
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Functions & Abstraction',
        bridgeTitle: 'Next: Functions — Parameters, Return Values & Reuse',
        explanation: 'Package tested algorithms into reusable building blocks with clear inputs and outputs.',
        targetLessonId: 'cs-c-2-9',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-2-9',
    courseCode: 'CS2.9',
    unitId: 'cs-m2',
    title: 'Functions: Parameters, Return Values & Reuse',
    centralQuestion: 'What is the crucial difference between a function that `print`s an answer and one that `return`s it?',
    interactionSummary: 'Trace a function call and repair a function that prints instead of returning a value.',
    observableOutcome: 'Write clean Python functions with parameters and `return` values that can be composed and unit-tested.',
    prerequisiteIds: ['cs-c-2-7'],
    prerequisites: ['CS2.7 For Loops'],
    standardsTag: 'CSTA 2-AP-14 · Procedures & Return Values',
    tryFirst: {
      title: 'Why Did `result + 5` Crash with `NoneType`?',
      prompt:
        'A student writes:\n```python\ndef double(x):\n    print(x * 2)\nresult = double(4)\nprint(result + 5)\n```\nWhy does the last line crash?',
      quiz: {
        prompt: 'Why is `result` equal to `None` instead of `8`?',
        allowRetry: true,
        options: [
          {
            id: 'print',
            label: '`print()` only shows text to a human on screen; without `return`, the function hands back `None`.',
            isCorrect: true,
            feedback: 'One of the most important insights in Python! Use `return` so other code (and automated tests!) can use the answer.',
          },
          {
            id: 'param',
            label: 'Because `x` cannot be multiplied inside a function.',
            isCorrect: false,
            feedback: '`x * 2` worked fine and printed 8 — the function simply forgot to `return` 8 to its caller.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Fix `c_to_f` So It Returns Instead of Printing',
      prompt:
        'Run the tests below first — notice they fail because `c_to_f` prints instead of returning! Fix it so all 3 temperature tests pass.',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def c_to_f(celsius):
    f = celsius * 9 / 5 + 32
    print(f)`,
        editorHint: 'Replace `print(f)` with `return f`.',
        functionTest: {
          fnName: 'c_to_f',
          cases: [
            { label: '0°C → 32°F', args: [0], expected: 32 },
            { label: '100°C → 212°F', args: [100], expected: 212 },
            { label: '-40°C → -40°F', args: [-40], expected: -40 },
          ],
        },
        promptHint: 'Run first to see `got None`, then change print(f) to return f.',
      },
    },
    whyItWorks: {
      title: 'Functions Turn Steps into Composable Machines',
      prompt:
        'A function defines a clean boundary: parameters come in, computation happens inside, and `return` hands back the result and immediately exits the function.',
      workedExample: {
        title: 'Composing Small Functions',
        problem: 'Compute the range (`max - min`) of a non-empty list using helpers.',
        steps: [
          { expression: 'def temp_range(xs):', explanation: 'Name the task clearly.' },
          { expression: '    if len(xs) == 0: return None', explanation: 'Early return handles the empty edge case cleanly.' },
          { expression: '    return max(xs) - min(xs)', explanation: 'Caller can store, compare, or pass this result into another function!' },
        ],
        takeaway: '`print` talks to humans; `return` talks to the rest of your program.',
      },
      goDeeper: {
        title: 'Pure Functions & Testability',
        body: 'A pure function depends ONLY on its parameters and returns a value without mutating outside state. Pure functions are trivial to unit-test and reason about.',
      },
    },
    yourTurn: {
      title: 'Early `return` Exits Immediately',
      prompt:
        'What does this function return when called as `check(0)`?\n```python\ndef check(x):\n    if x == 0:\n        return "zero"\n    return "nonzero"\n```',
      quiz: {
        prompt: 'What is returned by `check(0)`?',
        allowRetry: true,
        options: [
          {
            id: 'zero',
            label: '"zero" — the first `return` exits the function right away.',
            isCorrect: true,
            feedback: 'Correct! Once `return` runs, no further lines in that function execute.',
          },
          {
            id: 'both',
            label: '"nonzero" because the last return overwrites the first.',
            isCorrect: false,
            feedback: 'Unlike variable assignment, `return` immediately leaves the function — line 4 is never reached when x == 0.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Why Break Big Programs into Functions?',
      prompt:
        'In our Field Station Capstone, why is it better to write three focused functions (`sort_readings`, `interval_stats`, `find_missing_minutes`) instead of one 100-line script?',
      quiz: {
        prompt: 'Select the strongest engineering reason:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Each function can be tested independently on edge cases, reused in multiple places, and debugged in isolation.',
            isCorrect: true,
            feedback: 'Exactly! Modularity isolates complexity so a bug in missing-minute detection never tangles with sorting.',
          },
          {
            id: 'b',
            label: 'Python refuses to run scripts longer than 30 lines.',
            isCorrect: false,
            feedback: 'Python runs long scripts fine — modularity is for human clarity, reuse, and reliable testing.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Scope & Edge-Case Testing',
        bridgeTitle: 'Next: Scope, Shadowing & Testing Functions',
        explanation: 'See why variables inside a function stay private from the outside world.',
        targetLessonId: 'cs-c-2-10',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-2-10',
    courseCode: 'CS2.10',
    unitId: 'cs-m2',
    title: 'Scope, Shadowing & Testing Functions on Edge Cases',
    centralQuestion: 'Why does changing a variable inside a function NOT overwrite a variable with the same name outside?',
    interactionSummary: 'Step through a Python program with local vs. global scope and predict which `x` prints.',
    observableOutcome: 'Trace local vs. global variable scope and write a boundary test plan for any Python function.',
    prerequisiteIds: ['cs-c-2-9', 'cs-c-1-5'],
    prerequisites: ['CS2.9 Functions', 'CS1.5 Edge Cases'],
    standardsTag: 'CSTA 2-AP-14 · Scope & Isolation',
    tryFirst: {
      title: 'Two Boxes Named `x`',
      prompt:
        'Trace:\n```python\nx = 10\ndef bump():\n    x = 99\n    return x\nbump()\nprint(x)\n```\nWhat does `print(x)` display?',
      quiz: {
        prompt: 'What is printed on the final line?',
        allowRetry: true,
        options: [
          {
            id: '10',
            label: '10 — the `x = 99` inside `bump()` is a separate local variable.',
            isCorrect: true,
            feedback: 'Exactly! Each function call gets its own private local workspace (stack frame) that disappears when the function returns.',
          },
          {
            id: '99',
            label: '99 — calling `bump()` changed the global `x`.',
            isCorrect: false,
            feedback: 'In Python, assigning to a name inside `def` creates a NEW local variable unless explicitly declared `global` — protecting outside code from accidental corruption.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Watch Local Scope Isolate Function State',
      prompt:
        'Step through this program. Watch the variable panel switch into `adjust()`’s private frame and then return back to the outer `total = 50`!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `total = 50
def adjust(amount):
    total = amount + 5
    return total
res = adjust(10)
print(total, res)`,
        pauseBeforeStep: 4,
        predictQuestion: 'Right after `adjust(10)` returns 15 into `res`, what will `print(total, res)` output?',
        predictOptions: [
          {
            id: '50-15',
            label: '50 15 — outer `total` stayed 50; `res` received 15',
            isCorrect: true,
            feedback: 'Clean scope trace! Local `total` lived only inside `adjust`, leaving global `total` untouched.',
          },
          {
            id: '15-15',
            label: '15 15 — both became 15',
            isCorrect: false,
            feedback: 'Assigning `total = amount + 5` inside `def adjust` created a local variable named `total`; outer `total` is still 50.',
          },
        ],
        promptHint: 'Step through the call and watch outer `total` remain 50.',
      },
    },
    whyItWorks: {
      title: 'Scope Prevents Invisible Spooky Action at a Distance',
      prompt:
        'If every function shared one giant pile of variables, naming a loop counter `i` in two functions would break both! Local scope lets you reason about each function on its own.',
      workedExample: {
        title: 'Passing State Explicitly Instead of Globals',
        problem: 'Design a testable temperature alert helper.',
        steps: [
          { expression: 'Fragile: reads hidden global THRESHOLD', explanation: 'Hard to test with different cutoffs.' },
          { expression: 'Clean: def is_hot(temp, threshold): return temp > threshold', explanation: 'Every dependency is an explicit parameter!' },
          { expression: 'Tests: is_hot(30, 30) == False; is_hot(31, 30) == True', explanation: 'Deterministic, isolated, and self-documenting.' },
        ],
        takeaway: 'Pass inputs as parameters and send outputs via `return` — avoid hidden globals.',
      },
      goDeeper: {
        title: 'Stack Frames & Call Stacks',
        body: 'Every time a function is called, the runtime pushes a fresh frame of local variables onto the call stack, and pops it upon `return`. That exact stack mechanism makes recursion possible!',
      },
    },
    yourTurn: {
      title: 'Spot the Scope Bug',
      prompt:
        'A programmer writes:\n```python\ndef make_double(n):\n    ans = n * 2\n    return ans\nmake_double(6)\nprint(ans)\n```\nWhy does `print(ans)` raise `NameError`?',
      quiz: {
        prompt: 'Why is `ans` undefined on the last line?',
        allowRetry: true,
        options: [
          {
            id: 'local',
            label: '`ans` is local to `make_double` and vanishes when the function returns — save the returned value in a variable like `out = make_double(6)`.',
            isCorrect: true,
            feedback: 'Yes! Callers capture the returned value (`out = make_double(6)`), never internal local names.',
          },
          {
            id: 'math',
            label: 'Because `n * 2` failed.',
            isCorrect: false,
            feedback: '`n * 2` computed 12 and returned it, but the caller threw it away and tried to read a local name from outside.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Module 2 Synthesis: Design Before Coding',
      prompt:
        'You need a function `clamp(value, low, high)` that keeps `value` inside `[low, high]`. Which test set exercises every branch AND boundary?',
      quiz: {
        prompt: 'Pick the complete boundary test suite for `clamp(value, 0, 10)`:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'clamp(-3, 0, 10)→0, clamp(0, 0, 10)→0, clamp(5, 0, 10)→5, clamp(10, 0, 10)→10, clamp(14, 0, 10)→10',
            isCorrect: true,
            feedback: 'Below low, exact low, middle, exact high, and above high — complete branch and boundary coverage!',
          },
          {
            id: 'b',
            label: 'clamp(2, 0, 10)→2 and clamp(8, 0, 10)→8',
            isCorrect: false,
            feedback: 'Both stay in the middle and never test clamping below 0 or above 10!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Lists & Indexing',
        bridgeTitle: 'Next Module: Choosing How to Organize Data',
        explanation: 'Move from single values to lists, sets, dictionaries, stacks, queues, trees, and graphs.',
        targetLessonId: 'cs-c-3-1',
      },
    ],
  }),
];
